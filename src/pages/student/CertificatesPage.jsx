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
  "Higher Education Admission",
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
    <div className="sbtet-cert-wrapper min-h-screen bg-[#f8f9fa] text-[#333333] w-full pb-12">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Muli:wght@400;600;700&family=Mulish:wght@400;600;700&family=Open+Sans:wght@400;600;700&display=swap');

        .sbtet-cert-wrapper {
          font-family: 'Muli', 'Mulish', 'Open Sans', sans-serif;
          -webkit-font-smoothing: antialiased;
        }

        .sbtet-tab-btn {
          display: inline-block;
          padding: 7px 14px;
          font-family: 'Muli', 'Mulish', sans-serif;
          font-size: 13px;
          font-weight: 700;
          line-height: 1.4;
          border-radius: 4px;
          cursor: pointer;
          transition: all 0.15s ease-in-out;
          border: 1px solid transparent;
        }

        .sbtet-tab-active {
          background-color: #35A5F1 !important;
          color: #ffffff !important;
          border-color: #35A5F1 !important;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
        }

        .sbtet-tab-inactive {
          background-color: #ffffff !important;
          color: #35A5F1 !important;
          border-color: #bce8f1 !important;
        }

        .sbtet-tab-inactive:hover {
          background-color: #f0f8ff !important;
          text-decoration: underline;
        }

        .sbtet-panel {
          border: 1px solid #bce8f1;
          border-radius: 4px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
          background-color: #ffffff;
          overflow: hidden;
        }

        .sbtet-panel-header {
          color: #ffffff;
          font-size: 14px;
          font-family: 'Open Sans', 'Mulish', sans-serif;
          font-weight: 600;
          background-color: #5ca0d3;
          padding: 8px 14px;
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }

        .sbtet-panel-body {
          padding: 16px;
          background-color: #fcfcfc;
        }

        @media (min-width: 640px) {
          .sbtet-panel-body {
            padding: 20px;
          }
        }

        .sbtet-form-label {
          font-family: 'Muli', 'Mulish', sans-serif;
          font-size: 12.5px;
          font-weight: 700;
          color: #333333;
          margin-bottom: 5px;
          display: block;
        }

        .sbtet-form-control {
          width: 100%;
          height: 36px;
          padding: 6px 10px;
          font-family: 'Muli', 'Mulish', sans-serif;
          font-size: 13px;
          color: #333333;
          background-color: #ffffff;
          border: 1px solid #cccccc;
          border-radius: 4px;
          outline: none;
          box-sizing: border-box;
          transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
        }

        .sbtet-form-textarea {
          width: 100%;
          padding: 7px 10px;
          font-family: 'Muli', 'Mulish', sans-serif;
          font-size: 13px;
          color: #333333;
          background-color: #ffffff;
          border: 1px solid #cccccc;
          border-radius: 4px;
          outline: none;
          box-sizing: border-box;
          transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
        }

        .sbtet-form-control:focus,
        .sbtet-form-textarea:focus {
          border-color: #5ca0d3;
          box-shadow: 0 0 0 2px rgba(92, 160, 211, 0.25);
        }

        .sbtet-btn-green {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          height: 36px;
          padding: 6px 20px;
          font-family: 'Muli', 'Mulish', sans-serif;
          font-size: 13.5px;
          font-weight: 600;
          color: #ffffff;
          background-color: #7cb342;
          border: none;
          border-radius: 2px;
          cursor: pointer;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
          transition: background-color 0.2s ease, box-shadow 0.2s ease;
          white-space: nowrap;
        }

        .sbtet-btn-green:hover:not(:disabled) {
          background-color: #6ea528;
          box-shadow: 0 2px 5px rgba(0, 0, 0, 0.18);
        }

        .sbtet-btn-green:disabled {
          background-color: #a3d47d;
          cursor: not-allowed;
          opacity: 0.75;
        }

        .sbtet-data-table {
          width: 100%;
          border-collapse: collapse;
          border: 1px solid #dddddd;
          background-color: #ffffff;
        }

        .sbtet-data-table th {
          background-color: #f5f7f9;
          text-align: left;
          padding: 7px 12px;
          border: 1px solid #dddddd;
          color: #333333;
          font-size: 12.5px;
          font-weight: 700;
        }

        .sbtet-data-table td {
          padding: 7px 12px;
          border: 1px solid #dddddd;
          font-size: 13px;
          color: #333333;
          background-color: #ffffff;
        }
      `}</style>

      {/* Top Gray Government Sub-Header Bar (Matches HallTicketPage & FeeReceipt) */}
      <div className="w-full bg-[#d8dadc] border-b border-[#c6c9cc] py-2 mb-4">
        <div className="max-w-[1240px] w-full mx-auto px-3 sm:px-6 flex flex-wrap items-center justify-between gap-2 text-[13px] sm:text-[13.5px] text-[#212529]">
          <div className="flex flex-wrap items-center gap-1.5 font-bold">
            <Link to="/" className="text-[#212529] hover:underline font-semibold">
              Home
            </Link>
            <span className="text-[#555555]">/</span>
            <Link to="/student/dashboard" className="text-[#212529] hover:underline font-semibold">
              Student Services
            </Link>
            <span className="text-[#555555]">/</span>
            <span className="font-bold text-[#212529]">
              Bonafide &amp; Certificate Application
            </span>
          </div>

          {readyCount > 0 && (
            <button
              type="button"
              onClick={() => setActiveTab("track")}
              className="bg-[#dff0d8] border border-[#3c763d] text-[#3c763d] text-[12px] font-bold px-2.5 py-0.5 rounded-[2px] cursor-pointer"
            >
              {readyCount} Certificate Ready for Collection
            </button>
          )}
        </div>
      </div>

      {/* Main Centered SBTET Container */}
      <div className="w-full max-w-[1240px] mx-auto px-3 sm:px-6">
        {/* Top SBTET Horizontal Tabs (Exact match to FeeReceipt) */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <button
              type="button"
              className={`sbtet-tab-btn ${activeTab === "apply" ? "sbtet-tab-active" : "sbtet-tab-inactive"}`}
              onClick={() => setActiveTab("apply")}
            >
              Apply for Bonafide / Certificate
            </button>
            <button
              type="button"
              className={`sbtet-tab-btn ${activeTab === "track" ? "sbtet-tab-active" : "sbtet-tab-inactive"}`}
              onClick={() => setActiveTab("track")}
            >
              Track Application Status ({applications ? applications.length : 0})
            </button>
          </div>

          <button
            type="button"
            onClick={() => loadApplications(false)}
            className="sbtet-tab-btn sbtet-tab-inactive"
          >
            <i className="fa-solid fa-rotate mr-1.5" />
            Refresh Status
          </button>
        </div>

        {/* Standard Bootstrap/SBTET Alert Messages */}
        {error && (
          <div className="mb-4 bg-[#f2dede] border border-[#ebccd1] text-[#a94442] px-4 py-2.5 rounded-[4px] text-[13px]">
            <strong>Alert :</strong> {error}
          </div>
        )}

        {successInfo && (
          <div className="mb-4 bg-[#dff0d8] border border-[#d6e9c6] text-[#3c763d] px-4 py-2.5 rounded-[4px] text-[13px]">
            <strong>Application Submitted (Ref No: {successInfo.applicationNumber}) :</strong>{" "}
            Routed to your <strong>{successInfo.branchName}</strong> Department HOD
            {successInfo.assignedHodName ? ` (${successInfo.assignedHodName})` : ""}.
            {successInfo.hodEmailNotified
              ? " Notification email sent to your Department HOD."
              : " Visible in your Department HOD's Certificate Requests queue."}
          </div>
        )}

        {/* TAB 1: NEW APPLICATION PANEL (Exact SBTET Panel Style) */}
        {activeTab === "apply" && (
          <div className="sbtet-panel w-full">
            <div className="sbtet-panel-header">
              <span>Bonafide &amp; Certificate Application Form</span>
              <span className="text-[12px] font-normal text-white/90">
                Pin: {user?.pin || user?.username || "—"}
              </span>
            </div>

            <div className="sbtet-panel-body space-y-5">
              {/* Student Particulars Classic SBTET Table */}
              <div>
                <div className="text-[13px] font-bold text-[#333333] mb-2">
                  Student Particulars :
                </div>
                <div className="overflow-x-auto">
                  <table className="sbtet-data-table">
                    <tbody>
                      <tr>
                        <th className="w-[18%]">Student Name :</th>
                        <td className="w-[32%] font-semibold">{user?.fullName || "—"}</td>
                        <th className="w-[18%]">PIN Number :</th>
                        <td className="w-[32%] font-bold text-[#007b99]">
                          {user?.pin || user?.username || "—"}
                        </td>
                      </tr>
                      <tr>
                        <th>College Name :</th>
                        <td>{collegeLabel}</td>
                        <th>Branch / Dept :</th>
                        <td>{branchLabel}</td>
                      </tr>
                      <tr>
                        <th>Registered Email :</th>
                        <td colSpan={3}>{user?.email || "—"}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Application Input Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="sbtet-form-label">
                      Certificate Type : <span className="text-[#d9534f]">*</span>
                    </label>
                    <select
                      value={certificateType}
                      onChange={(e) => setCertificateType(e.target.value)}
                      required
                      className="sbtet-form-control"
                    >
                      {CERTIFICATE_TYPES.map((t) => (
                        <option key={t.code} value={t.code}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="sbtet-form-label">
                      Academic Year : <span className="text-[#d9534f]">*</span>
                    </label>
                    <input
                      type="text"
                      value={academicYear}
                      onChange={(e) => setAcademicYear(e.target.value)}
                      placeholder="2025-2026"
                      required
                      className="sbtet-form-control"
                    />
                  </div>

                  <div>
                    <label className="sbtet-form-label">
                      Current Semester / Year :
                    </label>
                    <input
                      type="text"
                      value={semester}
                      onChange={(e) => setSemester(e.target.value)}
                      placeholder="e.g. 5SEM"
                      className="sbtet-form-control"
                    />
                  </div>
                </div>

                <div>
                  <label className="sbtet-form-label">
                    Purpose of Certificate : <span className="text-[#d9534f]">*</span>
                  </label>
                  <select
                    value={purposePreset}
                    onChange={(e) => setPurposePreset(e.target.value)}
                    className="sbtet-form-control"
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
                      placeholder="Enter exact purpose for certificate..."
                      required
                      className="sbtet-form-control mt-2"
                    />
                  )}
                </div>

                <div>
                  <label className="sbtet-form-label">
                    Additional Remarks for HOD (Optional) :
                  </label>
                  <textarea
                    rows={3}
                    value={additionalRemarks}
                    onChange={(e) => setAdditionalRemarks(e.target.value)}
                    placeholder="Optional note for your department HOD..."
                    className="sbtet-form-textarea"
                  />
                </div>

                <div className="pt-2 border-t border-[#dddddd] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <span className="text-[12px] text-[#555555]">
                    Note : Submitting sends your request &amp; email notification to your <strong>{branchLabel}</strong> Department HOD.
                  </span>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="sbtet-btn-green"
                  >
                    {submitting ? "Submitting..." : "Submit Application"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* TAB 2: TRACK APPLICATION STATUS (SBTET Panel + Govt Horizontal Stepper) */}
        {activeTab === "track" && (
          <div className="space-y-4">
            {applications === null ? (
              <GovLoader label="Loading your certificate applications…" />
            ) : applications.length === 0 ? (
              <div className="sbtet-panel">
                <div className="sbtet-panel-header">Application Status</div>
                <div className="sbtet-panel-body text-center py-8 space-y-3">
                  <p className="text-[13px] text-[#555555]">
                    No certificate / bonafide applications found for your PIN.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab("apply")}
                    className="sbtet-btn-green"
                  >
                    Apply Now
                  </button>
                </div>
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
                    className={`sbtet-panel w-full ${
                      isCollected ? "!border-[#b5bac0] opacity-95" : ""
                    }`}
                  >
                    <div
                      className={`sbtet-panel-header ${
                        isCollected ? "!bg-[#7a8188]" : ""
                      }`}
                    >
                      <span>
                        {certTitle} &mdash; Ref No: {app.applicationNumber}
                      </span>
                      <span
                        className={`px-2 py-0.5 text-[11px] font-bold rounded-[2px] uppercase ${
                          isReady
                            ? "bg-[#5cb85c] text-white"
                            : isCollected
                              ? "bg-[#5c636a] text-white"
                              : isRejected
                                ? "bg-[#d9534f] text-white"
                                : "bg-[#f0ad4e] text-[#212529]"
                        }`}
                      >
                        {app.status.replace(/_/g, " ")}
                      </span>
                    </div>

                    <div
                      className={`sbtet-panel-body space-y-3 ${
                        isCollected ? "!bg-[#f2f3f5]" : ""
                      }`}
                    >
                      <div className="overflow-x-auto">
                        <table className="sbtet-data-table">
                          <tbody>
                            <tr>
                              <th className="w-[18%]">College :</th>
                              <td className="w-[32%]">
                                {app.collegeName} ({app.collegeCode})
                              </td>
                              <th className="w-[18%]">Department / HOD :</th>
                              <td className="w-[32%]">
                                {app.branchName}
                                {app.assignedHodName ? ` (${app.assignedHodName})` : ""}
                              </td>
                            </tr>
                            <tr>
                              <th>Purpose :</th>
                              <td>{app.purpose}</td>
                              <th>Semester / Year :</th>
                              <td>
                                {app.semester || "—"} / {app.academicYear || "—"}
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>

                      {/* Exact Govt Portal Green/Grey/Ash Stepper */}
                      <div className="bg-white border border-[#dddddd] rounded-[2px] px-3 py-3">
                        <div className="text-[12px] font-bold text-[#333333] mb-1">
                          Application Status Tracker :
                        </div>
                        <CertificateStatusStepper application={app} />
                      </div>

                      {/* Collection Banner when HOD completes */}
                      {isReady && (
                        <div className="bg-[#dff0d8] border border-[#d6e9c6] text-[#3c763d] px-4 py-3 rounded-[4px] text-[13px]">
                          <div className="font-bold">
                            Certificate Ready — Please Collect Your Certificate :
                          </div>
                          <p className="mt-1">
                            {app.collectionMessage ||
                              `Please collect your ${certTitle} from your ${app.branchName} HOD Office / Academic Section, ${app.collegeName}.`}
                          </p>
                          {app.hodRemarks && (
                            <p className="mt-1 text-[12px]">
                              <strong>HOD Remarks :</strong> {app.hodRemarks}
                            </p>
                          )}
                        </div>
                      )}

                      {isCollected && (
                        <div className="bg-[#e6e8ea] border border-[#c8cdd2] text-[#495057] px-4 py-2.5 rounded-[4px] text-[13px]">
                          <strong>Completed &amp; Collected :</strong> This {certTitle} has been collected and closed.
                          {app.hodRemarks ? ` (${app.hodRemarks})` : ""}
                        </div>
                      )}

                      {isRejected && (
                        <div className="bg-[#f2dede] border border-[#ebccd1] text-[#a94442] px-4 py-2.5 rounded-[4px] text-[13px]">
                          <strong>Returned by HOD :</strong>{" "}
                          {app.hodRemarks ||
                            "Please contact your Department HOD during working hours."}
                        </div>
                      )}
                    </div>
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
