import { useEffect, useState, useCallback, useMemo } from "react";
import api, { apiErrorMessage } from "../../api/client";
import GovLoader from "../../components/GovLoader";
import usePolling from "../../hooks/usePolling";
import { useAuth } from "../../context/AuthContext";

const CATEGORIES = [
  "ALL",
  "EXAM",
  "RESULT",
  "HALL_TICKET",
  "CIRCULAR",
  "ATTENDANCE",
  "SCHOLARSHIP",
  "CAREER",
  "ACADEMIC",
  "COLLEGE",
  "SYSTEM",
];

function priorityStyle(priority) {
  switch ((priority || "NORMAL").toUpperCase()) {
    case "CRITICAL":
      return "bg-red-100 text-red-800 border-red-300";
    case "HIGH":
      return "bg-amber-100 text-amber-800 border-amber-300";
    case "LOW":
      return "bg-slate-100 text-slate-700 border-slate-300";
    default:
      return "bg-sky-100 text-sky-800 border-sky-200";
  }
}

export default function NotificationsPage() {
  const { user } = useAuth();
  const isStudent = user?.role === "STUDENT";

  const [items, setItems] = useState(null);
  const [error, setError] = useState("");
  const [marking, setMarking] = useState(false);
  const [activeCategory, setActiveCategory] = useState("ALL");

  // Preferences & Consent Panel state
  const [showSettings, setShowSettings] = useState(false);
  const [prefs, setPrefs] = useState(null);
  const [consent, setConsent] = useState(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMsg, setSettingsMsg] = useState("");

  const load = useCallback(async (isBackground = false) => {
    try {
      const res = await api.get("/notifications");
      setItems(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      if (!isBackground) {
        setError(apiErrorMessage(err, "Could not load student notifications."));
      }
    }
  }, []);

  useEffect(() => {
    load(false);
  }, [load]);

  usePolling(
    () => {
      if (!document.hidden) {
        load(true);
      }
    },
    4000,
    [load]
  );

  async function toggleSettingsDrawer() {
    const nextOpen = !showSettings;
    setShowSettings(nextOpen);
    setSettingsMsg("");
    if (nextOpen && !prefs) {
      try {
        const [pRes, cRes] = await Promise.all([
          api.get("/notifications/preferences"),
          isStudent ? api.get("/notifications/consent") : Promise.resolve({ data: null }),
        ]);
        setPrefs(pRes.data);
        if (cRes?.data && cRes.data.applicable !== false) {
          setConsent(cRes.data);
        }
      } catch (err) {
        setSettingsMsg(apiErrorMessage(err, "Could not load OneAlert preferences."));
      }
    }
  }

  async function savePreferences(e) {
    e.preventDefault();
    if (!prefs) return;
    setSavingSettings(true);
    setSettingsMsg("");
    try {
      const res = await api.put("/notifications/preferences", prefs);
      setPrefs(res.data);
      if (isStudent && consent) {
        const cRes = await api.put("/notifications/consent", {
          guardianName: consent.guardianName || "",
          guardianEmail: consent.guardianEmail || "",
          guardianAttendanceConsent: Boolean(consent.guardianAttendanceConsent),
          emailAlertsConsent: Boolean(consent.emailAlertsConsent),
          digestConsent: Boolean(consent.digestConsent),
        });
        setConsent(cRes.data);
      }
      setSettingsMsg("OneAlert notification preferences and consent saved.");
    } catch (err) {
      setSettingsMsg(apiErrorMessage(err, "Failed to update OneAlert preferences."));
    } finally {
      setSavingSettings(false);
    }
  }

  async function markRead(id) {
    setItems((list) => (list ? list.map((n) => (n.id === id ? { ...n, read: true } : n)) : list));
    try {
      await api.patch(`/notifications/${id}/read`);
    } catch {
      // non-fatal
    }
  }

  async function markAllRead() {
    setMarking(true);
    setItems((list) => (list ? list.map((n) => ({ ...n, read: true })) : list));
    try {
      await api.post("/notifications/mark-all-read");
    } catch (err) {
      setError(apiErrorMessage(err, "Could not mark all notifications as read."));
    } finally {
      setMarking(false);
    }
  }

  const filteredItems = useMemo(() => {
    if (!items) return [];
    if (activeCategory === "ALL") return items;
    return items.filter(
      (n) => String(n.category || "ACADEMIC").toUpperCase() === activeCategory
    );
  }, [items, activeCategory]);

  if (error) {
    return (
      <div className="space-y-4">
        <h1 className="font-display text-2xl font-bold text-gov-navy">POLYCONNECT OneAlert</h1>
        <div className="bg-red-50 border border-red-200 text-red-800 text-sm px-4 py-3 rounded-sm">
          {error}
        </div>
      </div>
    );
  }

  if (!items) {
    return <GovLoader label="Loading OneAlert notifications & official updates…" />;
  }

  const unreadCount = items.filter((n) => !n.read).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gov-border pb-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="font-display text-2xl md:text-3xl font-bold text-gov-navy">
              POLYCONNECT OneAlert Center
            </h1>
            {unreadCount > 0 && (
              <span className="bg-amber-100 text-amber-900 text-xs font-bold px-2 py-0.5 rounded-full">
                {unreadCount} Unread
              </span>
            )}
          </div>
          <p className="text-xs text-gov-slate mt-0.5">
            Targeted exam, attendance, circular, scholarship, and college notifications tailored to your profile.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="gov-btn-secondary text-xs"
            onClick={toggleSettingsDrawer}
          >
            {showSettings ? "Hide Preferences" : "Preferences & Consent"}
          </button>
          {items.length > 0 && (
            <button
              className="gov-btn-secondary text-xs"
              onClick={markAllRead}
              disabled={marking || unreadCount === 0}
            >
              {marking ? "Marking…" : "Mark All as Read"}
            </button>
          )}
        </div>
      </div>

      {showSettings && (
        <form onSubmit={savePreferences} className="gov-card p-5 space-y-4 bg-slate-50">
          <div className="flex items-center justify-between border-b border-gov-border pb-2">
            <h2 className="text-sm font-bold text-gov-navy uppercase tracking-wide">
              OneAlert Delivery Preferences &amp; Privacy Consent
            </h2>
            {settingsMsg && (
              <span className="text-xs font-semibold text-gov-blue">{settingsMsg}</span>
            )}
          </div>

          {prefs ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-2 bg-white p-3.5 border border-gov-border">
                <div className="font-bold text-gov-navy mb-2">Channels &amp; Categories</div>
                {[
                  ["inAppEnabled", "In-App OneAlert Notifications"],
                  ["emailEnabled", "Email Notifications (Gmail SMTP)"],
                  ["dailyDigestEnabled", "Daily Student Update Digest"],
                  ["examAlertsEnabled", "Examination Deadlines & Schedules"],
                  ["circularAlertsEnabled", "Official SBTET Circular Alerts"],
                  ["attendanceAlertsEnabled", "Attendance Risk Alerts"],
                  ["resultAlertsEnabled", "Results & Hall Ticket Alerts"],
                  ["scholarshipAlertsEnabled", "Scholarship & Benefits Reminders"],
                  ["careerAlertsEnabled", "Polytechnic Career & Apprenticeships"],
                ].map(([field, label]) => (
                  <label key={field} className="flex items-center gap-2 cursor-pointer text-slate-700">
                    <input
                      type="checkbox"
                      checked={Boolean(prefs[field])}
                      onChange={(e) => setPrefs((p) => ({ ...p, [field]: e.target.checked }))}
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>

              {isStudent && consent && (
                <div className="space-y-3 bg-white p-3.5 border border-gov-border">
                  <div className="font-bold text-gov-navy">Student Privacy &amp; Guardian Alert Consent</div>
                  <p className="text-[11px] text-gov-slate">
                    Guardian attendance warnings are strictly disabled unless you explicitly authorize them below.
                  </p>
                  <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                    <input
                      type="checkbox"
                      checked={Boolean(consent.emailAlertsConsent)}
                      onChange={(e) => setConsent((c) => ({ ...c, emailAlertsConsent: e.target.checked }))}
                    />
                    <span>Consent to receive non-critical OneAlert emails</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                    <input
                      type="checkbox"
                      checked={Boolean(consent.guardianAttendanceConsent)}
                      onChange={(e) => setConsent((c) => ({ ...c, guardianAttendanceConsent: e.target.checked }))}
                    />
                    <span className="font-semibold">Authorize Parent/Guardian Attendance Shortage Alerts</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    <input
                      type="text"
                      placeholder="Guardian Full Name"
                      value={consent.guardianName || ""}
                      onChange={(e) => setConsent((c) => ({ ...c, guardianName: e.target.value }))}
                      className="border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
                    />
                    <input
                      type="email"
                      placeholder="Guardian Email Address"
                      value={consent.guardianEmail || ""}
                      onChange={(e) => setConsent((c) => ({ ...c, guardianEmail: e.target.value }))}
                      className="border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
                    />
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-gov-slate">Loading preferences…</p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingSettings || !prefs}
              className="bg-[#1C75BC] hover:bg-[#145990] text-white text-xs font-bold px-4 py-2 disabled:opacity-50"
            >
              {savingSettings ? "Saving…" : "Save Preferences & Consent"}
            </button>
          </div>
        </form>
      )}

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCategory(cat)}
            className={`px-2.5 py-1 text-[11px] font-bold border transition-colors ${
              activeCategory === cat
                ? "bg-[#1C75BC] text-white border-[#1C75BC]"
                : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
            }`}
          >
            {cat.replace("_", " ")}
          </button>
        ))}
      </div>

      {filteredItems.length === 0 ? (
        <div className="gov-card p-12 text-center text-sm text-gov-slate">
          <p className="font-semibold text-gov-navy mb-1">No notifications in {activeCategory}</p>
          <p className="text-xs">You are up to date on your targeted alerts.</p>
        </div>
      ) : (
        <div className="gov-card divide-y divide-gov-border">
          {filteredItems.map((n) => (
            <div
              key={n.id}
              className={`p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3 transition-colors ${
                !n.read ? "bg-blue-50/60" : "hover:bg-gray-50"
              }`}
            >
              <div className="flex items-start gap-3">
                <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${!n.read ? "bg-gov-blue" : "bg-gray-300"}`} />
                <div>
                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 border ${priorityStyle(n.priority)}`}>
                      {n.priority || "NORMAL"}
                    </span>
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 bg-slate-100 text-slate-700 border border-slate-200">
                      {n.category || "ACADEMIC"}
                    </span>
                    {n.verificationStatus && (
                      <span className="text-[10px] text-emerald-700 font-semibold">
                        • {n.verificationStatus}
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-gov-ink">{n.title}</p>
                  <p className="text-xs text-gov-slate mt-0.5 leading-relaxed whitespace-pre-line">{n.message}</p>
                  <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[10px] text-gov-muted font-mono">
                    <span>{n.createdAt ? new Date(n.createdAt).toLocaleString() : ""}</span>
                    {n.sourceUrl && (
                      <a
                        href={n.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#1C75BC] hover:underline font-sans font-semibold"
                      >
                        Official Source Link
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {!n.read && (
                <button
                  className="text-xs font-bold text-gov-blue hover:text-gov-blueDark hover:underline shrink-0 self-end sm:self-center"
                  onClick={() => markRead(n.id)}
                >
                  Mark as read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
