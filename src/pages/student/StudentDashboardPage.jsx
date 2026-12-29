import { useEffect, useState, useMemo, useCallback } from "react";
import { Link } from "react-router-dom";
import { PieChart, Pie, Cell, Tooltip } from "recharts";
import api, {
  apiErrorMessage,
  fetchSbtetAttendanceLive,
  pickFresherAttendanceReport,
} from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import GovLoader from "../../components/GovLoader";

function parseJsonSafely(val) {
  if (!val) return null;
  if (typeof val === "object") return val;
  if (typeof val === "string") {
    try {
      const p1 = JSON.parse(val);
      return typeof p1 === "string" ? JSON.parse(p1) : p1;
    } catch {
      return null;
    }
  }
  return null;
}

function extractAttendanceRow(liveData, attData) {
  const candidates = [
    liveData,
    parseJsonSafely(liveData),
    liveData?.rawResponse,
    parseJsonSafely(liveData?.rawResponse),
    liveData?.rawSummaryJson,
    parseJsonSafely(liveData?.rawSummaryJson),
    liveData?.summaryJson,
    parseJsonSafely(liveData?.summaryJson),
    liveData?.summary,
    parseJsonSafely(liveData?.summary),
    liveData?.data,
    parseJsonSafely(liveData?.data),
    attData,
    parseJsonSafely(attData),
    attData?.rawResponse,
    parseJsonSafely(attData?.rawResponse),
    attData?.rawSummaryJson,
    parseJsonSafely(attData?.rawSummaryJson),
    attData?.summaryJson,
    parseJsonSafely(attData?.summaryJson),
    attData?.summary,
    parseJsonSafely(attData?.summary),
    attData?.data,
    parseJsonSafely(attData?.data),
  ];

  for (const item of candidates) {
    if (!item) continue;
    if (Array.isArray(item.Table) && item.Table.length > 0) {
      return item.Table[0];
    }
    if (item.WorkingDays != null || item.ExamsNDP != null || item.ExamsPer != null || item.AttendeeId) {
      return item;
    }
  }
  return null;
}

function semStatusBadge(status) {
  switch (status) {
    case "COMPLETED":
      return "bg-emerald-50 text-[#107c41] border-emerald-300";
    case "BACKLOG_PENDING":
      return "bg-red-50 text-red-700 border-red-300";
    case "IN_PROGRESS":
      return "bg-amber-50 text-amber-800 border-amber-300";
    default:
      return "bg-[#f8fafc] text-[#003366] border-gray-300";
  }
}

