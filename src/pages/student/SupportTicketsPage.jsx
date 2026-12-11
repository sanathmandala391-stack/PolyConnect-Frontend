import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import api, { apiErrorMessage } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import GovLoader from "../../components/GovLoader";

const CATEGORIES = [
  { value: "ATTENDANCE", label: "Attendance / Biometric Discrepancy" },
  { value: "RESULT", label: "Marks / Result Discrepancy" },
  { value: "HALL_TICKET", label: "Hall Ticket Issue" },
  { value: "TIMETABLE", label: "Examination Timetable Conflict" },
  { value: "COLLEGE_ISSUE", label: "College / Department Academic Issue" },
  { value: "TECHNICAL", label: "Portal / Technical Issue" },
  { value: "OTHER", label: "Other Student Grievance" },
];

const CATEGORY_LABEL_MAP = CATEGORIES.reduce((acc, item) => {
  acc[item.value] = item.label;
  return acc;
}, {});

function statusBadge(status) {
  switch (status) {
    case "RESOLVED":
      return "bg-[#e8f5e9] text-[#1b5e20] border-[#a5d6a7]";
    case "REJECTED":
      return "bg-[#ffebee] text-[#b71c1c] border-[#ef9a9a]";
    case "ACTION_REQUIRED":
      return "bg-[#fff8e1] text-[#8d6e00] border-[#ffe082]";
    case "UNDER_REVIEW":
      return "bg-[#e3f2fd] text-[#003366] border-[#90caf9]";
    default:
      return "bg-[#f5f5f5] text-[#333333] border-gray-300";
  }
}

function formatCategoryLabel(category) {
  return CATEGORY_LABEL_MAP[category] || String(category || "OTHER").replace(/_/g, " ");
}

