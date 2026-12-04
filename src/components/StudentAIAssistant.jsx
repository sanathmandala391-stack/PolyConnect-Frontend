import { useState, useEffect, useRef, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import api, { apiErrorMessage } from "../api/client";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import sbtetLoaderGif from "../images/sbtetLoader.gif";
import sbtetCrest from "../images/sb.png";
import {
  X,
  Send,
  RotateCcw,
  History,
  Copy,
  Check,
  AlertCircle,
  Trash2,
  RefreshCw,
} from "lucide-react";

const SNAPSHOT_TTL_MS = 10 * 60 * 1000; // 10 minutes local cache

function readLocalJson(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeLocalJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore localStorage quota limits cleanly
  }
}

function formatSyncTime(iso) {
  if (!iso) return "Not synced yet";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Synced";
  return d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
}

function formatConciseRuleAnswer(query, chunk) {
  if (!chunk) return null;
  if (chunk.category === "C24-Credits-Rule") {
    return "Per SBTET Circular (18-11-2026), earning all 120 out of 120 credits is mandatory for C-24 Diploma completion. There is no credit exception or exemption.";
  }
  if (chunk.category === "C21-Promotion-Rules") {
    return "Per SBTET C-21 rules (Circular 04-07-2023), promotion needs 25 credits up to II Sem, 75 credits up to IV Sem, and 75% attendance (65% medical condonation).";
  }

  const raw = String(chunk.content || "")
    .replace(/\[Official Summary:\s*([^\]]+)\]/gi, "$1")
    .replace(/(STATE BOARD OF TECHNICAL[^.\n]*|Sir\/Madam,?|File No\.[^\n]+|SECRETARY|Digitally signed[^\n]+)/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

  const qNorm = String(query || "").toLowerCase().replace(/\bc-(\d{2})\b/g, "c$1");
  const tokens = qNorm.split(/[^a-z0-9]+/).filter((t) => t.length >= 3);
  const sentences = raw.split(/(?<=[.!?])\s+/);

  let best = "";
  let bestScore = -1;
  for (const s of sentences) {
    const t = s.trim();
    if (t.length < 20) continue;
    const sLower = t.toLowerCase().replace(/\bc-(\d{2})\b/g, "c$1");
    let sc = 0;
    tokens.forEach((kw) => {
      if (sLower.includes(kw)) sc += 3;
    });
    if (/120|mandatory|condonation|75%|65%|promoted|detained|revaluation|cgpa/.test(sLower)) {
      sc += 2;
    }
    if (sc > bestScore) {
      bestScore = sc;
      best = t;
    }
  }

  let chosen = best || raw;
  const words = chosen.split(/\s+/).filter(Boolean);
  if (words.length > 28) {
    chosen = `${words.slice(0, 28).join(" ")}...`;
  }
  const dateTag = chunk.date ? ` (SBTET ${chunk.date})` : "";
  return chunk.url ? `${chosen}${dateTag} [Official PDF](${chunk.url})` : `${chosen}${dateTag}`;
}

/**
 * Computes fast SBTET 1.111%/day attendance plan (days present, days needed for 75%, remaining safe leaves).
 */
/**
 * Answers each attendance question separately using SBTET's 1.111%/day (90-day) algorithm.
 */