function subjectStatusBadge(status) {
  switch (status) {
    case "PASSED":
      return { label: "PASSED", cls: "bg-emerald-50 text-[#107c41] border-emerald-300" };
    case "BACKLOG":
      return { label: "BACKLOG", cls: "bg-red-50 text-red-700 border-red-300" };
    case "NOT_ATTEMPTED":
      return { label: "NOT ATTEMPTED", cls: "bg-amber-50 text-amber-800 border-amber-300" };
    default:
      return { label: "UPCOMING", cls: "bg-[#f8fafc] text-[#003366] border-gray-300" };
  }
}

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [liveReport, setLiveReport] = useState(null);
  const [sumReport, setSumReport] = useState(null);
  const [diplomaProgress, setDiplomaProgress] = useState(null);
  const [progressTab, setProgressTab] = useState("SEMESTERS");
  const [syncingProgress, setSyncingProgress] = useState(false);
  const [complaints, setComplaints] = useState([]);

  const loadAll = useCallback(async () => {
    try {
      const studentPin = user?.pin || user?.username;
      const [dashRes, directRes, liveRes, sumRes, dipRes, cmpRes] = await Promise.allSettled([
        api.get("/student/dashboard"),
        fetchSbtetAttendanceLive(studentPin),
        api.get("/student/attendance/live"),
        api.get("/student/attendance"),
        api.get("/student/progress-tracker/diploma"),
        api.get("/student/complaints"),
      ]);

      const directData = directRes.status === "fulfilled" ? directRes.value : null;
      const backendLive = liveRes.status === "fulfilled" ? liveRes.value?.data : null;
      const backendSum = sumRes.status === "fulfilled" ? sumRes.value?.data : null;

      if (backendSum) setSumReport(backendSum);

      const chosenLive = pickFresherAttendanceReport(directData, backendLive, backendSum);
      if (chosenLive) {
        setLiveReport(chosenLive);
      }

      if (dashRes.status === "fulfilled" && dashRes.value?.data) {
        setData(dashRes.value.data);
      } else if (dashRes.status === "rejected") {
        setError(apiErrorMessage(dashRes.reason, "Could not load student portal."));
      }

      if (dipRes.status === "fulfilled" && dipRes.value?.data) setDiplomaProgress(dipRes.value.data);
      if (cmpRes.status === "fulfilled" && Array.isArray(cmpRes.value?.data)) setComplaints(cmpRes.value.data);
    } catch (err) {
      setError(apiErrorMessage(err, "Could not load student portal."));
    }
  }, [user?.pin, user?.username]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    loadAll();
    const intervalId = setInterval(loadAll, 10 * 60 * 1000);
    return () => clearInterval(intervalId);
  }, [loadAll]);

  async function handleSyncProgress() {
    setSyncingProgress(true);
    try {
      const res = await api.post("/student/progress-tracker/diploma/sync");
      if (res.data) setDiplomaProgress(res.data);
    } catch (err) {
      setError(apiErrorMessage(err, "Could not synchronize SBTET progress records."));
    } finally {
      setSyncingProgress(false);
    }
  }

  // Exact official attendance fields matching AttendancePage.jsx (Image 3)
  const attendanceFields = useMemo(() => {
    const attFallback = sumReport || data?.attendance || null;
    const tableRow = extractAttendanceRow(liveReport, attFallback);

    const workingDays = tableRow?.WorkingDays != null ? tableRow.WorkingDays : (attFallback?.workingDays ?? "—");
    const presentDays =
      tableRow?.NumberOfDaysPresent != null ? tableRow.NumberOfDaysPresent : (attFallback?.presentDays ?? "—");
    const attendancePercentage =
      tableRow?.Percentage != null
        ? Number(tableRow.Percentage).toFixed(2)
        : attFallback?.currentStandingPercentage != null
          ? Number(attFallback.currentStandingPercentage).toFixed(2)
          : "—";

    const calculatedDate =
      tableRow?.UpdatedDate || attFallback?.lastSyncedAt
        ? new Date(tableRow?.UpdatedDate || attFallback?.lastSyncedAt).toLocaleString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
          hour: "numeric",
          minute: "numeric",
          second: "numeric",
          hour12: true,
        })
        : "—";

    const totalWorkingDaysExams =
      tableRow?.ExamsWorkingDays != null
        ? tableRow.ExamsWorkingDays
        : tableRow?.TotalWorkingDays != null
          ? tableRow.TotalWorkingDays
          : (attFallback?.examsWorkingDays ?? "—");

    const totalPresentDaysExams =
      tableRow?.ExamsNDP != null
        ? tableRow.ExamsNDP
        : attFallback?.examsPresentDays != null
          ? attFallback.examsPresentDays
          : (attFallback?.presentDays ?? "—");

    const examAttendancePercentage =
      tableRow?.ExamsPer != null
        ? Number(tableRow.ExamsPer).toFixed(2)
        : attFallback?.examEligibilityPercentage != null
          ? Number(attFallback.examEligibilityPercentage).toFixed(2)
          : tableRow?.TotalPercentage != null
            ? Number(tableRow.TotalPercentage).toFixed(2)
            : "—";

    const semFromRow = tableRow?.Semester
      ? tableRow.Semester
      : tableRow?.semid
        ? `${tableRow.semid}SEM`
        : null;

    return {
      workingDays,
      presentDays,
      attendancePercentage,
      calculatedDate,
      totalWorkingDaysExams,
      totalPresentDaysExams,
      examAttendancePercentage,
      semFromRow,
      attendeeId: tableRow?.AttendeeId || tableRow?.attendeeId || attFallback?.attendeeId || "—",
    };
  }, [liveReport, sumReport, data?.attendance]);

  const progressChartData = useMemo(() => {
    const passed = Number(diplomaProgress?.passedSubjects ?? 0);
    const backlogs = Number(diplomaProgress?.pendingBacklogs ?? 0);
    const remaining = Number(diplomaProgress?.remainingSubjectsEstimate ?? 0);
    const items = [];
    if (passed > 0) items.push({ name: "Passed Subjects", value: passed, color: "#107c41" });
    if (backlogs > 0) items.push({ name: "Active Backlogs", value: backlogs, color: "#c0392b" });
    if (remaining > 0) items.push({ name: "Remaining / Upcoming", value: remaining, color: "#cbd5e1" });
    if (items.length === 0) items.push({ name: "Remaining", value: 1, color: "#e5e7eb" });
    return items;
  }, [diplomaProgress]);

  const subjectsList = useMemo(() => {
    if (Array.isArray(diplomaProgress?.subjects) && diplomaProgress.subjects.length > 0) {
      return diplomaProgress.subjects;
    }
    return (diplomaProgress?.semesters || []).flatMap((sem) => sem.subjects || []);
  }, [diplomaProgress]);

  if (error) {
    return (
      <div className="max-w-[1280px] mx-auto space-y-4 p-4 font-sans text-slate-800">
        <div className="flex items-center gap-2.5">
          <span className="inline-block w-[3px] h-5 bg-[#28a745]" aria-hidden="true" />
          <h1 className="text-xl font-bold text-[#003366]">Student Portal Dashboard</h1>
        </div>
        <div className="bg-red-50 border border-red-300 text-red-900 text-xs px-4 py-3">{error}</div>
      </div>
    );
  }

  if (!data) {
    return <GovLoader label="Loading official TG SBTET student portal records…" />;
  }

  const { student, branchNotices } = data;
  const branchDisplay =
    typeof student?.branch === "object" ? student.branch?.code || student.branch?.name || "" : student?.branch || "";
  const schemeDisplay =
    typeof student?.scheme === "object"
      ? student.scheme?.code || student.scheme?.name || ""
      : student?.schemeCode || student?.scheme || "C21";
  const collegeNameDisplay =
    (typeof student?.college === "object" ? student.college?.name : null) ||
    student?.collegeName ||
    (typeof user?.college === "object" ? user.college?.name : null) ||
    user?.collegeName ||
    diplomaProgress?.studentInfo?.centerName ||
    (typeof student?.college === "object" ? student.college?.code : null) ||
    "—";
  const semDisplay =
    attendanceFields.semFromRow ||
    (student?.currentSemester
      ? String(student.currentSemester).toUpperCase().endsWith("SEM")
        ? String(student.currentSemester).toUpperCase()
        : `${student.currentSemester}SEM`
      : "—");

  const openComplaintsCount = complaints.filter((c) => !["RESOLVED", "REJECTED"].includes(c.status)).length;
  const overallPct = Number(diplomaProgress?.overallProgressPercentage ?? 0);
  const backlogsList = diplomaProgress?.backlogCentre?.activeBacklogs || [];
  const clearedBacklogsList = diplomaProgress?.backlogCentre?.clearedBacklogs || [];
  const readiness = diplomaProgress?.readiness || null;

  return (
    <div className="w-full min-h-[calc(100vh-220px)] bg-white pb-12" style={{ fontFamily: "'Mulish', Arial, sans-serif" }}>
      {/* Official TG SBTET Breadcrumb Strip */}
      <div className="w-full bg-[#e9ecef] border-b border-gray-300 py-2.5 px-4 sm:px-6 md:px-10">
        <div className="max-w-[1280px] mx-auto flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#333333]">
          <div>
            <Link to="/" className="font-bold text-[#003366] hover:underline">
              Home
            </Link>
            <span className="mx-1.5 text-gray-500">/</span>
            <span>Student Services</span>
            <span className="mx-1.5 text-gray-500">/</span>
            <span className="text-gray-600">Student Portal</span>
          </div>
          <div className="text-[11px] text-[#003366] font-semibold">
            {new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
          </div>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 md:px-10 pt-5 space-y-6 text-[#222222]">
        {/* Official Page Title */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-300 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-block w-[3px] h-6 bg-[#28a745]" aria-hidden="true" />
            <div>
              <h1 className="text-[19px] sm:text-[21px] font-bold text-[#003366] tracking-tight uppercase">
                Student Academic Information Portal
              </h1>
              <p className="text-[12px] text-gray-600">
                State Board of Technical Education &amp; Training, Telangana
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Link
              to="/student/attendance"
              className="bg-[#1C75BC] hover:bg-[#155a92] text-white font-semibold px-3 py-1.5"
            >
              Attendance Report
            </Link>
            <Link
              to="/student/results"
              className="bg-[#107c41] hover:bg-[#0c6233] text-white font-semibold px-3 py-1.5"
            >
              Semester Marks Memo
            </Link>
            <Link
              to="/Results/consolidatedResults"
              className="bg-white hover:bg-gray-50 text-[#003366] border border-[#003366] font-semibold px-3 py-1.5"
            >
              Consolidated Results
            </Link>
          </div>
        </div>

        {/* 1. Candidate Particulars Table (Single Line, All Capital Keys & Values) */}
        <div>
          <div className="bg-[#1C75BC] text-white px-3.5 py-2 text-xs font-bold uppercase tracking-wide">
            Candidate Particulars
          </div>
          <div className="border border-t-0 border-gray-300 bg-white">
            {/* Mobile / Tablet: Compact 2-Line Layout (Zero Scroll) */}
            <div className="lg:hidden text-[10px] sm:text-xs">
              <div className="grid grid-cols-12 border-b border-gray-300">
                <div className="col-span-5 flex items-center border-r border-gray-300">
                  <span className="bg-[#f5f5f5] text-[#333333] font-bold px-1.5 sm:px-2.5 py-2 border-r border-gray-300 uppercase shrink-0">PIN</span>
                  <span className="px-1.5 sm:px-2.5 py-2 font-bold text-[#003366] uppercase break-all">{student?.pin || "—"}</span>
                </div>
                <div className="col-span-7 flex items-center">
                  <span className="bg-[#f5f5f5] text-[#333333] font-bold px-1.5 sm:px-2.5 py-2 border-r border-gray-300 uppercase shrink-0">NAME</span>
                  <span className="px-1.5 sm:px-2.5 py-2 font-semibold uppercase break-words">{student?.fullName || "—"}</span>
                </div>
              </div>
              <div className="grid grid-cols-3 divide-x divide-gray-300">
                <div className="flex flex-col sm:flex-row sm:items-center">
                  <span className="bg-[#f5f5f5] text-[#333333] font-bold px-1.5 sm:px-2.5 py-1 sm:py-2 sm:border-r border-b sm:border-b-0 border-gray-300 uppercase shrink-0 text-[9px] sm:text-xs">BRANCH CODE</span>
                  <span className="px-1.5 sm:px-2.5 py-1.5 sm:py-2 font-semibold uppercase">{branchDisplay || "—"}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center">
                  <span className="bg-[#f5f5f5] text-[#333333] font-bold px-1.5 sm:px-2.5 py-1 sm:py-2 sm:border-r border-b sm:border-b-0 border-gray-300 uppercase shrink-0 text-[9px] sm:text-xs">SCHEME / SEM</span>
                  <span className="px-1.5 sm:px-2.5 py-1.5 sm:py-2 font-semibold uppercase">{schemeDisplay} / {semDisplay}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center">
                  <span className="bg-[#f5f5f5] text-[#333333] font-bold px-1.5 sm:px-2.5 py-1 sm:py-2 sm:border-r border-b sm:border-b-0 border-gray-300 uppercase shrink-0 text-[9px] sm:text-xs">COLLEGE NAME</span>
                  <span className="px-1.5 sm:px-2.5 py-1.5 sm:py-2 font-semibold uppercase break-words">{collegeNameDisplay}</span>
                </div>
              </div>
            </div>

            {/* Desktop: Single-Line Capitalized Table */}
            <div className="hidden lg:block">
              <table className="w-full border-collapse text-xs">
                <tbody>
                  <tr>
                    <th className="bg-[#f5f5f5] text-[#333333] font-bold px-2.5 py-2 text-left border-r border-gray-300 uppercase whitespace-nowrap">
                      PIN
                    </th>
                    <td className="px-2.5 py-2 font-bold text-[#003366] border-r border-gray-300 uppercase whitespace-nowrap" style={{ fontFamily: "Mulish" }}>
                      {student?.pin || "—"}
                    </td>
                    <th className="bg-[#f5f5f5] text-[#333333] font-bold px-2.5 py-2 text-left border-r border-gray-300 uppercase whitespace-nowrap">
                      NAME
                    </th>
                    <td className="px-2.5 py-2 font-semibold uppercase border-r border-gray-300">
                      {student?.fullName || "—"}
                    </td>
                    <th className="bg-[#f5f5f5] text-[#333333] font-bold px-2.5 py-2 text-left border-r border-gray-300 uppercase whitespace-nowrap">
                      BRANCH CODE
                    </th>
                    <td className="px-2.5 py-2 font-semibold uppercase border-r border-gray-300 whitespace-nowrap">{branchDisplay || "—"}</td>
                    <th className="bg-[#f5f5f5] text-[#333333] font-bold px-2.5 py-2 text-left border-r border-gray-300 uppercase whitespace-nowrap">
                      SCHEME / SEM
                    </th>
                    <td className="px-2.5 py-2 font-semibold uppercase border-r border-gray-300 whitespace-nowrap">
                      {schemeDisplay} / {semDisplay}
                    </td>
                    <th className="bg-[#f5f5f5] text-[#333333] font-bold px-2.5 py-2 text-left border-r border-gray-300 uppercase whitespace-nowrap">
                      COLLEGE NAME
                    </th>
                    <td className="px-2.5 py-2 font-semibold uppercase">
                      {collegeNameDisplay}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="space-y-0">
          <div className="bg-[#1C75BC] text-white px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs font-bold uppercase tracking-wide">
            <span>Student Attendance Summary</span>
            <Link to="/student/attendance" className="text-white underline font-semibold normal-case text-[11px]">
              Open Full 31-Day Attendance Sheet &rarr;
            </Link>
          </div>
          <div className="border border-t-0 border-gray-300 bg-white">
            <table className="w-full table-fixed border-collapse text-[10px] sm:text-xs text-center">
              <thead>
                <tr className="bg-[#f5f5f5] text-[#333333] font-bold border-b border-gray-300">
                  <th className="border-r border-gray-300 px-1.5 sm:px-3 py-2 uppercase leading-tight">Working Days</th>
                  <th className="border-r border-gray-300 px-1.5 sm:px-3 py-2 uppercase leading-tight">Number of Days Present</th>
                  <th className="border-r border-gray-300 px-1.5 sm:px-3 py-2 uppercase leading-tight">Attendance Percentage(%)</th>
                  <th className="px-1.5 sm:px-3 py-2 uppercase leading-tight">Attendance Calculated :</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-gray-300 text-gray-800">
                  <td className="border-r border-gray-300 px-1.5 sm:px-3 py-2 font-mono" style={{ fontFamily: "Mulish" }}>{attendanceFields.workingDays}</td>
                  <td className="border-r border-gray-300 px-1.5 sm:px-3 py-2 font-mono" style={{ fontFamily: "Mulish" }}>{attendanceFields.presentDays}</td>
                  <td
                    className={`border-r border-gray-300 px-1.5 sm:px-3 py-2 font-mono font-bold ${
                      attendanceFields.attendancePercentage !== "—" &&
                      Number(attendanceFields.attendancePercentage) < 75
                        ? "text-red-600"
                        : "text-[#107c41]"
                    }`}
                    style={{
                      fontFamily: "Mulish",
                      color:
                        attendanceFields.attendancePercentage !== "—" &&
                        Number(attendanceFields.attendancePercentage) < 75
                          ? "#dc2626"
                          : undefined,
                    }}
                  >
                    {attendanceFields.attendancePercentage}
                  </td>
                  <td className="px-1.5 sm:px-3 py-2 font-mono break-words" style={{ fontFamily: "Mulish" }}>{attendanceFields.calculatedDate}</td>
                </tr>
              </tbody>
            </table>

            <table className="w-full table-fixed border-collapse text-[10px] sm:text-xs text-center">
              <thead>
                <tr className="bg-[#f5f5f5] text-[#333333] font-bold border-b border-gray-300">
                  <th className="border-r border-gray-300 px-1.5 sm:px-3 py-2 uppercase w-1/3 leading-tight">
                    Total Working Days Considered for Exams
                  </th>
                  <th className="border-r border-gray-300 px-1.5 sm:px-3 py-2 uppercase w-1/3 leading-tight">
                    Total Present Days Considered for Exams
                  </th>
                  <th className="px-1.5 sm:px-3 py-2 uppercase w-1/3 leading-tight">
                    Attendance % to be Considered for Examination
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="text-gray-800">
                  <td className="border-r border-gray-300 px-1.5 sm:px-3 py-2 font-mono" style={{ fontFamily: "Mulish" }}>
                    {attendanceFields.totalWorkingDaysExams}
                  </td>
                  <td className="border-r border-gray-300 px-1.5 sm:px-3 py-2 font-mono" style={{ fontFamily: "Mulish" }}>
                    {attendanceFields.totalPresentDaysExams}
                  </td>
                  <td
                    className={`px-1.5 sm:px-3 py-2 font-mono font-bold ${
                      attendanceFields.examAttendancePercentage !== "—" &&
                      Number(attendanceFields.examAttendancePercentage) < 75
                        ? "text-red-600"
                        : "text-[#107c41]"
                    }`}
                    style={{
                      fontFamily: "Mulish",
                      color:
                        attendanceFields.examAttendancePercentage !== "—" &&
                        Number(attendanceFields.examAttendancePercentage) < 75
                          ? "#dc2626"
                          : undefined,
                    }}
                  >
                    {attendanceFields.examAttendancePercentage}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* 3. Diploma Academic Progress & Backlog Centre (With Circular Pie Progress Chart) */}
        <div>
          <div className="bg-[#1C75BC] text-white px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs font-bold uppercase tracking-wide">
            <span>Diploma Academic Progress &amp; Backlog Centre ({schemeDisplay})</span>
            <button
              type="button"
              onClick={handleSyncProgress}
              disabled={syncingProgress}
              className="bg-white text-[#003366] px-2.5 py-0.5 text-[11px] font-bold cursor-pointer disabled:opacity-60"
            >
              {syncingProgress ? "Syncing SBTET…" : "Sync SBTET Results"}
            </button>
          </div>

          <div className="border border-t-0 border-gray-300 bg-white">
            {/* Circular Pie Chart + Core Metrics Row */}
            <div className="grid grid-cols-1 md:grid-cols-12 border-b border-gray-300 bg-[#f8fafc] items-center">
              {/* Circular Pie Progress Chart */}
              <div className="md:col-span-4 p-4 flex items-center justify-center gap-4 border-b md:border-b-0 md:border-r border-gray-300 bg-white">
                <div className="relative w-[138px] h-[138px] shrink-0 flex items-center justify-center">
                  <PieChart width={138} height={138}>
                    <Pie
                      data={progressChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={44}
                      outerRadius={64}
                      startAngle={90}
                      endAngle={-270}
                      stroke="none"
                      isAnimationActive={false}
                    >
                      {progressChartData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(val, name) => [`${val} Subjects`, name]} />
                  </PieChart>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="font-mono font-extrabold text-lg text-[#003366]" style={{ fontFamily: "Mulish" }}>{overallPct}%</span>
                    <span className="text-[9.5px] font-bold uppercase text-gray-500">Diploma</span>
                  </div>
                </div>

                <div className="text-[11px] space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 inline-block bg-[#107c41]" />
                    <span className="text-gray-700 font-semibold">
                      Passed: <strong className="font-mono" style={{ fontFamily: "Mulish" }}>{diplomaProgress?.passedSubjects ?? 0}</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 inline-block bg-[#c0392b]" />
                    <span className="text-gray-700 font-semibold">
                      Backlogs: <strong className="font-mono" style={{ fontFamily: "Mulish" }}>{diplomaProgress?.pendingBacklogs ?? 0}</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 inline-block bg-[#cbd5e1]" />
                    <span className="text-gray-700 font-semibold">
                      Remaining: <strong className="font-mono" style={{ fontFamily: "Mulish" }}>{diplomaProgress?.remainingSubjectsEstimate ?? 0}</strong>
                    </span>
                  </div>
                </div>
              </div>

              {/* Statutory Summary Cells */}
              <div className="md:col-span-8 grid grid-cols-2 sm:grid-cols-4 divide-x divide-y sm:divide-y-0 divide-gray-300 text-xs h-full">
                <div className="p-3.5 flex flex-col justify-center">
                  <span className="text-[11px] font-bold text-gray-600 uppercase">Cumulative CGPA</span>
                  <span className="font-mono font-bold text-xl text-[] mt-1" style={{ fontFamily: "Mulish" }}>
                    {diplomaProgress?.cgpa ?? "—"}
                  </span>
                  <span className="text-[11px] text-gray-500 mt-0.5">
                    {diplomaProgress?.creditsGained ?? 0} / {diplomaProgress?.totalCredits ?? 0} Credits
                  </span>
                </div>
                <div className="p-3.5 flex flex-col justify-center">
                  <span className="text-[11px] font-bold text-gray-600 uppercase">Passed Subjects</span>
                  <span className="font-mono font-bold text-xl text-[#107c41] mt-1" style={{ fontFamily: "Mulish" }}>
                    {diplomaProgress?.passedSubjects ?? 0}
                  </span>
                  <span className="text-[11px] text-gray-500 mt-0.5">
                    of {diplomaProgress?.totalAttemptedOrKnownSubjects ?? 0} Appeared
                  </span>
                </div>
                <div className="p-3.5 flex flex-col justify-center">
                  <span className="text-[11px] font-bold text-gray-600 uppercase">Active Backlogs</span>
                  <span style={{ fontFamily: "Mulish" }}
                    className={`font-mono font-bold text-xl mt-1  ${(diplomaProgress?.pendingBacklogs ?? 0) > 0 ? "text-[#c0392b]" : "text-[#107c41]"
                      }`}
                  >
                    {diplomaProgress?.pendingBacklogs ?? 0}
                  </span>
                  <span className="text-[11px] text-gray-500 mt-0.5">
                    {clearedBacklogsList.length} Cleared in Supply
                  </span>
                </div>
                <div className="p-3.5 flex flex-col justify-center">
                  <span className="text-[11px] font-bold text-gray-600 uppercase">Completion Status</span>
                  <span className="font-bold text-[12px] text-[#003366] mt-1">
                    {readiness?.title || "Active Enrolled"}
                  </span>
                  <span className="text-[10.5px] text-gray-500 mt-0.5">SBTET {schemeDisplay} Rules</span>
                </div>
              </div>
            </div>

            {/* Inline Tabs inside Dashboard (Replaces Standalone Progress Tracker Page) */}
            <div className="flex flex-wrap border-b border-gray-300 bg-[#f5f5f5] text-xs font-bold">
              {[
                { key: "SEMESTERS", label: "Semester-Wise Progress" },
                { key: "BACKLOGS", label: `Backlog Centre (${backlogsList.length})` },
                { key: "SUBJECTS", label: `All Subjects & Marks (${subjectsList.length})` },
                { key: "READINESS", label: "Diploma Readiness Rules" },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setProgressTab(t.key)}
                  className={`px-4 py-2 border-r border-gray-300 cursor-pointer transition-colors ${progressTab === t.key
                    ? "bg-white text-[#1C75BC] border-t-2 border-t-[#1C75BC]"
                    : "text-[#333333] hover:bg-white/60"
                    }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Tab 1: Semester-Wise Progress (Direct Desktop Table Across All Screens, Zero Scroll) */}
            {progressTab === "SEMESTERS" && (
              !diplomaProgress?.semesters?.length ? (
                <p className="text-xs text-gray-500 text-center py-5">Synchronizing SBTET semester records…</p>
              ) : (
                <table className="w-full table-fixed border-collapse text-[10px] sm:text-xs text-center">
                  <thead>
                    <tr className="bg-[#f5f5f5] text-[#333333] font-bold border-b border-gray-300">
                      <th className="border-r border-gray-300 px-1 sm:px-3 py-2 text-left w-[14%] sm:w-auto leading-tight">Semester</th>
                      <th className="border-r border-gray-300 px-1 sm:px-3 py-2 text-left w-[27%] sm:w-auto leading-tight">Academic Status</th>
                      <th className="border-r border-gray-300 px-1 sm:px-3 py-2 w-[13%] sm:w-auto leading-tight">SGPA</th>
                      <th className="border-r border-gray-300 px-1 sm:px-3 py-2 w-[16%] sm:w-auto leading-tight">Passed / Total</th>
                      <th className="border-r border-gray-300 px-1 sm:px-3 py-2 w-[14%] sm:w-auto leading-tight">Backlogs</th>
                      <th className="px-1 sm:px-3 py-2 w-[16%] sm:w-auto leading-tight">Completion %</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {diplomaProgress.semesters.map((sem) => (
                      <tr key={sem.semId} className="hover:bg-[#f8fafc]">
                        <td className="border-r border-gray-200 px-1 sm:px-3 py-2 text-left font-mono font-bold text-[#003366]" style={{ fontFamily: "Mulish" }}>
                          {sem.semester}
                        </td>
                        <td className="border-r border-gray-200 px-1 sm:px-3 py-2 text-left">
                          <span className={`inline-block text-[8px] sm:text-[10px] font-bold px-1 sm:px-2 py-0.5 border leading-tight ${semStatusBadge(sem.status)}`} style={{ fontFamily: "Mulish" }}>
                            {String(sem.status).replace(/_/g, " ")}
                          </span>
                        </td>
                        <td className="border-r border-gray-200 px-1 sm:px-3 py-2 font-mono" style={{ fontFamily: "Mulish" }}>{sem.sgpa}</td>
                        <td className="border-r border-gray-200 px-1 sm:px-3 py-2 font-mono" style={{ fontFamily: "Mulish" }}>
                          {sem.totalSubjects ? `${sem.passedSubjects} / ${sem.totalSubjects}` : "—"}
                        </td>
                        <td style={{ fontFamily: "Mulish" }}
                          className={`border-r border-gray-200 px-1 sm:px-3 py-2 font-mono font-bold ${sem.backlogCount > 0 ? "text-[#c0392b]" : "text-[#107c41]"
                            }`}
                        >
                          {sem.backlogCount}
                        </td>
                        <td className="px-1 sm:px-3 py-2 font-mono font-semibold" style={{ fontFamily: "Mulish" }}>
                          {sem.totalSubjects ? `${sem.progressPercentage}%` : "Upcoming"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )
            )}

            {/* Tab 2: Backlog Centre */}
            {progressTab === "BACKLOGS" && (
              <div className="p-3 sm:p-4 space-y-4 text-[10px] sm:text-xs">
                <div>
                  <h3 className="font-bold text-[#003366] uppercase mb-2">
                    Active Pending Backlogs ({backlogsList.length})
                  </h3>
                  {backlogsList.length === 0 ? (
                    <p className="bg-emerald-50 border border-emerald-300 text-[#107c41] p-3 font-semibold">
                      Zero active backlogs. All appeared examination subjects are clear.
                    </p>
                  ) : (
                    <div className="border border-gray-300">
                      <table className="w-full table-fixed border-collapse text-[10px] sm:text-xs">
                        <thead>
                          <tr className="bg-[#f5f5f5] border-b border-gray-300 font-bold text-[#333333]">
                            <th className="border-r border-gray-300 px-1.5 sm:px-3 py-2 text-left w-[14%]">Sem</th>
                            <th className="border-r border-gray-300 px-1.5 sm:px-3 py-2 text-left w-[42%]">Subject Code &amp; Name</th>
                            <th className="border-r border-gray-300 px-1.5 sm:px-3 py-2 text-center w-[12%]">Grade</th>
                            <th className="border-r border-gray-300 px-1.5 sm:px-3 py-2 text-center w-[14%]">Attempts</th>
                            <th className="px-1.5 sm:px-3 py-2 text-left w-[18%]">Last Sitting</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {backlogsList.map((b) => (
                            <tr key={`${b.semId}-${b.subjectCode}`}>
                              <td className="border-r border-gray-200 px-1.5 sm:px-3 py-2 font-mono font-bold">{b.semester || b.semesterName}</td>
                              <td className="border-r border-gray-200 px-1.5 sm:px-3 py-2 break-words">
                                <span className="font-mono font-bold text-[#003366]">{b.subjectCode}</span> — {b.subjectName}
                              </td>
                              <td className="border-r border-gray-200 px-1.5 sm:px-3 py-2 text-center font-mono font-bold text-[#c0392b]">
                                {b.grade || b.latestGrade || b.latestResult || "F"}
                              </td>
                              <td className="border-r border-gray-200 px-1.5 sm:px-3 py-2 text-center font-mono">{b.attemptCount ?? b.attemptsCount ?? 1}</td>
                              <td className="px-1.5 sm:px-3 py-2 font-mono break-words">{b.latestExamMonthYear || "—"}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {clearedBacklogsList.length > 0 && (
                  <div>
                    <h3 className="font-bold text-[#003366] uppercase mb-2">
                      Cleared Backlog History ({clearedBacklogsList.length})
                    </h3>
                    <div className="border border-gray-300">
                      <table className="w-full table-fixed border-collapse text-[10px] sm:text-xs">
                        <thead>
                          <tr className="bg-[#f5f5f5] border-b border-gray-300 font-bold text-[#333333]">
                            <th className="border-r border-gray-300 px-1.5 sm:px-3 py-2 text-left w-[15%]">Sem</th>
                            <th className="border-r border-gray-300 px-1.5 sm:px-3 py-2 text-left w-[47%]">Subject</th>
                            <th className="border-r border-gray-300 px-1.5 sm:px-3 py-2 text-center w-[16%]">Attempts</th>
                            <th className="px-1.5 sm:px-3 py-2 text-left w-[22%]">Cleared In</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {clearedBacklogsList.map((b) => (
                            <tr key={`clr-${b.semId}-${b.subjectCode}`}>
                              <td className="border-r border-gray-200 px-1.5 sm:px-3 py-2 font-mono">{b.semester || b.semesterName}</td>
                              <td className="border-r border-gray-200 px-1.5 sm:px-3 py-2 break-words">
                                <span className="font-mono font-bold text-[#003366]">{b.subjectCode}</span> — {b.subjectName}
                              </td>
                              <td className="border-r border-gray-200 px-1.5 sm:px-3 py-2 text-center font-mono">{b.attemptCount ?? b.attemptsCount ?? 1}</td>
                              <td className="px-1.5 sm:px-3 py-2 font-mono font-bold text-[#107c41] break-words">
                                {b.clearedExamMonthYear || b.latestExamMonthYear || "Cleared"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Tab 3: All Subjects & Marks Ledger (Zero Horizontal Scroll) */}
            {progressTab === "SUBJECTS" && (
              subjectsList.length === 0 ? (
                <p className="text-center text-xs text-gray-500 py-5">No subject records available.</p>
              ) : (
                <table className="w-full table-fixed border-collapse text-[10px] sm:text-xs">
                  <thead className="bg-[#f5f5f5] text-[#333333] font-bold border-b border-gray-300">
                    <tr>
                      <th className="border-r border-gray-300 px-1 sm:px-3 py-2 text-left w-[12%]">Sem</th>
                      <th className="border-r border-gray-300 px-1 sm:px-3 py-2 text-left w-[16%]">Code</th>
                      <th className="border-r border-gray-300 px-1 sm:px-3 py-2 text-left w-[28%]">Subject Title</th>
                      <th className="border-r border-gray-300 px-1 sm:px-3 py-2 text-center w-[11%]">Marks</th>
                      <th className="border-r border-gray-300 px-1 sm:px-3 py-2 text-center w-[10%]">Grade</th>
                      <th className="border-r border-gray-300 px-1 sm:px-3 py-2 text-center w-[14%]">Status</th>
                      <th className="px-1 sm:px-3 py-2 text-center w-[9%]">Att</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {subjectsList.map((subj) => {
                      const st = subjectStatusBadge(subj.status);
                      return (
                        <tr key={`${subj.semId}-${subj.subjectCode}`} className="hover:bg-[#f8fafc]">
                          <td className="border-r border-gray-200 px-1 sm:px-3 py-2 font-mono">{subj.semester || subj.semesterName}</td>
                          <td className="border-r border-gray-200 px-1 sm:px-3 py-2 font-mono font-bold text-[#003366] break-all">
                            {subj.subjectCode}
                          </td>
                          <td className="border-r border-gray-200 px-1 sm:px-3 py-2 break-words">{subj.subjectName}</td>
                          <td className="border-r border-gray-200 px-1 sm:px-3 py-2 text-center font-mono">
                            {subj.subjectTotal || "—"}
                          </td>
                          <td className="border-r border-gray-200 px-1 sm:px-3 py-2 text-center font-mono font-bold">
                            {subj.grade || subj.latestGrade || "—"}
                          </td>
                          <td className="border-r border-gray-200 px-1 sm:px-3 py-2 text-center">
                            <span className={`inline-block text-[8px] sm:text-[10px] font-bold px-1 sm:px-2 py-0.5 border ${st.cls}`}>
                              {st.label}
                            </span>
                          </td>
                          <td className="px-1 sm:px-3 py-2 text-center font-mono">{subj.attemptCount ?? subj.attemptsCount ?? 1}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )
            )}

            {/* Tab 4: Diploma Completion Readiness */}
            {progressTab === "READINESS" && (
              <div className="p-4 text-xs space-y-2.5">
                <p className="font-bold text-[#003366]">
                  Status: {readiness?.title || "Evaluation in Progress"} ({schemeDisplay})
                </p>
                {readiness?.summary && <p className="text-gray-700">{readiness.summary}</p>}
                {Array.isArray(readiness?.criteria) && (
                  <ul className="divide-y divide-gray-200 border border-gray-300">
                    {readiness.criteria.map((c, idx) => (
                      <li key={idx} className="px-3 py-2 flex items-center justify-between gap-2 bg-white">
                        <div>
                          <span className="font-semibold text-[#003366]">{c.label}</span>
                          {c.detail && <span className="text-gray-600 ml-2">({c.detail})</span>}
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 border ${c.met
                            ? "bg-emerald-50 text-[#107c41] border-emerald-300"
                            : "bg-amber-50 text-amber-800 border-amber-300"
                            }`}
                        >
                          {c.met ? "SATISFIED" : "PENDING"}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>

        {/* 4. Department HOD Notices, Academic Deadlines & Student Grievance */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left 7 Cols: Department HOD Notices Only (Image 1 Official Notifications box removed as requested) */}
          <div className="lg:col-span-7">
            <div className="border border-gray-300 bg-white">
              <div className="bg-[#1C75BC] text-white px-3.5 py-2 flex items-center justify-between text-xs font-bold uppercase tracking-wide">
                <span>Department HOD Notices ({branchDisplay || "Your Branch"} Only)</span>
                <span className="text-[10px] font-mono bg-white/15 px-2 py-0.5">DEPARTMENTAL</span>
              </div>
              <div className="p-3.5 text-xs">
                {!branchNotices || branchNotices.length === 0 ? (
                  <p className="text-gray-500 text-center py-6">
                    No notices published by your {branchDisplay || "department"} HOD yet.
                  </p>
                ) : (
                  <ul className="divide-y divide-gray-200">
                    {branchNotices.slice(0, 6).map((n) => (
                      <li key={n.id} className="py-2.5 first:pt-0 last:pb-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-[#003366]">{n.title}</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 border border-gray-300 bg-[#f5f5f5]">
                            {n.priority || "NORMAL"}
                          </span>
                        </div>
                        <p className="text-gray-700 mt-1">{n.content}</p>
                        {n.publishedAt && (
                          <span className="text-[10px] text-gray-500 font-mono block mt-1">
                            Date: {new Date(n.publishedAt).toLocaleDateString("en-IN")}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>

          {/* Right 5 Cols: Student Grievance & HOD Support */}
          <div className="lg:col-span-5 space-y-5">
            <div className="border border-gray-300 bg-white">
              <div className="bg-[#1C75BC] text-white px-3.5 py-2 flex items-center justify-between text-xs font-bold uppercase tracking-wide">
                <span>Student Grievance &amp; HOD Support</span>
                <span className="font-mono text-[11px]">{openComplaintsCount} OPEN</span>
              </div>
              <div className="p-3.5 text-xs space-y-2.5">
                <p className="text-[11px] text-gray-700 leading-relaxed">
                  Report attendance discrepancies, hall ticket issues, or result corrections directly to your College &amp; Branch HOD.
                </p>
                <Link
                  to="/student/support"
                  className="block w-full text-center bg-[#003366] hover:bg-[#1C75BC] text-white font-bold py-2"
                >
                  Open Grievance &amp; Support Portal &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* 5. Official Student Services Quick Directory Table */}
        <div className="border border-gray-300 bg-white">
          <div className="bg-[#f5f5f5] border-b border-gray-300 px-3.5 py-2 text-xs font-bold uppercase text-[#003366]">
            Official TG SBTET Student Services Directory
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-y divide-gray-200 text-xs text-center font-semibold text-[#003366]">
            <Link to="/Results/consolidatedResults" className="p-3 hover:bg-[#eef5fb]">Consolidated Results</Link>
            <Link to="/student/results" className="p-3 hover:bg-[#eef5fb]">Semester Marks Memo</Link>
            <Link to="/student/attendance" className="p-3 hover:bg-[#eef5fb]">Biometric Attendance Report</Link>
            <Link to="/student/support" className="p-3 hover:bg-[#eef5fb]">Student Grievance &amp; Support</Link>
            <Link to="/Fee/exam" className="p-3 hover:bg-[#eef5fb]">Exam Fee Receipt</Link>
            <Link to="/halltickets" className="p-3 hover:bg-[#eef5fb]">Hall Ticket Download</Link>
            <Link to="/student/certificates" className="p-3 hover:bg-[#eef5fb]">Bonafide / Certificates</Link>
            <Link to="/ecet-papers" className="p-3 hover:bg-[#eef5fb]">TG-ECET Previous Papers</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