function formatDate(isoValue) {
  if (!isoValue) return "—";
  return new Date(isoValue).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export default function SupportTicketsPage() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [form, setForm] = useState({
    category: "ATTENDANCE",
    subject: "",
    description: "",
  });

  const loadTickets = useCallback(async () => {
    try {
      const res = await api.get("/student/complaints");
      setTickets(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(apiErrorMessage(err, "Could not load grievance register."));
      setTickets([]);
    }
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    document.title = "Student Grievance Redressal | TG SBTET PolyConnect";
    loadTickets();
  }, [loadTickets]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.subject.trim() || !form.description.trim()) return;
    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      const res = await api.post("/student/complaints", form);
      const created = res.data;
      setNotice(
        `Grievance Reference No. ${created.ticketNumber} has been registered.` +
          (created.hodEmailNotified
            ? " Official intimation has been sent to the Head of Department (HOD)."
            : " Routed to the Head of Department (HOD) queue.")
      );
      setForm({ category: "ATTENDANCE", subject: "", description: "" });
      setShowHistory(false);
      await loadTickets();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(apiErrorMessage(err, "Failed to submit grievance application."));
    } finally {
      setSubmitting(false);
    }
  }

  if (!tickets) {
    return <GovLoader label="Loading Student Grievance Register…" />;
  }

  const pinDisplay = user?.pin || user?.username || "—";
  const nameDisplay = user?.fullName || "—";
  const branchDisplay = user?.branchCode || user?.branch?.code || "—";
  const collegeDisplay = user?.collegeName || user?.college?.name || "—";

  const openCount = tickets.filter((t) => !["RESOLVED", "REJECTED"].includes(t.status)).length;
  const resolvedCount = tickets.filter((t) => t.status === "RESOLVED").length;
  const filteredTickets = tickets.filter((t) => {
    if (statusFilter === "OPEN") return !["RESOLVED", "REJECTED"].includes(t.status);
    if (statusFilter === "RESOLVED") return t.status === "RESOLVED";
    if (statusFilter === "REJECTED") return t.status === "REJECTED";
    return true;
  });

  function closeHistoryAndResetView() {
    setShowHistory(false);
    setStatusFilter("ALL");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div
      className="w-full bg-white min-h-[75vh] text-[#222222] pb-12"
      style={{ fontFamily: "'Mulish', Arial, sans-serif" }}
    >
      {/* Official TG SBTET Breadcrumb Strip */}
      <div className="w-full bg-[#e9ecef] py-2.5 px-4 sm:px-6 md:px-10 border-b border-gray-300">
        <div className="max-w-[1280px] mx-auto flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#333333]">
          <div>
            <Link to="/" className="font-bold text-[#003366] hover:underline">
              Home
            </Link>
            <span className="mx-1.5 text-gray-500">/</span>
            <Link to="/student/dashboard" className="text-[#003366] hover:underline">
              Student Portal
            </Link>
            <span className="mx-1.5 text-gray-500">/</span>
            <span className="text-gray-600">Student Grievance Redressal</span>
          </div>
          <Link to="/student/dashboard" className="text-[#1C75BC] font-bold hover:underline">
            &larr; Back to Dashboard
          </Link>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 md:px-10 pt-5 space-y-5">
        {/* Official Title */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-300 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-block w-[3px] h-6 bg-[#28a745]" aria-hidden="true" />
            <div>
              <h1 className="text-[19px] sm:text-[21px] font-bold text-[#003366] tracking-tight uppercase">
                Student Grievance Redressal Portal
              </h1>
              <p className="text-[12px] text-gray-600">
                State Board of Technical Education &amp; Training, Telangana
              </p>
            </div>
          </div>
          <div className="text-[11px] font-bold text-[#003366]">
            {new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
          </div>
        </div>

        {/* Candidate Particulars Bar */}
        <div className="border border-gray-300 bg-white">
          <div className="bg-[#1C75BC] text-white px-3.5 py-2 text-xs font-bold uppercase tracking-wide">
            Candidate Particulars
          </div>
          <div className="hidden md:block">
            <table className="w-full border-collapse text-xs">
              <tbody>
                <tr>
                  <th className="bg-[#f5f5f5] text-[#333333] font-bold px-3 py-2 text-left border-r border-gray-300 uppercase whitespace-nowrap">
                    PIN
                  </th>
                  <td className="px-3 py-2 font-bold text-[#003366] border-r border-gray-300 uppercase whitespace-nowrap">
                    {pinDisplay}
                  </td>
                  <th className="bg-[#f5f5f5] text-[#333333] font-bold px-3 py-2 text-left border-r border-gray-300 uppercase whitespace-nowrap">
                    NAME
                  </th>
                  <td className="px-3 py-2 font-semibold border-r border-gray-300 uppercase">
                    {nameDisplay}
                  </td>
                  <th className="bg-[#f5f5f5] text-[#333333] font-bold px-3 py-2 text-left border-r border-gray-300 uppercase whitespace-nowrap">
                    BRANCH
                  </th>
                  <td className="px-3 py-2 font-semibold border-r border-gray-300 uppercase whitespace-nowrap">
                    {branchDisplay}
                  </td>
                  <th className="bg-[#f5f5f5] text-[#333333] font-bold px-3 py-2 text-left border-r border-gray-300 uppercase whitespace-nowrap">
                    COLLEGE
                  </th>
                  <td className="px-3 py-2 font-semibold uppercase">
                    {collegeDisplay}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="md:hidden text-[11px] divide-y divide-gray-300">
            <div className="grid grid-cols-12 divide-x divide-gray-300">
              <div className="col-span-5 flex items-center">
                <span className="bg-[#f5f5f5] font-bold px-2 py-2 border-r border-gray-300 uppercase shrink-0">PIN</span>
                <span className="px-2 py-2 font-bold text-[#003366] uppercase break-all">{pinDisplay}</span>
              </div>
              <div className="col-span-7 flex items-center">
                <span className="bg-[#f5f5f5] font-bold px-2 py-2 border-r border-gray-300 uppercase shrink-0">NAME</span>
                <span className="px-2 py-2 font-semibold uppercase break-words">{nameDisplay}</span>
              </div>
            </div>
            <div className="grid grid-cols-12 divide-x divide-gray-300">
              <div className="col-span-4 flex items-center">
                <span className="bg-[#f5f5f5] font-bold px-2 py-2 border-r border-gray-300 uppercase shrink-0">BRANCH</span>
                <span className="px-2 py-2 font-semibold uppercase">{branchDisplay}</span>
              </div>
              <div className="col-span-8 flex items-center">
                <span className="bg-[#f5f5f5] font-bold px-2 py-2 border-r border-gray-300 uppercase shrink-0">COLLEGE</span>
                <span className="px-2 py-2 font-semibold uppercase break-words">{collegeDisplay}</span>
              </div>
            </div>
          </div>
        </div>

        {notice && (
          <div className="bg-[#e8f5e9] border border-[#a5d6a7] border-l-4 border-l-[#2e7d32] text-[#1b5e20] text-xs px-4 py-2.5 font-semibold">
            {notice}
          </div>
        )}
        {error && (
          <div className="bg-[#ffebee] border border-[#ef9a9a] border-l-4 border-l-[#c62828] text-[#b71c1c] text-xs px-4 py-2.5 font-semibold">
            {error}
          </div>
        )}

        {/* Grievance Application Form */}
        <form onSubmit={handleSubmit} className="border border-gray-300 bg-white">
          <div className="bg-[#1C75BC] text-white px-3.5 py-2 text-xs font-bold uppercase tracking-wide">
            Submit Grievance / Application to Head of Department (HOD)
          </div>
          <div className="divide-y divide-gray-300 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-12">
              <label
                htmlFor="grievance-category"
                className="md:col-span-3 bg-[#f5f5f5] text-[#333333] font-bold px-3.5 py-2.5 md:border-r border-b md:border-b-0 border-gray-300 flex items-center uppercase"
              >
                Grievance Category *
              </label>
              <div className="md:col-span-9 p-2.5">
                <select
                  id="grievance-category"
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  className="w-full md:max-w-md h-[34px] px-2.5 py-1 text-xs text-[#222222] bg-white border border-[#ced4da] focus:outline-none focus:border-[#1C75BC]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12">
              <label
                htmlFor="grievance-subject"
                className="md:col-span-3 bg-[#f5f5f5] text-[#333333] font-bold px-3.5 py-2.5 md:border-r border-b md:border-b-0 border-gray-300 flex items-center uppercase"
              >
                Subject / Issue Summary *
              </label>
              <div className="md:col-span-9 p-2.5">
                <input
                  id="grievance-subject"
                  type="text"
                  required
                  maxLength={200}
                  placeholder="Enter brief subject of the discrepancy or grievance"
                  value={form.subject}
                  onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                  className="w-full h-[34px] px-2.5 py-1 text-xs text-[#222222] bg-white border border-[#ced4da] focus:outline-none focus:border-[#1C75BC]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12">
              <label
                htmlFor="grievance-description"
                className="md:col-span-3 bg-[#f5f5f5] text-[#333333] font-bold px-3.5 py-2.5 md:border-r border-b md:border-b-0 border-gray-300 flex items-start uppercase"
              >
                Particulars / Description *
              </label>
              <div className="md:col-span-9 p-2.5">
                <textarea
                  id="grievance-description"
                  rows={4}
                  required
                  placeholder="Mention semester, subject code, attendance dates, or relevant reference details"
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  className="w-full px-2.5 py-2 text-xs text-[#222222] bg-white border border-[#ced4da] focus:outline-none focus:border-[#1C75BC]"
                />
              </div>
            </div>

            <div className="bg-[#f9fafb] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] text-gray-600">
                Note: Submitted grievances are assigned a Reference Number and forwarded to your Department HOD.
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setForm({ category: "ATTENDANCE", subject: "", description: "" })}
                  disabled={submitting}
                  className="bg-white hover:bg-gray-100 text-[#333333] border border-gray-400 font-bold text-xs px-4 py-2 uppercase cursor-pointer"
                >
                  Reset
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-[#1C75BC] hover:bg-[#155a92] text-white font-bold text-xs px-5 py-2 uppercase cursor-pointer disabled:opacity-60"
                >
                  {submitting ? "Submitting…" : "Submit Grievance"}
                </button>
              </div>
            </div>
          </div>
        </form>

        {/* Compact Complaint Status & History Trigger Bar (Keeps Page Clean When Complaints Grow) */}
        <div className="border border-gray-300 bg-white">
          <div className="bg-[#1C75BC] text-white px-3.5 py-2 text-xs font-bold uppercase tracking-wide flex flex-wrap items-center justify-between gap-2">
            <span>Grievance Status &amp; History ({tickets.length})</span>
            <span className="text-[11px] font-semibold">Official Tracking Record</span>
          </div>

          <div className="px-3.5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#f9fafb]">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="text-[#333333]">
                Total Filed: <strong className="text-[#003366]">{tickets.length}</strong>
              </span>
              <span className="text-gray-300">|</span>
              <span className="text-[#333333]">
                Open / Pending: <strong className="text-[#b45309]">{openCount}</strong>
              </span>
              <span className="text-gray-300">|</span>
              <span className="text-[#333333]">
                Resolved: <strong className="text-[#1b5e20]">{resolvedCount}</strong>
              </span>
            </div>

            <button
              type="button"
              onClick={() => (showHistory ? closeHistoryAndResetView() : setShowHistory(true))}
              className={`px-4 py-2 text-xs font-bold uppercase cursor-pointer transition-colors ${
                showHistory
                  ? "bg-white text-[#003366] border border-[#003366] hover:bg-gray-100"
                  : "bg-[#003366] hover:bg-[#1C75BC] text-white"
              }`}
            >
              {showHistory
                ? "Hide History & Return to Normal View"
                : `View Complaint Status & History (${tickets.length})`}
            </button>
          </div>

          {showHistory && (
            <div className="border-t border-gray-300 bg-white">
              {/* Filter & Quick Return Strip */}
              <div className="px-3.5 py-2.5 bg-[#f5f5f5] border-b border-gray-300 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { key: "ALL", label: `All (${tickets.length})` },
                    { key: "OPEN", label: `Pending / Open (${openCount})` },
                    { key: "RESOLVED", label: `Resolved (${resolvedCount})` },
                    {
                      key: "REJECTED",
                      label: `Rejected (${tickets.filter((t) => t.status === "REJECTED").length})`,
                    },
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setStatusFilter(tab.key)}
                      className={`px-2.5 py-1 text-[11px] font-bold border uppercase cursor-pointer ${
                        statusFilter === tab.key
                          ? "bg-[#1C75BC] text-white border-[#1C75BC]"
                          : "bg-white text-[#333333] border-gray-300 hover:bg-gray-100"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={closeHistoryAndResetView}
                  className="text-[11px] font-bold text-[#003366] hover:underline uppercase cursor-pointer"
                >
                  &uarr; Close &amp; Return
                </button>
              </div>

              {filteredTickets.length === 0 ? (
                <div className="px-4 py-8 text-center text-xs text-gray-600">
                  No grievance records found for this filter.
                </div>
              ) : (
                <>
                  {/* Desktop Official Register Table */}
                  <div className="hidden md:block">
                    <table className="w-full border-collapse text-xs">
                      <thead>
                        <tr className="bg-[#f5f5f5] text-[#333333] border-b border-gray-300">
                          <th className="px-3 py-2 text-left border-r border-gray-300 font-bold uppercase w-12">S.No</th>
                          <th className="px-3 py-2 text-left border-r border-gray-300 font-bold uppercase whitespace-nowrap">Reference No</th>
                          <th className="px-3 py-2 text-left border-r border-gray-300 font-bold uppercase">Category</th>
                          <th className="px-3 py-2 text-left border-r border-gray-300 font-bold uppercase">Subject &amp; Particulars</th>
                          <th className="px-3 py-2 text-left border-r border-gray-300 font-bold uppercase whitespace-nowrap">Filed Date</th>
                          <th className="px-3 py-2 text-center border-r border-gray-300 font-bold uppercase">Status</th>
                          <th className="px-3 py-2 text-left font-bold uppercase">HOD Remarks</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-300">
                        {filteredTickets.map((t, index) => (
                          <tr key={t.id} className="align-top hover:bg-[#f9fbfd]">
                            <td className="px-3 py-2.5 border-r border-gray-300 font-semibold text-[#333333]">
                              {index + 1}
                            </td>
                            <td className="px-3 py-2.5 border-r border-gray-300 font-bold text-[#003366] whitespace-nowrap">
                              {t.ticketNumber}
                            </td>
                            <td className="px-3 py-2.5 border-r border-gray-300 text-[#333333] font-semibold">
                              {formatCategoryLabel(t.category)}
                            </td>
                            <td className="px-3 py-2.5 border-r border-gray-300">
                              <div className="font-bold text-[#003366]">{t.subject}</div>
                              <div className="text-gray-700 mt-0.5 leading-snug">{t.description}</div>
                              <div className="text-[11px] text-gray-500 mt-1">
                                {t.hodEmailNotified ? "HOD notified via email" : "Assigned to Department HOD"}
                              </div>
                            </td>
                            <td className="px-3 py-2.5 border-r border-gray-300 whitespace-nowrap text-[#333333]">
                              {formatDate(t.createdAt)}
                            </td>
                            <td className="px-3 py-2.5 border-r border-gray-300 text-center whitespace-nowrap">
                              <span className={`inline-block text-[10px] font-bold px-2 py-0.5 border uppercase ${statusBadge(t.status)}`}>
                                {String(t.status).replace(/_/g, " ")}
                              </span>
                            </td>
                            <td className="px-3 py-2.5 text-[#333333]">
                              {t.hodResponse ? (
                                <span className="text-[#1b5e20] font-semibold">{t.hodResponse}</span>
                              ) : (
                                <span className="text-gray-500">Pending HOD review</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Stacked Register (Zero Horizontal Scroll) */}
                  <div className="md:hidden divide-y divide-gray-300 text-xs">
                    {filteredTickets.map((t, index) => (
                      <div key={t.id} className="p-3 space-y-2 bg-white">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-[#003366]">
                            #{index + 1} &bull; {t.ticketNumber}
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 border uppercase ${statusBadge(t.status)}`}>
                            {String(t.status).replace(/_/g, " ")}
                          </span>
                        </div>
                        <div className="text-[11px] font-semibold text-gray-600">
                          {formatCategoryLabel(t.category)} &bull; Filed: {formatDate(t.createdAt)}
                        </div>
                        <div className="font-bold text-[#003366]">{t.subject}</div>
                        <div className="text-gray-700 leading-relaxed">{t.description}</div>
                        <div className="bg-[#f5f5f5] border border-gray-300 px-2.5 py-2 text-[11px]">
                          <span className="font-bold text-[#333333] uppercase">HOD Remarks: </span>
                          {t.hodResponse ? (
                            <span className="text-[#1b5e20] font-semibold">{t.hodResponse}</span>
                          ) : (
                            <span className="text-gray-600">Pending HOD review</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              <div className="bg-[#f9fafb] border-t border-gray-300 px-3.5 py-2.5 flex justify-end">
                <button
                  type="button"
                  onClick={closeHistoryAndResetView}
                  className="bg-white hover:bg-gray-100 text-[#003366] border border-[#003366] text-xs font-bold px-4 py-1.5 uppercase cursor-pointer"
                >
                  Done &amp; Return to Grievance Form
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