function formatFastAttendancePlan(queryLower, snapshot) {
  const att = snapshot?.attendance;
  if (!att) return null;
  if (att.status === "NO_RECORDS" || !att.workingDaysConducted) {
    return "Your attendance records are not synced yet. Open View Attendance to sync biometric logs.";
  }

  const w = Number(att.workingDaysConducted ?? 0);
  const p = Number(att.presentDays ?? 0);
  const a = Number(att.absentDays ?? Math.max(0, w - p));
  const totalSemDays = Number(att.examsTotalWorkingDays > 0 ? att.examsTotalWorkingDays : 90);
  const dailyPct = (100 / totalSemDays).toFixed(3); // 1.111% per day on 90-day sem
  const standing = Number(att.currentStandingPercentage ?? (w > 0 ? (p * 100) / w : 0)).toFixed(2);
  const examPer = Number(att.examEligibilityPercentage ?? (p * 100) / totalSemDays).toFixed(2);

  const req75 = Math.ceil(0.75 * totalSemDays); // 68 days on 90-day sem
  const needed75 = Math.max(0, req75 - p);
  const maxLeavesSem = Math.floor(0.25 * totalSemDays); // 22 leaves on 90-day sem
  const remainingSem = Math.max(0, totalSemDays - w);
  const leavesLeft75 = Math.min(remainingSem, Math.max(0, maxLeavesSem - a));

  // 1) "Why 60%?" / "Why 6.67%?" / "Why two percentages?"
  if (/\bwhy\b/.test(queryLower)) {
    if (queryLower.includes("6.67") || queryLower.includes("exam")) {
      return `${examPer}% is your exam attendance because SBTET counts your ${p} present days out of ${totalSemDays} total semester days (+${dailyPct}% per day).`;
    }
    return `${standing}% is your current standing because you attended ${p} of ${w} conducted days (${a} absent). Your exam attendance out of ${totalSemDays} days is ${examPer}%.`;
  }

  // 2) "How many leaves can I take?"
  if (/(leave|leaves|miss|skip|bunk|absent allow)/.test(queryLower)) {
    if (leavesLeft75 <= 0) {
      return `You have 0 safe leaves left for 75% because you already missed ${a} of the ${maxLeavesSem} maximum allowed absences in a ${totalSemDays}-day term.`;
    }
    return `Out of ${maxLeavesSem} allowed absences in a ${totalSemDays}-day semester, you missed ${a} days, so you can safely take up to ${leavesLeft75} more leaves.`;
  }

  // 3) "How many days to reach 75%?" / daily 1.111%
  if (/(reach|75|need|how many day|how many class|present day|1\.111)/.test(queryLower)) {
    if (needed75 > remainingSem) {
      const req65 = Math.ceil(0.65 * totalSemDays);
      return `Only ${remainingSem} of ${totalSemDays} days remain, so 75% (${req75} days) is unreachable. Aim for ${req65} total days for 65% medical condonation.`;
    }
    if (needed75 === 0) {
      return `You already reached 75% with ${p} present days (meeting the ${req75}-day requirement out of ${totalSemDays}).`;
    }
    return `You need ${needed75} more present days (${req75} total out of ${totalSemDays}) to reach 75%, gaining +${dailyPct}% per day.`;
  }

  // 4) "How much is my attendance?"
  return `Your SBTET exam attendance is ${examPer}% (${p} of ${totalSemDays} semester days), while your current standing is ${standing}% (${p} of ${w} conducted days).`;
}

function resolveFollowUpQuery(rawQuery, previousMessages) {
  const current = String(rawQuery || "").trim();
  if (!current || !Array.isArray(previousMessages) || previousMessages.length === 0) return current;

  const words = current.split(/\s+/);
  const lower = current.toLowerCase();
  const isFollowUp =
    words.length <= 4 ||
    lower.startsWith("for ") ||
    lower.startsWith("what about ") ||
    lower.startsWith("how about ") ||
    lower.startsWith("and ");
  if (!isFollowUp) return current;

  let prevUser = "";
  for (let i = previousMessages.length - 1; i >= 0; i--) {
    if (previousMessages[i]?.role === "user" && previousMessages[i]?.content) {
      prevUser = String(previousMessages[i].content).trim();
      break;
    }
  }
  if (!prevUser) return current;

  if (/\bc-?21\b/i.test(lower)) {
    prevUser = prevUser.replace(/\bc-?24\b/gi, "").trim();
  } else if (/\bc-?24\b/i.test(lower)) {
    prevUser = prevUser.replace(/\bc-?21\b/gi, "").trim();
  }
  return `${prevUser} ${current}`.replace(/\s+/g, " ").trim();
}

/**
 * Answers straightforward SBTET student lookups instantaneously from the verified localStorage snapshot
 * (zero server wait), while routing specific/complex/academic questions to the backend chunk search.
 */
