import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { apiErrorMessage } from "../../api/client";
import GovLoader from "../../components/GovLoader";

const CATEGORIES = [
  "ACADEMIC",
  "EXAM",
  "RESULT",
  "HALL_TICKET",
  "CIRCULAR",
  "ATTENDANCE",
  "SCHOLARSHIP",
  "CAREER",
  "COLLEGE",
  "SYSTEM",
];

const PRIORITIES = ["LOW", "NORMAL", "HIGH", "CRITICAL"];

export default function AdminOneAlertPage() {
  const [jobs, setJobs] = useState([]);
  const [logs, setLogs] = useState([]);
  const [outboxStats, setOutboxStats] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Broadcast form
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [category, setCategory] = useState("ACADEMIC");
  const [priority, setPriority] = useState("NORMAL");
  const [collegeCode, setCollegeCode] = useState("");
  const [branchCode, setBranchCode] = useState("");
  const [semester, setSemester] = useState("");
  const [schemeCode, setSchemeCode] = useState("");
  const [targetRole, setTargetRole] = useState("STUDENT");
  const [sourceUrl, setSourceUrl] = useState("");
  const [sendEmail, setSendEmail] = useState(false);

  const [previewCount, setPreviewCount] = useState(null);
  const [sending, setSending] = useState(false);
  const [dispatchNotice, setDispatchNotice] = useState("");

  async function loadAll() {
    setLoading(true);
    setError("");
    try {
      const [jobsRes, logsRes, statsRes, auditRes] = await Promise.all([
        api.get("/admin/automation/jobs"),
        api.get("/admin/automation/logs?limit=20"),
        api.get("/admin/onealert/outbox/stats"),
        api.get("/admin/audit-logs?limit=20"),
      ]);
      setJobs(Array.isArray(jobsRes.data) ? jobsRes.data : []);
      setLogs(Array.isArray(logsRes.data) ? logsRes.data : []);
      setOutboxStats(statsRes.data || null);
      setAuditLogs(Array.isArray(auditRes.data) ? auditRes.data : []);
    } catch (err) {
      setError(apiErrorMessage(err, "Failed to load OneAlert & Automation telemetry."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handlePreviewCount() {
    setDispatchNotice("");
    try {
      const res = await api.post("/admin/onealert/preview-count", {
        collegeCode: collegeCode.trim() || null,
        branchCode: branchCode.trim() || null,
        semester: semester.trim() || null,
        schemeCode: schemeCode.trim() || null,
        targetRole,
      });
      setPreviewCount(res.data?.matchedCount ?? 0);
    } catch (err) {
      setDispatchNotice(apiErrorMessage(err, "Could not preview recipient count."));
    }
  }

  async function handleBroadcast(e) {
    e.preventDefault();
    setSending(true);
    setDispatchNotice("");
    try {
      const res = await api.post("/admin/onealert/broadcast", {
        title,
        message,
        category,
        priority,
        verificationStatus: "PUBLISHED",
        collegeCode: collegeCode.trim() || null,
        branchCode: branchCode.trim() || null,
        semester: semester.trim() || null,
        schemeCode: schemeCode.trim() || null,
        targetRole,
        sourceUrl: sourceUrl.trim() || null,
        sendEmail,
        dedupKey: `ADMIN-${Date.now()}`,
      });
      const s = res.data;
      setDispatchNotice(
        `OneAlert dispatched: matched=${s.matchedRecipients}, inApp=${s.inAppDelivered}, emailQueued=${s.emailQueued}, prefSkipped=${s.preferenceSkipped}.`
      );
      setTitle("");
      setMessage("");
      loadAll();
    } catch (err) {
      setDispatchNotice(apiErrorMessage(err, "Failed to dispatch OneAlert broadcast."));
    } finally {
      setSending(false);
    }
  }

  if (loading) {
    return <GovLoader label="Loading POLYCONNECT OneAlert & Automation Control Center…" />;
  }

  return (
    <div className="space-y-6 pb-10">
      <div className="gov-card p-5 bg-[#1C75BC] text-white flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">POLYCONNECT OneAlert &amp; Automation Center</h1>
          <p className="text-xs text-sky-100 mt-0.5">
            Targeted notifications, delivery outbox telemetry, automation jobs, and audit logs.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={loadAll}
            className="bg-white/15 hover:bg-white/25 border border-white/30 text-white text-xs font-semibold px-3 py-1.5"
          >
            Refresh Telemetry
          </button>
          <Link
            to="/admin/dashboard"
            className="bg-white text-[#1C75BC] text-xs font-bold px-3 py-1.5"
          >
            Back to Admin Portal
          </Link>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 text-xs px-4 py-3">
          {error}
        </div>
      )}

      {/* OneAlert Outbox Summary */}
      {outboxStats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            ["Delivered (Sent)", outboxStats.sent, "text-emerald-700"],
            ["Pending Queue", outboxStats.pending, "text-amber-700"],
            ["Failed Deliveries", outboxStats.failed, "text-red-700"],
            ["Preference Skipped", outboxStats.skipped, "text-slate-700"],
          ].map(([label, val, cls]) => (
            <div key={label} className="gov-card p-4">
              <div className="text-[11px] uppercase font-bold text-gov-slate">{label}</div>
              <div className={`text-2xl font-black mt-1 ${cls}`}>{val ?? 0}</div>
            </div>
          ))}
        </div>
      )}

      {/* Targeted Broadcast Form */}
      <form onSubmit={handleBroadcast} className="gov-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gov-border pb-2">
          <h2 className="text-sm font-bold text-gov-navy uppercase">Dispatch Targeted OneAlert</h2>
          {previewCount !== null && (
            <span className="text-xs font-bold text-[#1C75BC]">
              Matched Recipients: {previewCount}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <input
            type="text"
            required
            placeholder="Alert Title (e.g. C24 4SEM Internal Exam Notification)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="border border-slate-300 px-3 py-2"
          />
          <input
            type="url"
            placeholder="Official Source URL (optional)"
            value={sourceUrl}
            onChange={(e) => setSourceUrl(e.target.value)}
            className="border border-slate-300 px-3 py-2"
          />
        </div>

        <textarea
          required
          rows={3}
          placeholder="Official alert details..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full border border-slate-300 px-3 py-2 text-xs"
        />

        <div className="grid grid-cols-2 md:grid-cols-6 gap-2 text-xs">
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="border border-slate-300 px-2 py-1.5">
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={priority} onChange={(e) => setPriority(e.target.value)} className="border border-slate-300 px-2 py-1.5">
            {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
          <input
            type="text"
            placeholder="College Code (e.g. 047)"
            value={collegeCode}
            onChange={(e) => setCollegeCode(e.target.value)}
            className="border border-slate-300 px-2 py-1.5"
          />
          <input
            type="text"
            placeholder="Branch (e.g. CS)"
            value={branchCode}
            onChange={(e) => setBranchCode(e.target.value)}
            className="border border-slate-300 px-2 py-1.5"
          />
          <input
            type="text"
            placeholder="Semester (e.g. 4SEM)"
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
            className="border border-slate-300 px-2 py-1.5"
          />
          <input
            type="text"
            placeholder="Scheme (e.g. C24)"
            value={schemeCode}
            onChange={(e) => setSchemeCode(e.target.value)}
            className="border border-slate-300 px-2 py-1.5"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
          <div className="flex items-center gap-4">
            <select value={targetRole} onChange={(e) => setTargetRole(e.target.value)} className="border border-slate-300 px-2 py-1.5">
              <option value="STUDENT">Target: Approved Students</option>
              <option value="HOD">Target: Approved HODs</option>
              <option value="ALL">Target: All Approved Users</option>
            </select>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={sendEmail} onChange={(e) => setSendEmail(e.target.checked)} />
              <span>Also queue Email (if user opted in)</span>
            </label>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={handlePreviewCount} className="gov-btn-secondary px-3 py-1.5">
              Preview Target Count
            </button>
            <button type="submit" disabled={sending} className="bg-[#1C75BC] text-white font-bold px-4 py-1.5 disabled:opacity-50">
              {sending ? "Sending…" : "Send OneAlert"}
            </button>
          </div>
        </div>

        {dispatchNotice && (
          <div className="p-2.5 bg-sky-50 border border-sky-200 text-xs text-sky-900 font-semibold">
            {dispatchNotice}
          </div>
        )}
      </form>

      {/* Automation Jobs */}
      <div className="gov-card p-5">
        <h2 className="text-sm font-bold text-gov-navy uppercase mb-3">Registered Automation Jobs</h2>
        <div className="overflow-x-auto border border-slate-200">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-700 uppercase">
                <th className="px-3 py-2">Job Code</th>
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2">Schedule</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Last Run</th>
                <th className="px-3 py-2">Processed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {jobs.map((j) => (
                <tr key={j.id}>
                  <td className="px-3 py-2 font-mono font-semibold">{j.jobCode}</td>
                  <td className="px-3 py-2">{j.jobName}</td>
                  <td className="px-3 py-2 font-mono">{j.cronExpression || "-"}</td>
                  <td className="px-3 py-2 font-bold">{j.status}</td>
                  <td className="px-3 py-2">{j.lastRunAt ? new Date(j.lastRunAt).toLocaleString() : "Never"}</td>
                  <td className="px-3 py-2">{j.itemsProcessed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audit Logs & Execution Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="gov-card p-4">
          <h3 className="text-xs font-bold text-gov-navy uppercase mb-2">Recent Automation Runs</h3>
          <div className="divide-y divide-slate-100 text-xs max-h-64 overflow-y-auto">
            {logs.length === 0 ? (
              <p className="text-gov-slate py-4">No execution logs recorded yet.</p>
            ) : (
              logs.map((l) => (
                <div key={l.id} className="py-2">
                  <div className="font-semibold">{l.jobCode} — {l.status}</div>
                  <div className="text-[11px] text-gov-slate">{l.summary || l.errorMessage || "Completed"}</div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="gov-card p-4">
          <h3 className="text-xs font-bold text-gov-navy uppercase mb-2">Immutable Audit Trail</h3>
          <div className="divide-y divide-slate-100 text-xs max-h-64 overflow-y-auto">
            {auditLogs.length === 0 ? (
              <p className="text-gov-slate py-4">No audit events recorded yet.</p>
            ) : (
              auditLogs.map((a) => (
                <div key={a.id} className="py-2">
                  <div className="font-semibold">{a.action} ({a.module}) by {a.actorUsername}</div>
                  <div className="text-[11px] text-gov-slate">{a.details}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
