import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import api, { apiErrorMessage } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import GovLoader from "../../components/GovLoader";

const CHAPTER_STATUSES = [
  { value: "NOT_STARTED", label: "Not Started", cls: "bg-slate-100 text-slate-700 border-slate-300" },
  { value: "IN_PROGRESS", label: "In Progress", cls: "bg-[#eaf3fa] text-[#003366] border-[#93c5fd]" },
  { value: "NEEDS_REVISION", label: "Needs Revision", cls: "bg-amber-50 text-amber-900 border-amber-300" },
  { value: "COMPLETED", label: "Completed", cls: "bg-emerald-50 text-[#107c41] border-emerald-300" },
];

function subjectStatusBadge(status) {
  switch (status) {
    case "PASSED":
      return { label: "PASSED", cls: "bg-emerald-50 text-[#107c41] border-emerald-300" };
    case "BACKLOG":
      return { label: "BACKLOG", cls: "bg-rose-50 text-rose-800 border-rose-300" };
    case "NOT_ATTEMPTED":
      return { label: "NOT ATTEMPTED", cls: "bg-slate-100 text-slate-700 border-slate-300" };
    default:
      return { label: "UPCOMING", cls: "bg-[#eaf3fa] text-[#1C75BC] border-sky-200" };
  }
}

function semesterStatusBadge(status) {
  switch (status) {
    case "COMPLETED":
      return { label: "CLEARED", cls: "bg-emerald-50 text-[#107c41] border-emerald-300" };
    case "BACKLOG_PENDING":
      return { label: "BACKLOG PENDING", cls: "bg-rose-50 text-rose-800 border-rose-300" };
    case "IN_PROGRESS":
      return { label: "IN PROGRESS", cls: "bg-amber-50 text-amber-900 border-amber-300" };
    default:
      return { label: "UPCOMING", cls: "bg-[#eaf3fa] text-[#1C75BC] border-sky-200" };
  }
}