function tryInstantLocalAnswer(query, snapshot, previousMessages = []) {
  if (!snapshot || !query) return null;
  const resolved = resolveFollowUpQuery(query, previousMessages);
  const q = resolved.toLowerCase().trim();

  // 1. Attendance questions (answered separately based on the exact question asked)
  if (
    (/(attendance|present|absent|75|reach 75|leave|leaves|skip|miss|bunk|1\.111|how many day|how many class)/.test(q) ||
      /^why\s+\d+(\.\d+)?\s*%?/.test(String(query || "").toLowerCase().trim())) &&
    !q.includes("condonation rule") &&
    snapshot.attendance
  ) {
    const plan = formatFastAttendancePlan(q, snapshot);
    if (plan) return plan;
  }

  // 3. Consolidated results & CGPA
  if (
    (q === "show my latest semester results" ||
      q === "show my latest semester results & cgpa" ||
      q === "what is my cgpa?" ||
      q === "show my results") &&
    snapshot.results &&
    snapshot.results.status !== "UNAVAILABLE"
  ) {
    const r = snapshot.results;
    const lines = [
      `Academic summary for PIN ${r.studentPin || snapshot.pin}:`,
      "",
      `- **CGPA:** ${r.cgpa ?? "N/A"}`,
      `- **Active Backlogs:** ${r.totalBacklogs ?? 0}`,
    ];
    if (Array.isArray(r.semesters) && r.semesters.length > 0) {
      lines.push("", "| Semester | SGPA | Credits |", "|---|---|---|");
      r.semesters.slice(-6).forEach((s) => {
        lines.push(`| ${s.semester || "-"} | ${s.sgpa ?? "-"} | ${s.credits ?? "-"} |`);
      });
    }
    return lines.join("\n");
  }

  // 4. Latest SBTET circulars & updates
  if (
    (q === "any new sbtet circulars?" || q === "latest sbtet circulars & updates" || q === "latest circulars") &&
    snapshot.circulars?.circulars
  ) {
    const list = snapshot.circulars.circulars.slice(0, 6);
    if (list.length === 0) {
      return "No active circulars were found in the fetched SBTET feed right now. Please check the Circulars page.";
    }
    const lines = [`Latest SBTET Telangana circulars (${snapshot.circulars.totalActiveCirculars ?? list.length} active):`, ""];
    list.forEach((c, idx) => {
      const dateStr = c.date ? ` (${String(c.date).slice(0, 10)})` : "";
      const linkPart = c.fileUrl ? ` — [Open Circular](${c.fileUrl})` : "";
      lines.push(`${idx + 1}. **${c.title || "Circular"}**${dateStr}${linkPart}`);
    });
    if (Array.isArray(snapshot.announcements) && snapshot.announcements.length > 0) {
      lines.push("", "**Recent Portal Announcements:**");
      snapshot.announcements.slice(0, 3).forEach((a) => {
        lines.push(`- **${a.title}** (${a.date || ""}): ${a.content}`);
      });
    }
    return lines.join("\n");
  }

  // 5. Unread notifications
  if (
    (q === "my unread notifications & alerts" || q === "show my notifications" || q === "my notifications") &&
    snapshot.notifications
  ) {
    const n = snapshot.notifications;
    const items = n.recentNotifications || [];
    if (items.length === 0) {
      return "You have no portal notifications right now.";
    }
    const lines = [`You have ${n.unreadCount ?? 0} unread notification(s). Latest updates:`, ""];
    items.slice(0, 5).forEach((item) => {
      lines.push(`- **${item.title}:** ${item.message}`);
    });
    return lines.join("\n");
  }

  // 6. Bonafide / certificate status
  if (
    (q === "my bonafide / certificate status" || q === "certificate status" || q === "bonafide status") &&
    Array.isArray(snapshot.certificates)
  ) {
    if (snapshot.certificates.length === 0) {
      return "You have not submitted any bonafide or certificate application yet. Open Student Services -> Bonafide / Certificate Application to apply.";
    }
    const lines = ["Your recent certificate application(s):", ""];
    snapshot.certificates.slice(0, 4).forEach((c) => {
      const loc = c.collectionLocation && (c.status === "READY_FOR_COLLECTION" || c.status === "COLLECTED")
        ? ` | Collect from: ${c.collectionLocation}`
        : "";
      lines.push(`- **${c.applicationNumber}** (${c.certificateType}) — Status: **${c.status.replace(/_/g, " ")}** (${c.purpose})${loc}`);
    });
    return lines.join("\n");
  }

  // 7. Student profile
  if ((q === "my profile & college details" || q === "my profile") && snapshot.profile) {
    const p = snapshot.profile;
    return [
      "Your verified SBTET portal profile:",
      "",
      `- **Name:** ${p.fullName || "-"}`,
      `- **PIN:** ${p.pin || "-"}`,
      `- **College:** ${p.collegeName || "-"} (${p.collegeCode || "-"})`,
      `- **Branch:** ${p.branchName || "-"} (${p.branchCode || "-"})`,
      `- **Scheme / Semester:** ${p.schemeCode || "-"} / ${p.currentSemester || "-"}`,
    ].join("\n");
  }

  // 8. Official SBTET Rule & Circular PDF chunks stored in localStorage
  if (Array.isArray(snapshot.ruleChunks) && snapshot.ruleChunks.length > 0 && q.length <= 70) {
    const qNorm = q.replace(/\bc-(\d{2})\b/g, "c$1");
    const isRuleQuery =
      /(exception|exemption|exempt|waiver|120|credit|condon|promot|detain|readmission|revaluation|swayam|nptel|industrial|cgpa|diploma|rule|regulation|preamble|c24|c21|c18)/.test(qNorm) &&
      !qNorm.includes("my ") &&
      !qNorm.includes("explain") &&
      !qNorm.includes("why ") &&
      !qNorm.includes("compare");

    if (isRuleQuery) {
      const stopwords = new Set(["the", "and", "for", "are", "with", "what", "when", "where", "how", "any", "new", "tell", "about", "rule", "rules"]);
      const primary = qNorm.split(/[^a-z0-9]+/).filter((t) => t.length >= 3 && !stopwords.has(t));
      const synonyms = new Set();
      if (/exception|exemption|exempt|waiver/.test(qNorm)) {
        ["mandatory", "120", "credits", "pending", "exemption", "condonation", "promotion", "detained"].forEach((s) => synonyms.add(s));
      }
      if (/promot|backlog|detain/.test(qNorm)) {
        ["promoted", "cumulative", "credits", "attendance", "condonation", "semester"].forEach((s) => synonyms.add(s));
      }
      if (/condon|attend/.test(qNorm)) {
        ["75%", "65%", "medical", "condonation", "90%", "detained"].forEach((s) => synonyms.add(s));
      }

      const scored = snapshot.ruleChunks
        .map((c, idx) => {
          const titleN = String(c.title || "").toLowerCase().replace(/\bc-(\d{2})\b/g, "c$1");
          const bodyN = `${titleN} ${String(c.category || "").toLowerCase()} ${String(c.content || "").toLowerCase().replace(/\bc-(\d{2})\b/g, "c$1")}`;
          let score = 0;
          primary.forEach((kw) => {
            if (titleN.includes(kw)) score += 8;
            if (bodyN.includes(kw)) score += 3;
          });
          synonyms.forEach((syn) => {
            if (titleN.includes(syn)) score += 3;
            if (bodyN.includes(syn)) score += 2;
          });
          if (/\bc21\b/.test(qNorm)) {
            if (c.category === "C21-Promotion-Rules") score += 15;
            if (c.category === "C24-Credits-Rule") score -= 20;
          } else if (/\bc24\b/.test(qNorm)) {
            if (c.category === "C24-Credits-Rule") score += 15;
            if (c.category === "C21-Promotion-Rules") score -= 20;
          }
          return { chunk: c, score, idx };
        })
        .filter((x) => x.score >= 10)
        .sort((a, b) => b.score - a.score || a.idx - b.idx);

      if (scored.length > 0) {
        const top = scored[0].chunk;
        return formatConciseRuleAnswer(qNorm, top);
      }
    }
  }

  return null;
}

