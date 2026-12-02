import { useEffect, useState, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import api, { apiErrorMessage } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import GovLoader from "../../components/GovLoader";
import CertificateStatusStepper from "../../components/CertificateStatusStepper";
import usePolling from "../../hooks/usePolling";

const CERTIFICATE_TYPES = [
  { code: "BONAFIDE", label: "Bonafide / Study Certificate" },
  { code: "CONDUCT", label: "Study & Conduct Certificate" },
  { code: "CUSTODIAN", label: "Custodian Certificate" },
  { code: "FEE_STRUCTURE", label: "Fee Structure Certificate" },
  { code: "NO_OBJECTION", label: "No Objection Certificate (NOC)" },
  { code: "MEDIUM_OF_INSTRUCTION", label: "Medium of Instruction Certificate" },
];

const PURPOSE_PRESETS = [
  "ePass / Post-Matric Scholarship Renewal",
  "Bank Education Loan",
  "Bus Pass / Railway Concession",
  "Passport / Identity Verification",
  "Industrial Training / Internship",
  "Passport / Higher Education Admission",
  "Other",
];

function getDefaultAcademicYear() {
  const now = new Date();
  const yr = now.getFullYear();
  const start = now.getMonth() >= 5 ? yr : yr - 1;
  return `${start}-${start + 1}`;
}

export default function CertificatesPage() {
  const { user } = useAuth();
  const [applications, setApplications] = useState(null);
  const [activeTab, setActiveTab] = useState("apply"); // "apply" | "track"
  const [certificateType, setCertificateType] = useState("BONAFIDE");
  const [purposePreset, setPurposePreset] = useState(PURPOSE_PRESETS[0]);
  const [customPurpose, setCustomPurpose] = useState("");
  const [academicYear, setAcademicYear] = useState(getDefaultAcademicYear());
  const [semester, setSemester] = useState(user?.currentSemester || "");
  const [additionalRemarks, setAdditionalRemarks] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successInfo, setSuccessInfo] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    document.title =
      "Bonafide & Certificate Application | State Board of Technical Education and Training Telangana";
  }, []);

  useEffect(() => {
    if (user?.currentSemester && !semester) {
      setSemester(user.currentSemester);
    }
  }, [user?.currentSemester, semester]);

  const loadApplications = useCallback(async (isBackground = false) => {
    try {
      const res = await api.get("/student/certificates");
      setApplications(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      if (!isBackground) {
        setError(apiErrorMessage(err, "Could not load your certificate applications."));
        setApplications([]);
      }
    }
  }, []);

  useEffect(() => {
    loadApplications(false);
  }, [loadApplications]);

  // Keep status tracker live as HOD reviews/completes requests
  usePolling(
    () => {
      if (!document.hidden) {
        loadApplications(true);
      }
    },
    8000,
    [loadApplications]
  );

  const readyCount = useMemo(
    () =>
      (applications || []).filter((a) => a.status === "READY_FOR_COLLECTION").length,
    [applications]
  );

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccessInfo(null);

    const finalPurpose =
      purposePreset === "Other" ? customPurpose.trim() : purposePreset;

    if (!finalPurpose) {
      setError("Please specify the purpose for requesting this certificate.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post("/student/certificates", {
        certificateType,
        purpose: finalPurpose,
        academicYear: academicYear.trim(),
        semester: semester.trim(),
        additionalRemarks: additionalRemarks.trim(),
      });
      const created = res.data;
      setApplications((prev) => [created, ...(prev || [])]);
      setSuccessInfo(created);
      setAdditionalRemarks("");
      if (purposePreset === "Other") setCustomPurpose("");
      setActiveTab("track");
    } catch (err) {
      setError(
        apiErrorMessage(err, "Failed to submit certificate application. Please try again.")
      );
    } finally {
      setSubmitting(false);
    }
  }

  const collegeLabel =
    user?.college?.name ||
    user?.collegeName ||
    (user?.college?.code ? `College Code ${user.college.code}` : "Registered Polytechnic College");
  const branchLabel =
    user?.branch?.name ||
    user?.branchName ||
    user?.branch?.code ||
    user?.branchCode ||
    "Registered Department";

  return (
    <div
      style={{ fontFamily: "'Open Sans', 'Mulish', Arial, sans-serif" }}
      className="w-full min-h-[calc(100vh-250px)] bg-[#f8fafc] text-gray-800 pb-12"
    >
      {/* 1. Edge-to-Edge Government Breadcrumb Bar */}
      <div className="w-full bg-[#e9ecef] border-b border-[#dee2e6] min-h-[36px] flex items-center py-1.5">
        <div className="max-w-7xl w-full mx-auto px-3 sm:px-4 md:px-6 flex flex-wrap items-center gap-1.5 text-[12.5px] sm:text-[13.5px]">
          <Link to="/" className="text-[#212529] font-medium hover:underline">
            Home
          </Link>
          <span className="text-gray-500 select-none">/</span>
          <Link
            to="/student/dashboard"
            className="text-[#212529] font-medium hover:underline"
          >
            Student Services
          </Link>
          <span className="text-gray-500 select-none">/</span>
          <span className="text-[#444444] font-semibold">
            Bonafide &amp; Certificate Application
          </span>
        </div>
      </div>

      {/* 2. Main Responsive Page Container */}
      <div className="max-w-6xl w-full mx-auto px-3 sm:px-4 md:px-6 pt-4 sm:pt-5 space-y-4">
        {/* Heading + Ready Notice Counter */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-1.5 h-6 bg-[#2e7d32] rounded-xs shrink-0" />
            <div>
              <h1 className="text-lg sm:text-2xl font-bold text-[#1a365d] tracking-tight m-0">
                Bonafide &amp; Certificate Online Application
              </h1>
              <p className="text-xs text-gray-600 mt-0.5">
                Submit official certificate requests directly to your College Department HOD with email alerts &amp; live stage tracking.
              </p>
            </div>
          </div>

          {readyCount > 0 && (
            <button
              type="button"
              onClick={() => setActiveTab("track")}
              className="self-start sm:self-auto bg-[#e8f5e9] border border-[#2e7d32] text-[#1b5e20] text-xs font-bold px-3 py-1.5 cursor-pointer"
            >
              {readyCount} Certificate Ready for Collection &rarr;
            </button>
          )}
        </div>

        {/* Plain Government Toolbar Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-white p-3 border border-gray-300 shadow-2xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab("apply")}
              className={`px-3.5 py-1.5 text-xs border transition-colors cursor-pointer ${
                activeTab === "apply"
                  ? "bg-[#2196f3] text-white border-[#2196f3] font-bold"
                  : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50 font-medium"
              }`}
            >
              New Certificate Application
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("track")}
              className={`px-3.5 py-1.5 text-xs border transition-colors cursor-pointer ${
                activeTab === "track"
                  ? "bg-[#2196f3] text-white border-[#2196f3] font-bold"
                  : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50 font-medium"
              }`}
            >
              Track Application Status ({applications ? applications.length : 0})
            </button>
          </div>

          <button
            type="button"
            onClick={() => loadApplications(false)}
            className="px-3 py-1.5 text-xs bg-white border border-gray-300 text-[#1a365d] hover:bg-gray-50 font-semibold cursor-pointer"
          >
            Refresh Status
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-600 px-4 py-3 text-xs text-red-900">
            <strong>Notice:</strong> {error}
          </div>
        )}

        {successInfo && (
          <div className="bg-[#edf7ed] border-l-4 border-[#2e7d32] px-4 py-3 text-xs text-[#1e4620]">
            <div className="font-bold text-[13px]">
              Application Submitted Successfully &mdash; Ref No: {successInfo.applicationNumber}
            </div>
            <p className="mt-1">
              Your application has been routed to your <strong>{successInfo.branchName}</strong> Department HOD
              {successInfo.assignedHodName ? ` (${successInfo.assignedHodName})` : ""}.
              {successInfo.hodEmailNotified
                ? " An email notification has been dispatched to your Department HOD."
                : " It is now visible in your Department HOD's Certificate Queue."}
            </p>
          </div>
        )}

        {/* TAB 1: NEW APPLICATION FORM */}
        {activeTab === "apply" && (
          <div className="bg-white border border-gray-300 shadow-xs overflow-hidden">
            <div className="bg-[#1a365d] text-white px-4 py-2.5 flex items-center justify-between">
              <span className="text-[13px] sm:text-[14px] font-bold">
                Application Form &mdash; Bonafide / Institutional Certificate
              </span>
              <span className="text-[11px] text-blue-100">
                Student Login Verified
              </span>
            </div>

            <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-5">
              {/* Applicant Particulars Table (Auto-loaded from Student Login) */}
              <div>
                <div className="text-xs font-bold uppercase tracking-wide text-[#1a365d] border-b border-gray-200 pb-1.5 mb-3">
                  1. Student Particulars (As per SBTET Record)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 bg-[#f8fafc] border border-gray-300 p-3.5 text-xs">
                  <div>
                    <span className="text-gray-500 block text-[11px]">Student Full Name</span>
                    <span className="font-bold text-gray-900">
                      {user?.fullName || "—"}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[11px]">PIN / Hall Ticket Number</span>
                    <span className="font-bold text-[#1a365d]">
                      {user?.pin || user?.username || "—"}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[11px]">Registered Email</span>
                    <span className="font-semibold text-gray-800 break-all">
                      {user?.email || "—"}
                    </span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-gray-500 block text-[11px]">College Name</span>
                    <span className="font-bold text-gray-900">{collegeLabel}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[11px]">Department / Branch</span>
                    <span className="font-bold text-gray-900">{branchLabel}</span>
                  </div>
                </div>
              </div>

              {/* Application Details */}
              <div>
                <div className="text-xs font-bold uppercase tracking-wide text-[#1a365d] border-b border-gray-200 pb-1.5 mb-3">
                  2. Certificate &amp; Purpose Details
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Certificate Type <span className="text-red-600">*</span>
                    </label>
                    <select
                      value={certificateType}
                      onChange={(e) => setCertificateType(e.target.value)}
                      required
                      className="w-full border border-gray-300 bg-white px-3 py-2 text-xs text-gray-900 focus:outline-none focus:border-[#2196f3]"
                    >
                      {CERTIFICATE_TYPES.map((t) => (
                        <option key={t.code} value={t.code}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Academic Year <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={academicYear}
                      onChange={(e) => setAcademicYear(e.target.value)}
                      placeholder="e.g. 2025-2026"
                      required
                      className="w-full border border-gray-300 bg-white px-3 py-2 text-xs text-gray-900 focus:outline-none focus:border-[#2196f3]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Current Semester / Year
                    </label>
                    <input
                      type="text"
                      value={semester}
                      onChange={(e) => setSemester(e.target.value)}
                      placeholder="e.g. 4SEM / II Year"
                      className="w-full border border-gray-300 bg-white px-3 py-2 text-xs text-gray-900 focus:outline-none focus:border-[#2196f3]"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Purpose of Certificate <span className="text-red-600">*</span>
                  </label>
                  <select
                    value={purposePreset}
                    onChange={(e) => setPurposePreset(e.target.value)}
                    className="w-full border border-gray-300 bg-white px-3 py-2 text-xs text-gray-900 focus:outline-none focus:border-[#2196f3]"
                  >
                    {PURPOSE_PRESETS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>

                  {purposePreset === "Other" && (
                    <input
                      type="text"
                      value={customPurpose}
                      onChange={(e) => setCustomPurpose(e.target.value)}
                      placeholder="Enter exact purpose (e.g. Passport office submission / Hostel admission)..."
                      required
                      className="mt-2 w-full border border-gray-300 bg-white px-3 py-2 text-xs text-gray-900 focus:outline-none focus:border-[#2196f3]"
                    />
                  )}
                </div>

                <div className="mt-4">
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Additional Remarks / Details for HOD (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={additionalRemarks}
                    onChange={(e) => setAdditionalRemarks(e.target.value)}
                    placeholder="Optional note such as urgency, guardian name spelling preference, or supporting reference..."
                    className="w-full border border-gray-300 bg-white px-3 py-2 text-xs text-gray-900 focus:outline-none focus:border-[#2196f3]"
                  />
                </div>
              </div>

              {/* Official Submit Bar */}
              <div className="pt-2 border-t border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <p className="text-[11.5px] text-gray-600">
                  Upon submission, an official email alert will be sent to your <strong>{branchLabel}</strong> Department HOD. You will receive an email once your certificate is ready.
                </p>

                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-[#1a365d] hover:bg-[#13294b] disabled:opacity-60 text-white text-xs font-bold px-5 py-2.5 cursor-pointer transition-colors shrink-0"
                >
                  {submitting ? "Submitting to HOD..." : "Submit Application to HOD"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 2: TRACK APPLICATION STATUS (GOVERNMENT STEPPER UI) */}
        {activeTab === "track" && (
          <div className="space-y-4">
            {applications === null ? (
              <GovLoader label="Loading your certificate applications…" />
            ) : applications.length === 0 ? (
              <div className="bg-white border border-gray-300 p-8 text-center space-y-3">
                <p className="text-sm font-semibold text-gray-700">
                  You have not submitted any bonafide or certificate applications yet.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab("apply")}
                  className="bg-[#2196f3] hover:bg-[#1976d2] text-white text-xs font-bold px-4 py-2 cursor-pointer"
                >
                  Apply for Bonafide / Certificate
                </button>
              </div>
            ) : (
              applications.map((app) => {
                const certTitle =
                  CERTIFICATE_TYPES.find((t) => t.code === app.certificateType)?.label ||
                  app.certificateType;
                const isReady = app.status === "READY_FOR_COLLECTION";
                const isCollected = app.status === "COLLECTED";
                const isRejected = app.status === "REJECTED";

                return (
                  <div
                    key={app.id}
                    className="bg-white border border-gray-300 shadow-xs overflow-hidden"
                  >
                    {/* Header Strip */}
                    <div className="bg-[#1a365d] text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs sm:text-[13px]">
                        <span className="font-bold">{certTitle}</span>
                        <span className="text-blue-200">|</span>
                        <span className="font-mono text-blue-100 text-xs">
                          Ref: {app.applicationNumber}
                        </span>
                      </div>

                      <span
                        className={`px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                          isReady
                            ? "bg-[#2e7d32] text-white"
                            : isCollected
                              ? "bg-[#0288d1] text-white"
                              : isRejected
                                ? "bg-[#c62828] text-white"
                                : "bg-[#f59e0b] text-[#1a202c]"
                        }`}
                      >
                        {app.status.replace(/_/g, " ")}
                      </span>
                    </div>

                    {/* Metadata Grid */}
                    <div className="px-4 py-3 bg-[#f8fafc] border-b border-gray-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                      <div>
                        <span className="text-gray-500 block text-[11px]">College</span>
                        <span className="font-semibold text-gray-900">
                          {app.collegeName} ({app.collegeCode})
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500 block text-[11px]">Department / HOD</span>
                        <span className="font-semibold text-gray-900">
                          {app.branchName}
                          {app.assignedHodName ? ` (${app.assignedHodName})` : ""}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500 block text-[11px]">Purpose</span>
                        <span className="font-semibold text-gray-900">{app.purpose}</span>
                      </div>
                      <div>
                        <span className="text-gray-500 block text-[11px]">Semester / Year</span>
                        <span className="font-semibold text-gray-900">
                          {app.semester || "—"} &bull; {app.academicYear || "—"}
                        </span>
                      </div>
                    </div>

                    {/* Visual Horizontal Status Tracker (Matches Govt NVSP Stepper) */}
                    <div className="px-4 py-4 bg-white">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                        Application Tracking Status
                      </div>
                      <CertificateStatusStepper application={app} />
                    </div>

                    {/* READY FOR COLLECTION OFFICIAL NOTICE BOX */}
                    {isReady && (
                      <div className="mx-4 mb-4 bg-[#e8f5e9] border-2 border-[#2e7d32] px-4 py-3 text-xs text-[#1b5e20]">
                        <div className="font-bold text-[13px] flex items-center gap-2">
                          <i className="fa-solid fa-circle-check text-[#2e7d32]" />
                          <span>Certificate Ready — Please Collect Your Certificate</span>
                        </div>
                        <p className="mt-1 leading-relaxed text-[12.5px]">
                          {app.collectionMessage ||
                            `Please collect your ${certTitle} from your ${app.branchName} HOD Office / Academic Section, ${app.collegeName}.`}
                        </p>
                        {app.hodRemarks && (
                          <p className="mt-1 text-xs text-[#256029]">
                            <strong>HOD Remarks:</strong> {app.hodRemarks}
                          </p>
                        )}
                      </div>
                    )}

                    {/* COLLECTED NOTICE */}
                    {isCollected && (
                      <div className="mx-4 mb-4 bg-[#e3f2fd] border border-[#0288d1] px-4 py-2.5 text-xs text-[#01579b]">
                        <strong>Completed &amp; Collected:</strong> Your {certTitle} has been marked as collected.
                        {app.hodRemarks ? ` Note: ${app.hodRemarks}` : ""}
                      </div>
                    )}

                    {/* REJECTED NOTICE */}
                    {isRejected && (
                      <div className="mx-4 mb-4 bg-[#ffebee] border border-[#c62828] px-4 py-3 text-xs text-[#b71c1c]">
                        <strong>Application Returned by HOD:</strong>{" "}
                        {app.hodRemarks ||
                          "Please meet your Department HOD during working hours for clarification."}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