export default function ProgressTrackerPage() {
  const { user } = useAuth();
  const [diploma, setDiploma] = useState(null);
  const [syllabusData, setSyllabusData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("semesters"); // semesters | backlog | attempts | syllabus
  const [expandedSemId, setExpandedSemId] = useState(null);

  const [form, setForm] = useState({
    semester: user?.currentSemester || "5SEM",
    subjectCode: "",
    subjectName: "",
    chapterName: "",
    status: "IN_PROGRESS",
  });
  const [savingChapter, setSavingChapter] = useState(false);

  const loadAll = useCallback(async (forceLive = false) => {
    if (forceLive) setSyncing(true);
    else setLoading(true);
    setError("");

    try {
      const [dipRes, sylRes] = await Promise.allSettled([
        forceLive
          ? api.post("/student/progress-tracker/diploma/sync")
          : api.get("/student/progress-tracker/diploma"),
        api.get("/student/progress-tracker"),
      ]);

      if (dipRes.status === "fulfilled" && dipRes.value?.data) {
        setDiploma(dipRes.value.data);
        const sems = dipRes.value.data.semesters || [];
        const firstWithSubjects = sems.find((s) => s.subjects?.length > 0);
        if (firstWithSubjects && expandedSemId == null) {
          setExpandedSemId(firstWithSubjects.semId);
        }
      } else {
        setError(apiErrorMessage(dipRes.reason, "Could not synchronize Diploma Progress Tracker."));
      }

      if (sylRes.status === "fulfilled" && sylRes.value?.data) {
        setSyllabusData(sylRes.value.data);
      }
    } finally {
      setLoading(false);
      setSyncing(false);
    }
  }, [expandedSemId]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    document.title = "Diploma Progress Tracker | State Board of Technical Education and Training Telangana";
    loadAll(false);
  }, []);

  async function handleAddChapter(e) {
    e.preventDefault();
    if (!form.subjectName.trim() || !form.chapterName.trim()) return;
    setSavingChapter(true);
    try {
      await api.post("/student/progress-tracker", {
        ...form,
        schemeCode: diploma?.schemeCode || user?.schemeCode || "C21",
      });
      setForm((f) => ({ ...f, subjectCode: "", subjectName: "", chapterName: "" }));
      const sylRes = await api.get("/student/progress-tracker");
      if (sylRes.data) setSyllabusData(sylRes.data);
    } catch (err) {
      setError(apiErrorMessage(err, "Could not save syllabus unit."));
    } finally {
      setSavingChapter(false);
    }
  }

  async function handleUpdateChapterStatus(id, nextStatus) {
    try {
      await api.patch(`/student/progress-tracker/${id}`, { status: nextStatus });
      const sylRes = await api.get("/student/progress-tracker");
      if (sylRes.data) setSyllabusData(sylRes.data);
    } catch {}
  }

  async function handleDeleteChapter(id) {
    try {
      await api.delete(`/student/progress-tracker/${id}`);
      const sylRes = await api.get("/student/progress-tracker");
      if (sylRes.data) setSyllabusData(sylRes.data);
    } catch {}
  }

  if (loading && !diploma) {
    return <GovLoader label="Synchronizing SBTET consolidated records & backlog history…" />;
  }

  const semesters = diploma?.semesters || [];
  const backlogCentre = diploma?.backlogCentre || {
    activeBacklogs: [],
    clearedBacklogs: [],
    activeCount: 0,
    clearedCount: 0,
    totalAttemptsLogged: 0,
    clearanceRatePercentage: 100,
  };
  const readiness = diploma?.readiness || { status: "AWAITING_SYNC", title: "Loading", checks: [], ruleNote: "" };
  const allAttemptSubjects = semesters.flatMap((s) => s.subjects || []);

  return (
    <div className="w-full min-h-[calc(100vh-220px)] bg-white pb-12" style={{ fontFamily: "'Mulish', Arial, sans-serif" }}>
      {/* Official Top Breadcrumb Strip */}
      <div className="w-full bg-[#e9ecef] border-b border-[#dee2e6] min-h-[36px] flex items-center py-1">
        <div className="max-w-[1320px] w-full mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
          <div className="flex items-center gap-1.5">
            <Link to="/" className="text-[#003366] font-semibold hover:underline">Home</Link>
            <span className="text-gray-500">/</span>
            <Link to="/student/dashboard" className="text-[#003366] font-semibold hover:underline">Student Portal</Link>
            <span className="text-gray-500">/</span>
            <span className="text-[#6c757d] font-semibold">Diploma Progress Tracker</span>
          </div>
          <span className="text-[11px] font-mono text-[#003366]">
            {diploma?.lastSyncedAt
              ? `Last Synced: ${new Date(diploma.lastSyncedAt + (diploma.lastSyncedAt.endsWith("Z") ? "" : "Z")).toLocaleString("en-IN")}`
              : "Sync Ready"}
          </span>
        </div>
      </div>

      <div className="max-w-[1320px] w-full mx-auto px-4 sm:px-6 pt-5 space-y-5 text-[#1f2933]">
        {/* Page Heading & Official Sync Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-gray-200 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-[4px] h-[26px] bg-[#28a745] shrink-0" />
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-[#003366]">
                Diploma Progress Tracker &amp; Backlog Centre
              </h1>
              <p className="text-xs text-gray-600 mt-0.5">
                Official subject-wise completion, marks history, backlog clearance &amp; SBTET regulation readiness.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => loadAll(true)}
              disabled={syncing}
              className="bg-[#1C75BC] hover:bg-[#155a92] text-white font-bold px-3.5 py-2 rounded-xs cursor-pointer disabled:opacity-60"
            >
              {syncing ? "Syncing SBTET…" : "Sync with SBTET Results"}
            </button>
            <Link
              to="/student/results"
              className="bg-[#107c41] hover:bg-[#0c6233] text-white font-bold px-3.5 py-2 rounded-xs"
            >
              View Marks Card
            </Link>
            <Link
              to="/student/dashboard"
              className="border border-gray-300 bg-[#f8fafc] hover:bg-gray-100 text-[#003366] font-bold px-3 py-2 rounded-xs"
            >
              Dashboard
            </Link>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-700 text-red-900 text-xs px-4 py-3">
            {error}
          </div>
        )}

        {/* Official Student Academic Dossier Table */}
        <div className="overflow-x-auto border border-gray-300">
          <table className="w-full border-collapse text-xs">
            <tbody>
              <tr className="border-b border-gray-300">
                <th className="bg-[#eef5fb] text-[#003366] font-bold px-3 py-2 text-left border-r border-gray-300 w-36">Student PIN</th>
                <td className="px-3 py-2 font-mono font-bold border-r border-gray-300">{diploma?.studentPin || user?.pin || "—"}</td>
                <th className="bg-[#eef5fb] text-[#003366] font-bold px-3 py-2 text-left border-r border-gray-300 w-36">Student Name</th>
                <td className="px-3 py-2 font-bold border-r border-gray-300">{diploma?.studentName || user?.fullName || "—"}</td>
                <th className="bg-[#eef5fb] text-[#003366] font-bold px-3 py-2 text-left border-r border-gray-300 w-36">Regulation / Branch</th>
                <td className="px-3 py-2 font-semibold">
                  {diploma?.schemeCode || user?.schemeCode || "C21"} &bull; {diploma?.branchCode || "DIPLOMA"} ({diploma?.currentSemester || "—"})
                </td>
              </tr>
              <tr>
                <th className="bg-[#eef5fb] text-[#003366] font-bold px-3 py-2 text-left border-r border-gray-300">Overall CGPA</th>
                <td className="px-3 py-2 font-mono font-bold text-[#003366] border-r border-gray-300">{diploma?.cgpa ?? "—"}</td>
                <th className="bg-[#eef5fb] text-[#003366] font-bold px-3 py-2 text-left border-r border-gray-300">Credits Earned</th>
                <td className="px-3 py-2 font-mono font-semibold border-r border-gray-300">
                  {diploma?.creditsGained ?? 0} / {diploma?.totalCredits ?? 0}
                </td>
                <th className="bg-[#eef5fb] text-[#003366] font-bold px-3 py-2 text-left border-r border-gray-300">Diploma Progress</th>
                <td className="px-3 py-2">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-gray-200 h-2.5 rounded-xs overflow-hidden max-w-[140px]">
                      <div className="bg-[#107c41] h-full" style={{ width: `${diploma?.overallProgressPercentage ?? 0}%` }} />
                    </div>
                    <strong className="font-mono text-[#107c41]">{diploma?.overallProgressPercentage ?? 0}%</strong>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Statutory Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 border border-gray-300 divide-y sm:divide-y-0 divide-x divide-gray-300 bg-[#f8fafc] text-center">
          <div className="p-3">
            <span className="text-[10px] font-bold uppercase text-gray-500 block">Overall Progress</span>
            <span className="text-2xl font-extrabold text-[#1C75BC] font-mono">{diploma?.overallProgressPercentage ?? 0}%</span>
          </div>
          <div className="p-3">
            <span className="text-[10px] font-bold uppercase text-gray-500 block">Attempted Subjects</span>
            <span className="text-2xl font-extrabold text-[#003366] font-mono">{diploma?.totalSubjects ?? 0}</span>
          </div>
          <div className="p-3">
            <span className="text-[10px] font-bold uppercase text-gray-500 block">Passed Subjects</span>
            <span className="text-2xl font-extrabold text-[#107c41] font-mono">{diploma?.passedSubjects ?? 0}</span>
          </div>
          <div className="p-3">
            <span className="text-[10px] font-bold uppercase text-gray-500 block">Pending Backlogs</span>
            <span className={`text-2xl font-extrabold font-mono ${(diploma?.pendingBacklogs ?? 0) > 0 ? "text-red-700" : "text-[#107c41]"}`}>
              {diploma?.pendingBacklogs ?? 0}
            </span>
          </div>
          <div className="p-3">
            <span className="text-[10px] font-bold uppercase text-gray-500 block">Remaining / Upcoming</span>
            <span className="text-2xl font-extrabold text-gray-700 font-mono">
              {diploma?.remainingSubjectsEstimate ?? 0}
            </span>
          </div>
        </div>

        {/* Diploma Completion Readiness Box */}
        <div className="border border-gray-300 bg-white">
          <div className="bg-[#1C75BC] text-white px-4 py-2 text-xs font-bold uppercase tracking-wide flex flex-wrap justify-between gap-2">
            <span>Diploma Completion Readiness ({diploma?.schemeCode || "SBTET"} Rules)</span>
            <span className="bg-white text-[#003366] px-2 py-0.5 rounded-xs text-[10px]">{readiness.title}</span>
          </div>
          <div className="p-4 space-y-3 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {(readiness.checks || []).map((chk, idx) => (
                <div key={idx} className="border border-gray-300 bg-[#f8fafc] p-2.5 flex items-start gap-2">
                  <span className={`font-bold text-sm leading-none mt-0.5 ${chk.passed ? "text-[#107c41]" : "text-amber-700"}`}>
                    {chk.passed ? "✓" : "•"}
                  </span>
                  <div>
                    <p className="font-bold text-[#003366]">{chk.label}</p>
                    <p className="text-[11px] text-gray-600 mt-0.5">{chk.detail}</p>
                  </div>
                </div>
              ))}
            </div>
            {readiness.ruleNote && (
              <p className="text-[11px] text-gray-600 bg-[#eef5fb] border-l-4 border-[#1C75BC] px-3 py-2">
                {readiness.ruleNote}
              </p>
            )}
          </div>
        </div>

        {/* Official Navigation Tabs */}
        <div className="flex flex-wrap border-b border-gray-300 text-xs font-bold gap-1">
          {[
            { id: "semesters", label: `Semester-Wise Progress (${semesters.length})` },
            { id: "backlog", label: `Backlog Centre (${backlogCentre.activeCount} Active • ${backlogCentre.clearedCount} Cleared)` },
            { id: "attempts", label: `Marks & Attempts Ledger (${backlogCentre.totalAttemptsLogged})` },
            { id: "syllabus", label: `Unit-Wise Study Checklist (${syllabusData?.summary?.totalChapters ?? 0})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2.5 border border-b-0 rounded-t-xs cursor-pointer transition-colors ${
                activeTab === t.id
                  ? "bg-[#1C75BC] text-white border-[#1C75BC]"
                  : "bg-[#f8fafc] text-[#003366] border-gray-300 hover:bg-[#eef5fb]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* TAB 1: SEMESTER-WISE PROGRESS */}
        {activeTab === "semesters" && (
          <div className="space-y-4">
            <div className="overflow-x-auto border border-gray-300">
              <table className="w-full border-collapse text-xs text-left">
                <thead className="bg-[#eef5fb] text-[#003366] font-bold uppercase text-[11px] border-b border-gray-300">
                  <tr>
                    <th className="border-r border-gray-300 px-3 py-2">Semester</th>
                    <th className="border-r border-gray-300 px-3 py-2">Academic Status</th>
                    <th className="border-r border-gray-300 px-3 py-2 text-right">SGPA</th>
                    <th className="border-r border-gray-300 px-3 py-2 text-right">Subjects</th>
                    <th className="border-r border-gray-300 px-3 py-2 text-right">Passed</th>
                    <th className="border-r border-gray-300 px-3 py-2 text-right">Backlogs</th>
                    <th className="border-r border-gray-300 px-3 py-2 text-right">Completion</th>
                    <th className="px-3 py-2 text-center">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-300">
                  {semesters.map((sem) => {
                    const badge = semesterStatusBadge(sem.status);
                    const isExpanded = expandedSemId === sem.semId;
                    return (
                      <tr key={sem.semId} className="hover:bg-[#f8fafc]">
                        <td className="border-r border-gray-300 px-3 py-2 font-bold text-[#003366]">{sem.semester}</td>
                        <td className="border-r border-gray-300 px-3 py-2">
                          <span className={`inline-block text-[10px] font-bold px-2 py-0.5 border ${badge.cls}`}>
                            {badge.label}
                          </span>
                        </td>
                        <td className="border-r border-gray-300 px-3 py-2 text-right font-mono font-bold">{sem.sgpa}</td>
                        <td className="border-r border-gray-300 px-3 py-2 text-right font-mono">{sem.totalSubjects || "—"}</td>
                        <td className="border-r border-gray-300 px-3 py-2 text-right font-mono text-[#107c41] font-bold">{sem.passedSubjects || "—"}</td>
                        <td className={`border-r border-gray-300 px-3 py-2 text-right font-mono font-bold ${sem.backlogCount > 0 ? "text-red-700" : ""}`}>
                          {sem.totalSubjects ? sem.backlogCount : "0"}
                        </td>
                        <td className="border-r border-gray-300 px-3 py-2 text-right font-mono">
                          {sem.totalSubjects ? `${sem.progressPercentage}%` : "Upcoming"}
                        </td>
                        <td className="px-3 py-2 text-center">
                          {sem.subjects?.length > 0 ? (
                            <button
                              type="button"
                              onClick={() => setExpandedSemId(isExpanded ? null : sem.semId)}
                              className="text-[#1C75BC] font-bold hover:underline cursor-pointer"
                            >
                              {isExpanded ? "Hide Subjects" : `View Subjects (${sem.subjects.length})`}
                            </button>
                          ) : (
                            <span className="text-gray-400">No Exam Yet</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Expanded Subject-by-Subject Ledger */}
            {expandedSemId != null && (() => {
              const targetSem = semesters.find((s) => s.semId === expandedSemId);
              if (!targetSem || !targetSem.subjects?.length) return null;
              return (
                <div className="border border-gray-300">
                  <div className="bg-[#003366] text-white px-4 py-2 text-xs font-bold flex justify-between">
                    <span>{targetSem.semester} — Subject-Wise Status &amp; Marks Breakdown</span>
                    <span>SGPA: {targetSem.sgpa}</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-xs text-left">
                      <thead className="bg-[#f5f5f5] text-gray-800 text-[11px] font-bold border-b border-gray-300">
                        <tr>
                          <th className="border-r border-gray-300 px-2.5 py-2">Code</th>
                          <th className="border-r border-gray-300 px-2.5 py-2">Subject Name</th>
                          <th className="border-r border-gray-300 px-2.5 py-2 text-center">Mid1 / Mid2</th>
                          <th className="border-r border-gray-300 px-2.5 py-2 text-center">Int / End</th>
                          <th className="border-r border-gray-300 px-2.5 py-2 text-right">Total</th>
                          <th className="border-r border-gray-300 px-2.5 py-2 text-center">Grade</th>
                          <th className="border-r border-gray-300 px-2.5 py-2 text-center">Credits</th>
                          <th className="border-r border-gray-300 px-2.5 py-2">Latest Exam</th>
                          <th className="px-2.5 py-2 text-center">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {targetSem.subjects.map((sub) => {
                          const st = subjectStatusBadge(sub.status);
                          return (
                            <tr key={sub.subjectCode} className="hover:bg-[#f8fafc]">
                              <td className="border-r border-gray-200 px-2.5 py-2 font-mono font-bold text-[#003366]">{sub.subjectCode}</td>
                              <td className="border-r border-gray-200 px-2.5 py-2 font-medium">
                                {sub.subjectName}
                                {sub.clearedBacklog && (
                                  <span className="ml-2 text-[10px] font-bold text-[#1C75BC] bg-[#eaf3fa] border border-sky-200 px-1.5 py-0.5">
                                    CLEARED BACKLOG ({sub.attemptCount} attempts)
                                  </span>
                                )}
                              </td>
                              <td className="border-r border-gray-200 px-2.5 py-2 text-center font-mono">{sub.mid1Marks} / {sub.mid2Marks}</td>
                              <td className="border-r border-gray-200 px-2.5 py-2 text-center font-mono">{sub.internalMarks} / {sub.endExamMarks}</td>
                              <td className="border-r border-gray-200 px-2.5 py-2 text-right font-mono font-bold">{sub.subjectTotal}</td>
                              <td className="border-r border-gray-200 px-2.5 py-2 text-center font-mono font-bold">{sub.grade}</td>
                              <td className="border-r border-gray-200 px-2.5 py-2 text-center font-mono">{sub.creditsGained}/{sub.maxCredits}</td>
                              <td className="border-r border-gray-200 px-2.5 py-2 text-[11px]">{sub.latestExamMonthYear}</td>
                              <td className="px-2.5 py-2 text-center">
                                <span className={`inline-block text-[10px] font-bold px-2 py-0.5 border ${st.cls}`}>
                                  {st.label}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* TAB 2: BACKLOG CENTRE */}
        {activeTab === "backlog" && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 border border-gray-300 divide-y sm:divide-y-0 divide-x divide-gray-300 bg-[#f8fafc] text-xs text-center">
              <div className="p-3">
                <span className="uppercase text-[10px] font-bold text-gray-500 block">Pending Backlogs</span>
                <strong className={`text-xl font-mono ${backlogCentre.activeCount > 0 ? "text-red-700" : "text-[#107c41]"}`}>
                  {backlogCentre.activeCount}
                </strong>
              </div>
              <div className="p-3">
                <span className="uppercase text-[10px] font-bold text-gray-500 block">Cleared Backlogs History</span>
                <strong className="text-xl font-mono text-[#1C75BC]">{backlogCentre.clearedCount}</strong>
              </div>
              <div className="p-3">
                <span className="uppercase text-[10px] font-bold text-gray-500 block">Backlog Clearance Rate</span>
                <strong className="text-xl font-mono text-[#107c41]">{backlogCentre.clearanceRatePercentage}%</strong>
              </div>
            </div>

            {/* Active Backlogs Table */}
            <div className="border border-gray-300">
              <div className="bg-[#7a1f2b] text-white px-4 py-2 text-xs font-bold uppercase">
                Pending Backlog Subjects ({backlogCentre.activeCount})
              </div>
              {backlogCentre.activeBacklogs.length === 0 ? (
                <p className="p-6 text-xs text-[#107c41] font-semibold text-center bg-emerald-50/40">
                  Zero pending backlog subjects. Unattempted and upcoming semester subjects are not counted as backlogs.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-xs text-left">
                    <thead className="bg-[#eef5fb] text-[#003366] text-[11px] font-bold border-b border-gray-300">
                      <tr>
                        <th className="border-r border-gray-300 px-3 py-2">Sem</th>
                        <th className="border-r border-gray-300 px-3 py-2">Subject Code</th>
                        <th className="border-r border-gray-300 px-3 py-2">Subject Name</th>
                        <th className="border-r border-gray-300 px-3 py-2 text-right">Attempts</th>
                        <th className="border-r border-gray-300 px-3 py-2 text-right">Last Total Marks</th>
                        <th className="px-3 py-2">Attempt History</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {backlogCentre.activeBacklogs.map((b) => (
                        <tr key={`${b.semId}-${b.subjectCode}`} className="hover:bg-red-50/30">
                          <td className="border-r border-gray-200 px-3 py-2 font-mono font-bold">{b.semester}</td>
                          <td className="border-r border-gray-200 px-3 py-2 font-mono font-bold text-red-800">{b.subjectCode}</td>
                          <td className="border-r border-gray-200 px-3 py-2 font-semibold">{b.subjectName}</td>
                          <td className="border-r border-gray-200 px-3 py-2 text-right font-mono">{b.attemptCount}</td>
                          <td className="border-r border-gray-200 px-3 py-2 text-right font-mono">{b.subjectTotal}</td>
                          <td className="px-3 py-2 text-[11px] text-gray-700">
                            {(b.attempts || []).map((a, idx) => (
                              <span key={idx} className="inline-block mr-2 mb-1 bg-red-50 border border-red-200 px-1.5 py-0.5 font-mono">
                                {a.examMonthYear} ({a.wholeOrSupply}): {a.result} [{a.subjectTotal}]
                              </span>
                            ))}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Cleared Backlogs History Table */}
            <div className="border border-gray-300">
              <div className="bg-[#1C75BC] text-white px-4 py-2 text-xs font-bold uppercase">
                Cleared Backlogs &amp; Examination History ({backlogCentre.clearedCount})
              </div>
              {backlogCentre.clearedBacklogs.length === 0 ? (
                <p className="p-6 text-xs text-gray-500 text-center">
                  No previously failed subjects cleared via supplementary attempts recorded yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-xs text-left">
                    <thead className="bg-[#eef5fb] text-[#003366] text-[11px] font-bold border-b border-gray-300">
                      <tr>
                        <th className="border-r border-gray-300 px-3 py-2">Sem</th>
                        <th className="border-r border-gray-300 px-3 py-2">Subject Code &amp; Name</th>
                        <th className="border-r border-gray-300 px-3 py-2">Cleared On</th>
                        <th className="border-r border-gray-300 px-3 py-2 text-right">Final Marks / Grade</th>
                        <th className="px-3 py-2">All Preserved Attempts</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {backlogCentre.clearedBacklogs.map((c) => (
                        <tr key={`${c.semId}-${c.subjectCode}`}>
                          <td className="border-r border-gray-200 px-3 py-2 font-mono font-bold">{c.semester}</td>
                          <td className="border-r border-gray-200 px-3 py-2">
                            <strong className="font-mono text-[#003366]">{c.subjectCode}</strong> — {c.subjectName}
                          </td>
                          <td className="border-r border-gray-200 px-3 py-2 font-semibold text-[#107c41]">
                            {c.clearedExamMonthYear || c.latestExamMonthYear}
                          </td>
                          <td className="border-r border-gray-200 px-3 py-2 text-right font-mono font-bold">
                            {c.subjectTotal} ({c.grade})
                          </td>
                          <td className="px-3 py-2 text-[11px]">
                            {(c.attempts || []).map((a, idx) => (
                              <span
                                key={idx}
                                className={`inline-block mr-2 mb-1 border px-1.5 py-0.5 font-mono ${
                                  a.result === "P"
                                    ? "bg-emerald-50 border-emerald-300 text-[#107c41]"
                                    : "bg-red-50 border-red-200 text-red-800"
                                }`}
                              >
                                {a.examMonthYear} ({a.wholeOrSupply}): {a.result} [{a.subjectTotal}]
                              </span>
                            ))}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: FULL MARKS & ATTEMPTS LEDGER */}
        {activeTab === "attempts" && (
          <div className="border border-gray-300 overflow-x-auto">
            <table className="w-full border-collapse text-xs text-left">
              <thead className="bg-[#eef5fb] text-[#003366] text-[11px] font-bold border-b border-gray-300">
                <tr>
                  <th className="border-r border-gray-300 px-3 py-2">Sem</th>
                  <th className="border-r border-gray-300 px-3 py-2">Subject</th>
                  <th className="border-r border-gray-300 px-3 py-2">Exam Month-Year</th>
                  <th className="border-r border-gray-300 px-3 py-2 text-center">Reg/Sup</th>
                  <th className="border-r border-gray-300 px-3 py-2 text-right">Marks</th>
                  <th className="border-r border-gray-300 px-3 py-2 text-center">Grade</th>
                  <th className="px-3 py-2 text-center">Attempt Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {allAttemptSubjects.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-gray-500">
                      No examination attempts synchronized yet. Click &ldquo;Sync with SBTET Results&rdquo; above.
                    </td>
                  </tr>
                ) : (
                  allAttemptSubjects.flatMap((sub) =>
                    (sub.attempts || []).map((att, idx) => (
                      <tr key={`${sub.semId}-${sub.subjectCode}-${idx}`} className="hover:bg-[#f8fafc]">
                        <td className="border-r border-gray-200 px-3 py-2 font-mono">{sub.semester}</td>
                        <td className="border-r border-gray-200 px-3 py-2">
                          <strong className="font-mono text-[#003366]">{sub.subjectCode}</strong> — {sub.subjectName}
                        </td>
                        <td className="border-r border-gray-200 px-3 py-2">{att.examMonthYear}</td>
                        <td className="border-r border-gray-200 px-3 py-2 text-center font-mono">{att.wholeOrSupply}</td>
                        <td className="border-r border-gray-200 px-3 py-2 text-right font-mono">{att.subjectTotal}</td>
                        <td className="border-r border-gray-200 px-3 py-2 text-center font-mono">{att.grade}</td>
                        <td className="px-3 py-2 text-center font-bold font-mono">
                          <span className={att.result === "P" ? "text-[#107c41]" : "text-red-700"}>{att.result}</span>
                        </td>
                      </tr>
                    ))
                  )
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 4: PERSONAL SYLLABUS CHECKLIST */}
        {activeTab === "syllabus" && (
          <div className="border border-gray-300 p-4 space-y-4">
            <form onSubmit={handleAddChapter} className="bg-[#eef5fb] border border-gray-300 p-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2 text-xs">
              <input type="text" placeholder="Sem (e.g. 5SEM)" value={form.semester} onChange={(e) => setForm((f) => ({ ...f, semester: e.target.value }))} className="gov-input text-xs py-1.5" />
              <input type="text" placeholder="Code (CS-501)" value={form.subjectCode} onChange={(e) => setForm((f) => ({ ...f, subjectCode: e.target.value }))} className="gov-input text-xs py-1.5" />
              <input type="text" required placeholder="Subject Name *" value={form.subjectName} onChange={(e) => setForm((f) => ({ ...f, subjectName: e.target.value }))} className="gov-input text-xs py-1.5" />
              <input type="text" required placeholder="Unit / Chapter Title *" value={form.chapterName} onChange={(e) => setForm((f) => ({ ...f, chapterName: e.target.value }))} className="gov-input text-xs py-1.5" />
              <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))} className="gov-input text-xs py-1.5">
                {CHAPTER_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
              <button type="submit" disabled={savingChapter} className="bg-[#1C75BC] text-white font-bold px-3 py-1.5 rounded-xs cursor-pointer">
                {savingChapter ? "Saving…" : "+ Add Unit"}
              </button>
            </form>

            {!syllabusData?.items?.length ? (
              <p className="text-xs text-gray-500 text-center py-6 border border-dashed border-gray-300">
                No custom study chapters added yet. Add units above to track ongoing preparation.
              </p>
            ) : (
              <div className="overflow-x-auto border border-gray-300">
                <table className="w-full border-collapse text-xs text-left">
                  <thead className="bg-[#eef5fb] text-[#003366] text-[11px] font-bold border-b border-gray-300">
                    <tr>
                      <th className="border-r border-gray-300 px-3 py-2">Sem</th>
                      <th className="border-r border-gray-300 px-3 py-2">Subject</th>
                      <th className="border-r border-gray-300 px-3 py-2">Unit / Chapter</th>
                      <th className="border-r border-gray-300 px-3 py-2">Status</th>
                      <th className="px-3 py-2 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {syllabusData.items.map((it) => (
                      <tr key={it.id}>
                        <td className="border-r border-gray-200 px-3 py-2 font-mono font-bold">{it.semester}</td>
                        <td className="border-r border-gray-200 px-3 py-2">[{it.subjectCode}] {it.subjectName}</td>
                        <td className="border-r border-gray-200 px-3 py-2">{it.chapterName}</td>
                        <td className="border-r border-gray-200 px-3 py-2">
                          <select
                            value={it.status}
                            onChange={(e) => handleUpdateChapterStatus(it.id, e.target.value)}
                            className="border border-gray-300 px-2 py-1 text-[11px] font-bold bg-white"
                          >
                            {CHAPTER_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                          </select>
                        </td>
                        <td className="px-3 py-2 text-right">
                          <button type="button" onClick={() => handleDeleteChapter(it.id)} className="text-red-700 hover:underline cursor-pointer">
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