export default function StudentAIAssistant() {
  const { user } = useAuth();
  const isStudent = Boolean(user && user.role === "STUDENT");

  const studentPin = user?.username || user?.pin || "student";
  const cacheKey = `pc_sbtet_snapshot_v2_${studentPin}`;
  const chatStorageKey = `pc_sbtet_chat_v1_${studentPin}`;

  const [isOpen, setIsOpen] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [conversations, setConversations] = useState([]);
  const [currentConversationId, setCurrentConversationId] = useState(() => {
    const saved = readLocalJson(chatStorageKey);
    return saved?.conversationId || null;
  });
  const [messages, setMessages] = useState(() => {
    const saved = readLocalJson(chatStorageKey);
    return Array.isArray(saved?.messages) ? saved.messages : [];
  });
  const [sbtetSnapshot, setSbtetSnapshot] = useState(() => readLocalJson(cacheKey));
  const [syncingSnapshot, setSyncingSnapshot] = useState(false);
  const [inputMessage, setInputMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [errorBanner, setErrorBanner] = useState("");

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const suggestedQuestions = [
    "How much is my attendance?",
    "How many days to reach 75%?",
    "How many leaves can I take?",
    "C-24 exception rules",
    "Latest SBTET circulars & updates",
    "Show my latest semester results & CGPA",
    "My unread notifications & alerts",
    "What is my exam fee status?",
    "My bonafide / certificate status",
  ];

  // Persist recent chat history cleanly per student PIN in localStorage
  useEffect(() => {
    if (!isStudent) return;
    writeLocalJson(chatStorageKey, {
      conversationId: currentConversationId,
      messages: messages.slice(-30),
    });
  }, [isStudent, chatStorageKey, currentConversationId, messages]);

  const syncSbtetSnapshot = useCallback(
    async (force = false) => {
      if (!isStudent) return null;
      const existing = readLocalJson(cacheKey);
      if (!force && existing?.fetchedAt && Array.isArray(existing?.ruleChunks)) {
        const ageMs = Date.now() - new Date(existing.fetchedAt).getTime();
        if (ageMs >= 0 && ageMs < SNAPSHOT_TTL_MS) {
          setSbtetSnapshot(existing);
          return existing;
        }
      }
      setSyncingSnapshot(true);
      try {
        const res = await api.get("/ai/snapshot");
        const fresh = res.data;
        if (fresh) {
          writeLocalJson(cacheKey, fresh);
          if (Array.isArray(fresh.circulars?.circulars)) {
            writeLocalJson("pc_cache_circulars", fresh.circulars.circulars);
          }
          setSbtetSnapshot(fresh);
          return fresh;
        }
      } catch {
        // Keep existing cached snapshot on network issue
      } finally {
        setSyncingSnapshot(false);
      }
      return existing;
    },
    [isStudent, cacheKey]
  );

  // Pre-fetch & cache SBTET data in localStorage after student login so replies are fast
  useEffect(() => {
    if (!isStudent) return;
    syncSbtetSnapshot(false);
  }, [isStudent, syncSbtetSnapshot]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      inputRef.current?.focus();
    }
  }, [messages, isOpen]);

  useEffect(() => {
    if (isOpen && showHistory) {
      loadConversations();
    }
  }, [isOpen, showHistory]);

  const loadConversations = async () => {
    try {
      const res = await api.get("/ai/conversations");
      setConversations(Array.isArray(res.data) ? res.data : []);
    } catch {
      // Ignore quietly
    }
  };

  const selectConversation = async (convId) => {
    try {
      setLoading(true);
      setErrorBanner("");
      const res = await api.get(`/ai/conversations/${convId}`);
      setCurrentConversationId(convId);
      setMessages(Array.isArray(res.data) ? res.data : []);
      setShowHistory(false);
    } catch (err) {
      setErrorBanner(apiErrorMessage(err, "Failed to load conversation history."));
    } finally {
      setLoading(false);
    }
  };

  const startNewConversation = () => {
    setCurrentConversationId(null);
    setMessages([]);
    setErrorBanner("");
    setShowHistory(false);
    inputRef.current?.focus();
  };

  const deleteConversation = async (e, convId) => {
    e.stopPropagation();
    try {
      await api.delete(`/ai/conversations/${convId}`);
      setConversations((prev) => prev.filter((c) => c.id !== convId));
      if (currentConversationId === convId) {
        startNewConversation();
      }
    } catch {
      // Ignore
    }
  };

  const handleSendMessage = async (textToSend) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || loading) return;

    setErrorBanner("");
    setInputMessage("");

    const userMsg = {
      id: Date.now(),
      role: "user",
      content: text,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);

    // Check localStorage SBTET snapshot first for instant <5ms response on standard lookups
    const currentSnap = sbtetSnapshot || readLocalJson(cacheKey);
    const instantReply = tryInstantLocalAnswer(text, currentSnap, messages);
    if (instantReply) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "assistant",
          content: instantReply,
          fromLocalCache: true,
          createdAt: new Date().toISOString(),
        },
      ]);
      // Refresh local cache quietly in background if older than 2 min
      if (
        currentSnap?.fetchedAt &&
        Date.now() - new Date(currentSnap.fetchedAt).getTime() > 2 * 60 * 1000
      ) {
        syncSbtetSnapshot(true);
      }
      return;
    }

    setLoading(true);
    try {
      const recentMessages = messages.slice(-6).map((m) => ({
        role: m.role,
        content: m.content,
      }));
      const res = await api.post("/ai/chat", {
        message: text,
        conversationId: currentConversationId,
        recentMessages,
      });

      const data = res.data;
      if (data.conversationId) {
        setCurrentConversationId(data.conversationId);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "assistant",
          content: data.response,
          toolsInvoked: data.toolsInvoked || [],
          createdAt: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      const errMsg = apiErrorMessage(
        err,
        "Could not fetch records right now. Please check your connection and try again."
      );
      setErrorBanner(errMsg);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "assistant",
          content: `Notice: ${errMsg}`,
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (content, index) => {
    navigator.clipboard.writeText(content);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  if (!isStudent) {
    return null;
  }

  return (
    <>
      {/* FLOATING GOVERNMENT HELPDESK TRIGGER (Bottom-Right) */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end pointer-events-auto no-print">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={`flex items-center gap-2 px-4 py-2.5 text-white font-bold text-[12.5px] rounded-[3px] shadow-md border transition-colors cursor-pointer ${
            isOpen
              ? "bg-[#0f3d6e] hover:bg-[#09294d] border-[#0a2d52]"
              : "bg-[#35A5F1] hover:bg-[#1e90db] border-[#258cd1]"
          }`}
          style={{ fontFamily: "'Muli', 'Mulish', 'Open Sans', sans-serif" }}
          aria-label="Toggle SBTET Student Helpdesk"
        >
          {isOpen ? (
            <>
              <X className="w-4 h-4" />
              <span>Close Helpdesk</span>
            </>
          ) : (
            <>
              <i className="fa-solid fa-landmark text-[13px]" />
              <span>SBTET Student Helpdesk</span>
            </>
          )}
        </button>
      </div>

      {/* GOVERNMENT HELPDESK WINDOW */}
      {isOpen && (
        <div
          className="fixed bottom-16 right-4 z-50 w-[95vw] sm:w-[440px] h-[575px] max-h-[84vh] bg-white border border-[#bce8f1] rounded-[4px] shadow-xl flex flex-col overflow-hidden no-print"
          style={{ fontFamily: "'Muli', 'Mulish', 'Open Sans', sans-serif" }}
        >
          {/* OFFICIAL SBTET PANEL HEADER BAR */}
          <div className="bg-[#5ca0d3] text-white px-3.5 py-2.5 flex items-center justify-between shrink-0 border-b border-[#4a8ec2]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 bg-white rounded-[2px] p-0.5 flex items-center justify-center shrink-0 border border-[#bce8f1]">
                <img
                  src={sbtetCrest}
                  alt="SBTET"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-[13.5px] leading-tight truncate">
                  SBTET Student Helpdesk
                </h3>
                <p className="text-[11px] text-white/90 truncate">
                  PIN: {studentPin} &bull; {syncingSnapshot ? "Syncing..." : `Synced ${formatSyncTime(sbtetSnapshot?.fetchedAt)}`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => syncSbtetSnapshot(true)}
                disabled={syncingSnapshot}
                title="Refresh SBTET Local Cache"
                className="p-1.5 hover:bg-white/20 text-white rounded-[2px] transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncingSnapshot ? "animate-spin" : ""}`} />
              </button>
              <button
                type="button"
                onClick={() => setShowHistory(!showHistory)}
                title="Previous Queries"
                className={`p-1.5 hover:bg-white/20 rounded-[2px] transition-colors cursor-pointer ${
                  showHistory ? "bg-white/25 text-white" : "text-white"
                }`}
              >
                <History className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={startNewConversation}
                title="New Session"
                className="p-1.5 hover:bg-white/20 text-white rounded-[2px] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Close"
                className="p-1.5 hover:bg-white/20 text-white rounded-[2px] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* ERROR ALERT BANNER */}
          {errorBanner && (
            <div className="bg-[#f2dede] border-b border-[#ebccd1] px-3 py-1.5 text-[12px] text-[#a94442] flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errorBanner}</span>
              </div>
              <button type="button" onClick={() => setErrorBanner("")} className="cursor-pointer">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* CONVERSATION HISTORY DRAWER */}
          {showHistory && (
            <div className="bg-[#f5f7f9] border-b border-[#dddddd] p-3 max-h-48 overflow-y-auto space-y-2">
              <div className="flex items-center justify-between text-[12px] font-bold text-[#333333] border-b border-[#dddddd] pb-1">
                <span>Saved Helpdesk Sessions</span>
                <button
                  type="button"
                  onClick={startNewConversation}
                  className="text-[#007b99] text-[11.5px] hover:underline cursor-pointer"
                >
                  + New Session
                </button>
              </div>

              {conversations.length === 0 ? (
                <p className="text-[12px] text-[#666666] py-2 text-center">No saved sessions yet.</p>
              ) : (
                conversations.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => selectConversation(c.id)}
                    className={`flex items-center justify-between p-2 text-[12px] bg-white border rounded-[2px] cursor-pointer hover:border-[#5ca0d3] ${
                      currentConversationId === c.id
                        ? "border-[#5ca0d3] bg-[#eaf6ff] font-bold text-[#0f3d6e]"
                        : "border-[#dddddd] text-[#333333]"
                    }`}
                  >
                    <span className="truncate flex-1 mr-2">{c.title || "Helpdesk Query"}</span>
                    <button
                      type="button"
                      onClick={(e) => deleteConversation(e, c.id)}
                      title="Delete"
                      className="text-gray-400 hover:text-[#d9534f] p-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {/* MESSAGES AREA */}
          <div className="flex-1 p-3.5 overflow-y-auto space-y-3.5 bg-[#f8f9fa]">
            {messages.length === 0 && (
              <div className="space-y-3.5">
                <div className="bg-white border border-[#bce8f1] rounded-[3px] overflow-hidden">
                  <div className="bg-[#d7eff5] border-b border-[#bce8f1] px-3 py-1.5 text-[11.5px] font-bold text-[#007b99]">
                    State Board of Technical Education &amp; Training, Telangana
                  </div>
                  <div className="p-3 text-[12.5px] text-[#333333] leading-relaxed">
                    <p className="font-bold text-[#212529] mb-1">
                      Student Information &amp; Circulars Helpdesk
                    </p>
                    <p className="text-[12px] text-[#555555]">
                      Ask about your attendance, semester marks, live SBTET circulars, notifications, exam fees, or bonafide certificate status. Replies use official fetched SBTET records stored locally for speed.
                    </p>
                  </div>
                </div>

                <div>
                  <div className="text-[11.5px] font-bold text-[#0f3d6e] mb-1.5 uppercase tracking-wide flex items-center gap-1.5">
                    <span className="bg-[#d7eff5] border border-[#bce8f1] px-2 py-0.5 rounded-[2px]">FAQ</span>
                    <span>Frequently Asked Questions</span>
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    {suggestedQuestions.map((q, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSendMessage(q)}
                        className="text-left text-[12.5px] bg-white hover:bg-[#eaf6ff] hover:border-[#5ca0d3] border border-[#dddddd] px-3 py-2 text-[#333333] rounded-[2px] flex items-center justify-between transition-colors cursor-pointer"
                      >
                        <span>{q}</span>
                        <span className="text-[#007b99] text-[11px] font-bold ml-2 shrink-0">&rarr;</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {messages.map((m, idx) => {
              const isUser = m.role === "user";
              return (
                <div
                  key={m.id || idx}
                  className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[92%] text-[12.5px] rounded-[3px] overflow-hidden ${
                      isUser
                        ? "bg-[#5ca0d3] text-white px-3.5 py-2.5"
                        : "bg-white border border-[#bce8f1] text-[#333333]"
                    }`}
                  >
                    {!isUser && (
                      <div className="flex items-center justify-between bg-[#f5f7f9] border-b border-[#dddddd] px-3 py-1.5 text-[11px] text-[#555555]">
                        <span className="font-bold text-[#0f3d6e]">
                          SBTET Helpdesk{m.fromLocalCache ? " (Cached)" : ""}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(m.content, idx)}
                          className="hover:text-[#000000] flex items-center gap-1 text-[11px] cursor-pointer"
                          title="Copy"
                        >
                          {copiedIndex === idx ? (
                            <>
                              <Check className="w-3 h-3 text-[#2e7d32]" />
                              <span className="text-[#2e7d32] font-bold">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    <div className={isUser ? "" : "p-3 prose prose-xs max-w-none text-[12.5px] leading-relaxed space-y-1.5"}>
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm, remarkMath]}
                        rehypePlugins={[rehypeKatex]}
                        components={{
                          a: ({ ...props }) => (
                            <a
                              className="text-[#007b99] underline font-semibold"
                              target="_blank"
                              rel="noopener noreferrer"
                              {...props}
                            />
                          ),
                          table: ({ ...props }) => (
                            <div className="overflow-x-auto my-2">
                              <table className="border-collapse border border-[#dddddd] w-full text-[11.5px]" {...props} />
                            </div>
                          ),
                          th: ({ ...props }) => (
                            <th className="border border-[#dddddd] bg-[#f5f7f9] p-1.5 text-left font-bold text-[#333333]" {...props} />
                          ),
                          td: ({ ...props }) => (
                            <td className="border border-[#dddddd] p-1.5 text-[#333333]" {...props} />
                          ),
                          code: ({ inline, ...props }) =>
                            inline ? (
                              <code className="bg-[#f5f7f9] text-[#0f3d6e] px-1 py-0.5 font-mono text-[11.5px]" {...props} />
                            ) : (
                              <pre className="bg-[#212529] text-white p-2 overflow-x-auto my-1 font-mono text-[11.5px] rounded-[2px]">
                                <code {...props} />
                              </pre>
                            ),
                        }}
                      >
                        {m.content}
                      </ReactMarkdown>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* SMALL GOVERNMENT LOADER (No Robot Icon) */}
            {loading && (
              <div className="flex items-center gap-2.5 px-3 py-2 bg-white border border-[#bce8f1] rounded-[3px] text-[12px] text-[#0f3d6e] font-semibold w-fit shadow-2xs">
                <img
                  src={sbtetLoaderGif}
                  alt="Loading"
                  className="w-5 h-5 object-contain shrink-0"
                />
                <span>Fetching official SBTET records...</span>
              </div>
            )}

            {/* SHOW FAQ QUESTIONS AFTER EVERY QUESTION/REPLY */}
            {messages.length > 0 && !loading && (
              <div className="pt-2 border-t border-[#dce6ed]">
                <div className="text-[11px] font-bold text-[#0f3d6e] mb-1.5 uppercase tracking-wide flex items-center gap-1.5">
                  <span className="bg-[#d7eff5] border border-[#bce8f1] px-1.5 py-0.5 rounded-[2px]">FAQ</span>
                  <span>Ask Another Question</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {suggestedQuestions.map((q, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSendMessage(q)}
                      className="text-left text-[11.5px] bg-white hover:bg-[#eaf6ff] hover:border-[#5ca0d3] border border-[#cfdbe3] px-2.5 py-1 text-[#2c3e50] rounded-[2px] transition-colors cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* INPUT BAR */}
          <div className="bg-white border-t border-[#dddddd] p-3 shrink-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                ref={inputRef}
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Ask about SBTET circulars, attendance, results, fees..."
                disabled={loading}
                className="flex-1 h-[36px] bg-white border border-[#cccccc] px-3 text-[12.5px] text-[#333333] rounded-[3px] focus:outline-none focus:border-[#5ca0d3] placeholder:text-[#888888]"
              />
              <button
                type="submit"
                disabled={loading || !inputMessage.trim()}
                className="h-[36px] px-3.5 bg-[#7cb342] hover:bg-[#6ea528] disabled:bg-[#a3d47d] text-white text-[12.5px] font-bold rounded-[2px] transition-colors cursor-pointer flex items-center gap-1"
                title="Send Query"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send</span>
              </button>
            </form>

            <div className="flex items-center justify-between text-[10.5px] text-[#666666] mt-1.5 px-0.5">
              <span>SBTET Telangana Student Helpdesk</span>
              <span>Local Cache Enabled</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
