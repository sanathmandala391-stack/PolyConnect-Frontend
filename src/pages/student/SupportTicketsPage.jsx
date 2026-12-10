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

function statusBadge(status) {
  switch (status) {
    case "RESOLVED":
      return "bg-emerald-50 text-[#2e7d32] border-emerald-300";
    case "REJECTED":
      return "bg-rose-50 text-rose-800 border-rose-300";
    case "ACTION_REQUIRED":
      return "bg-amber-50 text-amber-900 border-amber-300";
    case "UNDER_REVIEW":
      return "bg-sky-50 text-[#0b3d63] border-sky-300";
    default:
      return "bg-slate-100 text-slate-700 border-slate-300";
  }
}

export default function SupportTicketsPage() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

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
      setError(apiErrorMessage(err, "Could not load your complaint tickets."));
      setTickets([]);
    }
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    document.title = "Student Support & Grievance Redressal | TG SBTET PolyConnect";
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
        `Ticket ${created.ticketNumber} submitted successfully.` +
          (created.hodEmailNotified
            ? " Automatic email & alert sent directly to your Department HOD."
            : " Routed to your Department HOD queue.")
      );
      setForm({ category: "ATTENDANCE", subject: "", description: "" });
      await loadTickets();
    } catch (err) {
      setError(apiErrorMessage(err, "Failed to submit complaint ticket."));
    } finally {
      setSubmitting(false);
    }
  }

  if (!tickets) {
    return <GovLoader label="Loading Student Grievance & Support Ticket Register…" />;
  }

  return (
    <div className="w-full bg-white min-h-[75vh] font-sans text-[#1f2933] pb-12">
      {/* Official TG SBTET Breadcrumb Strip */}
      <div className="w-full bg-[#e9ecef] py-2.5 px-4 sm:px-6 md:px-10 border-b border-gray-300">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#333333]">
          <div>
            <Link to="/" className="font-bold text-[#003366] hover:underline">Home</Link>
            <span className="mx-1.5 text-gray-500">/</span>
            <Link to="/student/dashboard" className="text-[#003366] hover:underline">Student Dashboard</Link>
            <span className="mx-1.5 text-gray-500">/</span>
            <span className="text-gray-600">Support &amp; Grievances</span>
          </div>
          <Link to="/student/dashboard" className="text-[#1C75BC] font-semibold hover:underline">
            &larr; Back to Dashboard
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 pt-5 space-y-5">
        <div className="border-b border-gray-200 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-block w-[3px] h-5 bg-[#28a745]" aria-hidden="true" />
            <h1 className="text-[19px] sm:text-[22px] font-bold text-[#003366] tracking-tight">
              Student Grievance &amp; Department Support Portal
            </h1>
          </div>
          <p className="text-[12px] text-gray-600 mt-1">
            PIN: <strong className="font-mono text-[#003366]">{user?.pin || "Student"}</strong> &bull; Every submitted complaint is assigned a unique reference ID and automatically emailed to the HOD of your college &amp; branch.
          </p>
        </div>

      {notice && (
        <div className="bg-emerald-50 border-l-4 border-[#2e7d32] text-emerald-950 text-xs px-4 py-3 rounded-sm font-semibold">
          {notice}
        </div>
      )}
      {error && (
        <div className="bg-rose-50 border-l-4 border-rose-700 text-rose-900 text-xs px-4 py-3 rounded-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Submit Complaint Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white border border-slate-300 rounded-sm shadow-gov overflow-hidden"
        >
          <div className="bg-[#0b3d63] text-white px-4 py-2.5 text-xs font-bold uppercase tracking-wide">
            Submit Formal Grievance / Complaint to HOD
          </div>
          <div className="p-4 space-y-3 text-xs">
            <div>
              <label className="gov-label">Grievance Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                className="gov-input text-xs"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="gov-label">Subject / Issue Summary *</label>
              <input
                type="text"
                required
                maxLength={200}
                placeholder="Brief summary of the discrepancy or issue"
                value={form.subject}
                onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                className="gov-input text-xs"
              />
            </div>
            <div>
              <label className="gov-label">Detailed Description *</label>
              <textarea
                rows={4}
                required
                placeholder="Include dates, semester, subject code, or supporting details..."
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                className="gov-input text-xs"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#0b3d63] hover:bg-[#072842] text-white font-bold text-xs py-2.5 rounded-sm cursor-pointer disabled:opacity-60"
            >
              {submitting ? "Submitting & Emailing HOD…" : "Submit Complaint & Notify HOD"}
            </button>
          </div>
        </form>

        {/* Complaint History Table */}
        <div className="lg:col-span-7 bg-white border border-slate-300 rounded-sm shadow-gov overflow-hidden">
          <div className="bg-[#092240] text-white px-4 py-2.5 text-xs font-bold uppercase tracking-wide flex justify-between">
            <span>My Submitted Support Tickets ({tickets.length})</span>
            <span className="text-[#FF9933]">Private Student Record</span>
          </div>
          <div className="p-4">
            {tickets.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">
                No complaints or support tickets submitted yet.
              </p>
            ) : (
              <div className="space-y-3">
                {tickets.map((t) => (
                  <div key={t.id} className="border border-slate-200 rounded-sm p-3.5 bg-[#f4f8fc]/50 space-y-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-[#0b3d63]">{t.ticketNumber}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-white border border-slate-300 rounded-sm">
                          {t.category}
                        </span>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-sm border ${statusBadge(t.status)}`}>
                        {String(t.status).replace(/_/g, " ")}
                      </span>
                    </div>
                    <p className="font-bold text-[#0f2a4a]">{t.subject}</p>
                    <p className="text-slate-700 leading-relaxed">{t.description}</p>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 pt-1">
                      <span>
                        {t.hodEmailNotified ? "✓ Department HOD notified via email" : "Routed to Department HOD"}
                      </span>
                      {t.createdAt && (
                        <span className="font-mono">
                          Filed: {new Date(t.createdAt).toLocaleDateString("en-IN")}
                        </span>
                      )}
                    </div>
                    {t.hodResponse && (
                      <div className="bg-white border-l-4 border-[#2e7d32] p-2.5 text-xs">
                        <strong className="text-[#2e7d32] block text-[11px] uppercase">HOD Official Response:</strong>
                        <p className="text-slate-800 mt-0.5">{t.hodResponse}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
