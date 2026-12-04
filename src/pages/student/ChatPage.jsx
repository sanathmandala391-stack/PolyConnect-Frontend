import { useEffect, useRef, useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import {
  ArrowLeft,
  Send,
  Paperclip,
  Mail,
  CheckCheck,
  Check,
  Clock,
  X,
  Info,
  ShieldCheck,
  CheckCircle2,
  Search,
  Copy,
  CornerUpLeft,
  FileText,
  Image as ImageIcon,
  AlertTriangle,
} from "lucide-react";
import api, { apiErrorMessage } from "../../api/client";
import GovLoader from "../../components/GovLoader";
import { useAuth } from "../../context/AuthContext";
import { usePresence } from "../../context/PresenceContext";
import usePolling from "../../hooks/usePolling";

const WS_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api").replace(/\/api\/?$/, "");

const QUICK_DOUBTS = [
  "Can you guide me on ECET preparation & high-scoring subjects?",
  "Could you explain the C-24 lab exam pattern and viva questions?",
  "How should I structure my final year project synopsis?",
];

/**
 * Formats message timestamp reliably into local 12-hour clock (e.g. 07:05 PM).
 * Avoids 5:30 IST/UTC shift when backend LocalDateTime strings arrive without offset.
 */
function formatMessageTime(msg) {
  if (!msg) return "";
  if (typeof msg.sentAtEpochMs === "number") {
    return new Date(msg.sentAtEpochMs).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  }
  const raw = msg.sentAtIso || msg.sentAt || msg.createdAt;
  if (!raw) {
    return new Date().toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  }
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export default function ChatPage() {
  const { roomId } = useParams();
  const { user } = useAuth();
  const { isUserOnline } = usePresence();

  const [room, setRoom] = useState(null);
  const [messages, setMessages] = useState(null);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState("");
  const [connected, setConnected] = useState(false);
  const [isTyping, setIsTyping] = useState(false);

  const [replyingTo, setReplyingTo] = useState(null);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [showPeerInfoModal, setShowPeerInfoModal] = useState(false);

  // Offline Email Notification State
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailSending, setEmailSending] = useState(false);
  const [emailResult, setEmailResult] = useState(null);
  const [emailSubject, setEmailSubject] = useState("");
  const [emailMessage, setEmailMessage] = useState("");
  const [systemAlerts, setSystemAlerts] = useState([]);
  const [toastMessage, setToastMessage] = useState("");

  const clientRef = useRef(null);
  const chatContainerRef = useRef(null);
  const lastScrolledCountRef = useRef(0);
  const lastScrolledTailIdRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const imageInputRef = useRef(null);
  const docInputRef = useRef(null);

  // Determine the OTHER participant in the room (works whether logged-in user is Student or Mentor)
  const peerUser = useMemo(() => {
    if (!room) return null;
    return room.mentor?.id === user?.id ? room.student : room.mentor;
  }, [room, user?.id]);

  const peerOnline = isUserOnline(peerUser?.id);
  const peerName = peerUser?.fullName || "Senior Mentor";
  const peerBranch = peerUser?.branch?.name || peerUser?.branchName || "Diploma Engineering";
  const peerCollege = peerUser?.college?.name || peerUser?.collegeName || "Government Polytechnic";
  const topicTitle = room?.topic || "Academic Mentorship & Doubt Resolution";

  function triggerToast(text) {
    setToastMessage(text);
    setTimeout(() => setToastMessage(""), 2200);
  }

  // Keep page anchored cleanly at top when opening this route (never jump window down)
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    document.title = `Mentorship Room #${roomId} | SBTET Telangana Portal`;
    lastScrolledCountRef.current = 0;
    lastScrolledTailIdRef.current = null;
  }, [roomId]);

  // Load room details & real persisted messages
  useEffect(() => {
    let isMounted = true;
    api
      .get(`/seniors/chat/rooms/${roomId}/messages`)
      .then((res) => {
        if (!isMounted) return;
        setMessages(Array.isArray(res.data) ? res.data : []);
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(apiErrorMessage(err, "Could not load mentorship room messages."));
        setMessages([]);
      });

    api
      .get("/seniors/chat/rooms")
      .then((res) => {
        if (!isMounted) return;
        const allRooms = Array.isArray(res.data) ? res.data : [];
        const found = allRooms.find((r) => String(r.id) === String(roomId));
        if (found) setRoom(found);
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [roomId]);

  // STOMP WebSocket subscription for live messages & read receipts
  useEffect(() => {
    const token = localStorage.getItem("pc_token");
    const client = new Client({
      webSocketFactory: () => new SockJS(`${WS_BASE_URL}/ws`),
      connectHeaders: { Authorization: token ? `Bearer ${token}` : "" },
      reconnectDelay: 4000,
      onConnect: () => {
        setConnected(true);
        client.subscribe(`/topic/room/${roomId}`, (frame) => {
          try {
            const incoming = JSON.parse(frame.body);
            if (incoming.type === "TYPING") {
              if (incoming.senderId !== user?.id) {
                setIsTyping(true);
                clearTimeout(typingTimeoutRef.current);
                typingTimeoutRef.current = setTimeout(() => setIsTyping(false), 3000);
              }
            } else if (incoming.type === "MESSAGES_READ") {
              if (incoming.readBy !== user?.id) {
                setMessages((prev) =>
                  prev
                    ? prev.map((msg) =>
                        msg.sender?.id === user?.id ? { ...msg, isRead: true, read: true } : msg
                      )
                    : prev
                );
              }
            } else {
              setMessages((prev) => {
                if (!prev) return [incoming];
                const pendingIdx = prev.findIndex(
                  (m) => m.pending && m.content === incoming.content && m.sender?.id === incoming.sender?.id
                );
                if (pendingIdx !== -1) {
                  const copy = [...prev];
                  copy[pendingIdx] = incoming;
                  return copy;
                }
                if (prev.some((m) => m.id === incoming.id)) return prev;
                return [...prev, incoming];
              });
              setIsTyping(false);

              // Only mark as read when the RECEIVER receives someone else's message while in room
              if (incoming.sender?.id !== user?.id) {
                api.post(`/seniors/chat/rooms/${roomId}/read`).catch(() => {});
              }
            }
          } catch {
            // Ignore malformed frame
          }
        });
      },
      onStompError: () => setConnected(false),
      onWebSocketClose: () => setConnected(false),
    });

    client.activate();
    clientRef.current = client;

    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      client.deactivate();
    };
  }, [roomId, user?.id]);

  // Fallback Polling (updates read status & any missed messages without jittering scroll)
  usePolling(
    async () => {
      if (!roomId || document.hidden) return;
      try {
        const res = await api.get(`/seniors/chat/rooms/${roomId}/messages`);
        if (Array.isArray(res.data)) {
          setMessages((prev) => {
            if (!prev) return res.data;
            const serverIds = new Set(res.data.map((m) => m.id));
            const pending = prev.filter((m) => m.pending && !serverIds.has(m.id));
            return [...res.data, ...pending];
          });
        }
      } catch {
        // silent poll
      }
    },
    4500,
    [roomId]
  );

  // Scroll ONLY the internal chat box when new messages actually arrive — NEVER jump the browser page
  useEffect(() => {
    const el = chatContainerRef.current;
    if (!el || !Array.isArray(messages)) return;
    const len = messages.length;
    const tailId = len > 0 ? messages[len - 1]?.id : null;

    if (len !== lastScrolledCountRef.current || tailId !== lastScrolledTailIdRef.current) {
      el.scrollTop = el.scrollHeight;
      lastScrolledCountRef.current = len;
      lastScrolledTailIdRef.current = tailId;
    }
  }, [messages, isTyping, systemAlerts]);

  // Email template setup
  useEffect(() => {
    const myName = user?.fullName || "Polytechnic Student";
    const myPin = user?.pin || user?.username || "SBTET Student";
    setEmailSubject(`PolyConnect SBTET: Mentorship Session (${topicTitle})`);
    setEmailMessage(
      `Respected ${peerName},\n\n` +
      `${myName} (PIN: ${myPin}) has requested your guidance in Mentorship Room #${roomId} regarding "${topicTitle}".\n\n` +
      `Session Link: ${window.location.origin}/student/seniors/chat/${roomId}\n\n` +
      `Please log in to PolyConnect to reply.\n\n` +
      `Regards,\nPolyConnect SBTET Mentorship Portal`
    );
  }, [peerName, topicTitle, user, roomId]);

  async function sendMessage(e, overrideContent = null) {
    if (e) e.preventDefault();
    const contentToSend = (overrideContent ?? draft).trim();
    if (!contentToSend) return;

    const replyContext = replyingTo ? { ...replyingTo } : null;
    if (!overrideContent) setDraft("");
    setReplyingTo(null);
    setShowAttachMenu(false);

    const nowMs = Date.now();
    const tempId = `temp-${nowMs}`;
    const finalPayload = replyContext
      ? `[Replying to ${replyContext.senderName}: "${replyContext.content.slice(0, 60)}"]\n${contentToSend}`
      : contentToSend;

    // Optimistic message: ALWAYS isRead: false (single tick) until receiver actually reads it
    const optimisticMsg = {
      id: tempId,
      content: finalPayload,
      sentAt: new Date(nowMs).toISOString(),
      sentAtEpochMs: nowMs,
      sender: {
        id: user?.id,
        fullName: user?.fullName || user?.username || "You",
        username: user?.username || "You",
        role: user?.role || "STUDENT",
      },
      isRead: false,
      read: false,
      pending: true,
    };

    setMessages((prev) => (prev ? [...prev, optimisticMsg] : [optimisticMsg]));

    try {
      const res = await api.post(`/seniors/chat/rooms/${roomId}/messages`, {
        content: finalPayload,
      });
      if (res?.data) {
        setMessages((prev) =>
          prev
            ? prev.map((m) =>
                m.id === tempId
                  ? {
                      ...res.data,
                      // Preserve local browser timestamp if server timestamp isn't offset-tagged cleanly
                      sentAtEpochMs: res.data.sentAtEpochMs ?? nowMs,
                      isRead: Boolean(res.data.isRead ?? res.data.read ?? false),
                      pending: false,
                    }
                  : m
              )
            : [res.data]
        );
      }
    } catch (err) {
      triggerToast(apiErrorMessage(err, "Failed to send message."));
      setMessages((prev) =>
        prev
          ? prev.map((m) => (m.id === tempId ? { ...m, pending: false, isRead: false, failed: true } : m))
          : prev
      );
    }
  }

  function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setShowAttachMenu(false);
    sendMessage(null, `[Attached Photo/Diagram: ${file.name}]`);
  }

  function handleDocumentUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setShowAttachMenu(false);
    sendMessage(null, `[Attached Document: ${file.name} (${(file.size / 1024).toFixed(1)} KB)]`);
  }

  function handleCopyMessage(content) {
    navigator.clipboard.writeText(content);
    triggerToast("Message copied.");
  }

  function handleDraftChange(e) {
    setDraft(e.target.value);
    if (clientRef.current && clientRef.current.connected) {
      try {
        clientRef.current.publish({
          destination: `/app/chat/${roomId}/typing`,
          body: JSON.stringify({ senderId: user?.id, typing: true }),
        });
      } catch {}
    }
  }

  async function handleSendEmailNotification(e) {
    if (e) e.preventDefault();
    setEmailSending(true);
    setEmailResult(null);

    const recipientEmail = peerUser?.email || "";

    try {
      const res = await api.post(`/seniors/chat/rooms/${roomId}/notify-offline`, {
        subject: emailSubject,
        message: emailMessage,
        recipientEmail,
      });
      const data = res?.data || {};
      const wasSent = Boolean(data.emailSent);
      const timeStr = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });

      setEmailResult({
        sent: wasSent,
        recipient: data.recipient || recipientEmail,
        notice: wasSent
          ? `Email notification delivered to ${data.recipient || recipientEmail}.`
          : data.notice || "In-app portal notification saved, but email delivery failed.",
      });

      setSystemAlerts((prev) => [
        ...prev,
        {
          id: Date.now(),
          text: wasSent
            ? `Email Alert Sent to ${peerName} (${data.recipient || recipientEmail}) at ${timeStr}.`
            : `Portal Alert Saved at ${timeStr} — ${data.notice || "Email delivery requires backend mail credentials."}`,
          type: wasSent ? "success" : "warning",
        },
      ]);

      if (wasSent) {
        setTimeout(() => {
          setShowEmailModal(false);
          setEmailResult(null);
        }, 1800);
      }
    } catch (err) {
      setEmailResult({
        sent: false,
        recipient: recipientEmail,
        notice: apiErrorMessage(err, "Could not send notification request."),
      });
    } finally {
      setEmailSending(false);
    }
  }

  const filteredMessages = useMemo(() => {
    if (!messages) return [];
    if (!searchKeyword.trim()) return messages;
    return messages.filter((m) =>
      m.content?.toLowerCase().includes(searchKeyword.toLowerCase().trim())
    );
  }, [messages, searchKeyword]);

  if (error && !messages) {
    return (
      <div className="space-y-4 max-w-4xl mx-auto p-4" style={{ fontFamily: "'Mulish', sans-serif" }}>
        <Link to="/student/seniors" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0b3c5d] hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to Senior Directory
        </Link>
        <div className="bg-red-50 border border-red-300 text-red-800 text-xs px-4 py-3 rounded-[2px]">
          {error}
        </div>
      </div>
    );
  }

  if (!messages) {
    return <GovLoader label="Loading SBTET Senior Connect session room…" />;
  }

  return (
    <div style={{ fontFamily: "'Mulish', sans-serif" }} className="space-y-3 pb-8 text-gray-800">
      {/* Government Breadcrumb Bar */}
      <div
        className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen bg-[#d8dadc] border-b border-[#cbd5e1] h-[34px] flex items-center mb-3 -mt-2"
        style={{ boxSizing: "border-box" }}
      >
        <div className="max-w-7xl w-full mx-auto px-3 sm:px-4 md:px-6 flex items-center gap-2 text-[13px] text-black font-semibold">
          <Link to="/" className="hover:text-[#003366]" style={{ color: "black", fontSize: "14px" }}>
            Home
          </Link>
          <span className="text-gray-500 font-normal">/</span>
          <Link to="/student/seniors" className="hover:text-[#003366]" style={{ color: "black", fontSize: "14px" }}>
            Senior Connect
          </Link>
          <span className="text-gray-500 font-normal">/</span>
          <span className="font-bold" style={{ color: "black", fontSize: "14px" }}>
            Session Room #{roomId}
          </span>
        </div>
      </div>

      {toastMessage && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-[#0b3c5d] text-white text-xs px-4 py-2 rounded-[2px] shadow-md border border-[#5ca0d3]">
          {toastMessage}
        </div>
      )}

      {/* Top Navigation & Room Strip */}
      <div className="max-w-5xl mx-auto flex items-center justify-between flex-wrap gap-2">
        <Link
          to="/student/seniors"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0b3c5d] hover:bg-[#e8f4fd] py-1.5 px-3 bg-white border border-[#bce8f1] rounded-[2px] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Senior Mentors</span>
        </Link>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-[2px] border ${
              connected
                ? "bg-[#e8f5e9] text-[#2e7d32] border-[#c8e6c9]"
                : "bg-gray-100 text-gray-600 border-gray-300"
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${connected ? "bg-[#2e7d32]" : "bg-gray-400"}`} />
            {connected ? "Live Connected" : "Sync Mode"}
          </span>

          <span className="text-[11px] text-[#0b3c5d] font-bold bg-[#e8f4fd] border border-[#bce8f1] px-2.5 py-1 rounded-[2px]">
            Room #{roomId}
          </span>
        </div>
      </div>

      {/* Main Government Mentorship Session Panel (Bounded height so page never jumps down) */}
      <div className="max-w-5xl mx-auto bg-white border border-[#bce8f1] rounded-[3px] shadow-sm overflow-hidden flex flex-col h-[540px] max-h-[68vh] relative">
        {/* Government Panel Header */}
        <div className="bg-[#5ca0d3] text-white px-4 py-2.5 flex items-center justify-between gap-2 shrink-0 border-b border-[#4a8ec2]">
          <div
            onClick={() => setShowPeerInfoModal(true)}
            className="flex items-center gap-2.5 min-w-0 cursor-pointer"
            title="View Participant Details"
          >
            <div className="w-9 h-9 rounded-[2px] bg-[#0b3c5d] text-white flex items-center justify-center font-bold text-xs shrink-0 border border-white/30">
              {peerName
                .split(" ")
                .map((n) => n[0])
                .slice(0, 2)
                .join("")
                .toUpperCase() || "SM"}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-[13.5px] font-bold truncate">{peerName}</h2>
                <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded-[2px] uppercase font-bold">
                  {peerOnline ? "Online" : "Offline"}
                </span>
              </div>
              <p className="text-[11px] text-white/90 truncate">
                {isTyping ? "Typing…" : `${peerBranch} • ${topicTitle}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowSearch(!showSearch)}
              className="p-1.5 bg-white/15 hover:bg-white/25 text-white rounded-[2px] cursor-pointer"
              title="Search Messages"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setEmailResult(null);
                setShowEmailModal(true);
              }}
              className="inline-flex items-center gap-1.5 bg-[#0b3c5d] hover:bg-[#07283f] text-white text-xs font-bold px-3 py-1.5 rounded-[2px] cursor-pointer"
              title="Send Email Alert"
            >
              <Mail className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Email Alert</span>
            </button>
          </div>
        </div>

        {/* In-Chat Search Strip */}
        {showSearch && (
          <div className="bg-[#f5f7f9] border-b border-gray-200 px-3 py-2 flex items-center gap-2 shrink-0">
            <Search className="w-4 h-4 text-gray-500 shrink-0" />
            <input
              type="text"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              placeholder="Search messages in this session…"
              className="flex-1 bg-white border border-gray-300 rounded-[2px] px-3 py-1 text-xs focus:outline-none focus:border-[#2196f3]"
            />
            {searchKeyword && (
              <span className="text-[11px] text-gray-600">{filteredMessages.length} match(es)</span>
            )}
            <button
              type="button"
              onClick={() => {
                setShowSearch(false);
                setSearchKeyword("");
              }}
              className="p-1 text-gray-500 hover:text-gray-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Messages Canvas (Scrolls independently inside container) */}
        <div
          ref={chatContainerRef}
          onClick={() => setShowAttachMenu(false)}
          className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#f8fafc]"
        >
          {/* Official SBTET Mentorship Banner */}
          <div className="bg-[#d7eff5] border border-[#bce8f1] text-[#007b99] text-[11.5px] font-semibold px-3 py-2 rounded-[2px] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>
              Official SBTET Telangana Senior Connect Session. Single tick (&check;) means sent; double blue tick (&check;&check;) confirms seen by recipient.
            </span>
          </div>

          {/* Offline Participant Alert Strip */}
          {peerUser && !peerOnline && (
            <div className="bg-white border border-[#f0ad4e] border-l-4 p-3 rounded-[2px] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-start gap-2 text-xs">
                <Mail className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-gray-800">{peerName} is currently Offline</p>
                  <p className="text-[11px] text-gray-600">
                    Send an email alert so they receive notification of your doubt session.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEmailResult(null);
                  setShowEmailModal(true);
                }}
                className="shrink-0 bg-[#0b3c5d] hover:bg-[#07283f] text-white text-xs font-bold px-3 py-1.5 rounded-[2px] flex items-center gap-1.5 cursor-pointer"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Notify via Email</span>
              </button>
            </div>
          )}

          {/* System Email / Notification Alerts */}
          {systemAlerts.map((alert) => (
            <div
              key={alert.id}
              className={`text-[11.5px] font-semibold px-3 py-2 rounded-[2px] border text-center ${
                alert.type === "success"
                  ? "bg-[#e8f5e9] border-[#c8e6c9] text-[#2e7d32]"
                  : "bg-[#fff8e1] border-[#ffe082] text-[#8d6e00]"
              }`}
            >
              {alert.text}
            </div>
          ))}

          {/* Empty State */}
          {filteredMessages.length === 0 && (
            <div className="bg-white border border-[#bce8f1] rounded-[3px] p-6 max-w-md mx-auto text-center space-y-1.5 my-4">
              <p className="text-xs font-bold text-[#0b3c5d]">No Messages Yet</p>
              <p className="text-xs text-gray-600">
                Type your academic question below or pick a quick doubt to start communicating with {peerName}.
              </p>
            </div>
          )}

          {/* Message Rows */}
          {filteredMessages.map((m, idx) => {
            const isMine = m.sender?.id === user?.id;
            const formattedTime = formatMessageTime(m);
            const isSeen = Boolean(m.isRead || m.read);

            return (
              <div
                key={m.id || idx}
                className={`flex ${isMine ? "justify-end" : "justify-start"} items-end gap-1.5 group`}
              >
                <div
                  className={`opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 mb-1 ${
                    isMine ? "order-first" : "order-last"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setReplyingTo({
                        id: m.id,
                        senderName: isMine ? "You" : m.sender?.fullName || peerName,
                        content: m.content,
                      })
                    }
                    className="p-1 bg-white border border-gray-300 rounded-[2px] text-gray-600 hover:text-[#0b3c5d] cursor-pointer"
                    title="Reply"
                  >
                    <CornerUpLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopyMessage(m.content)}
                    className="p-1 bg-white border border-gray-300 rounded-[2px] text-gray-600 hover:text-[#0b3c5d] cursor-pointer"
                    title="Copy"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div
                  className={`max-w-[85%] sm:max-w-[74%] rounded-[3px] px-3.5 py-2 text-[12.5px] leading-relaxed ${
                    isMine
                      ? "bg-[#0b3c5d] text-white"
                      : "bg-white text-gray-800 border border-[#bce8f1]"
                  }`}
                >
                  {!isMine && (
                    <p className="text-[11px] font-bold text-[#007b99] mb-0.5">
                      {m.sender?.fullName || peerName}
                    </p>
                  )}

                  <p className="whitespace-pre-wrap break-words">{m.content}</p>

                  {/* Timestamp + Honest Single/Double Read Receipt */}
                  <div
                    className={`flex items-center justify-end gap-1 mt-1 text-[10px] ${
                      isMine ? "text-cyan-100" : "text-gray-500"
                    }`}
                  >
                    <span>{formattedTime}</span>
                    {isMine && (
                      m.pending ? (
                        <Clock className="w-3 h-3 text-gray-300 animate-pulse" title="Sending…" />
                      ) : m.failed ? (
                        <AlertTriangle className="w-3 h-3 text-amber-300" title="Delivery failed" />
                      ) : isSeen ? (
                        <CheckCheck className="w-3.5 h-3.5 text-[#7de2ff]" title="Seen by receiver" />
                      ) : (
                        <Check className="w-3.5 h-3.5 text-gray-300" title="Sent (Not yet seen by receiver)" />
                      )
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {isTyping && (
            <div className="text-[11px] text-gray-500 italic px-1">{peerName} is typing…</div>
          )}
        </div>

        {/* Quick Doubts Bar */}
        <div className="bg-[#f5f7f9] border-t border-gray-200 px-3 py-1.5 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
          <span className="text-[11px] font-bold text-[#0b3c5d] whitespace-nowrap">Quick Doubts:</span>
          {QUICK_DOUBTS.map((doubt, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setDraft(doubt)}
              className="text-[11px] bg-white hover:bg-[#e8f4fd] border border-gray-300 text-gray-700 px-2.5 py-1 rounded-[2px] whitespace-nowrap cursor-pointer"
            >
              {doubt}
            </button>
          ))}
        </div>

        {/* Reply Quote Preview */}
        {replyingTo && (
          <div className="bg-[#eef5fb] border-t border-[#bce8f1] px-3 py-1.5 flex items-center justify-between gap-2 text-xs shrink-0">
            <div className="border-l-4 border-[#0b3c5d] pl-2 truncate">
              <span className="font-bold text-[#0b3c5d]">Replying to {replyingTo.senderName}: </span>
              <span className="text-gray-600">{replyingTo.content}</span>
            </div>
            <button
              type="button"
              onClick={() => setReplyingTo(null)}
              className="text-gray-500 hover:text-gray-800 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Message Input Footer (NO autoFocus so page never jumps bottom down) */}
        <div className="bg-white border-t border-gray-200 p-2.5 flex items-center gap-2 shrink-0 relative">
          {showAttachMenu && (
            <div className="absolute bottom-14 left-3 bg-white border border-gray-300 rounded-[2px] shadow-lg p-1.5 flex flex-col gap-1 z-30 min-w-[200px]">
              <button
                type="button"
                onClick={() => docInputRef.current?.click()}
                className="flex items-center gap-2 text-xs text-gray-700 hover:bg-[#f0f4f8] px-2.5 py-1.5 text-left cursor-pointer"
              >
                <FileText className="w-4 h-4 text-[#0b3c5d]" />
                <span>Attach Document (PDF)</span>
              </button>
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                className="flex items-center gap-2 text-xs text-gray-700 hover:bg-[#f0f4f8] px-2.5 py-1.5 text-left cursor-pointer"
              >
                <ImageIcon className="w-4 h-4 text-[#007b99]" />
                <span>Attach Photo / Diagram</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowAttachMenu(!showAttachMenu)}
            className="p-2 text-gray-600 hover:text-[#0b3c5d] border border-gray-300 rounded-[2px] bg-[#f8fafc] cursor-pointer"
            title="Attach File"
          >
            <Paperclip className="w-4 h-4" />
          </button>

          <form onSubmit={(e) => sendMessage(e)} className="flex-1 flex items-center gap-2">
            <input
              type="text"
              className="flex-1 bg-white border border-gray-300 rounded-[2px] px-3 py-2 text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#2196f3]"
              placeholder={`Write a message to ${peerName}…`}
              value={draft}
              onChange={handleDraftChange}
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              className="px-4 py-2 bg-[#107c41] hover:bg-[#0c6233] disabled:bg-gray-300 text-white text-xs font-bold rounded-[2px] flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send</span>
            </button>
          </form>
        </div>
      </div>

      {/* Hidden File Inputs */}
      <input type="file" ref={imageInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
      <input type="file" ref={docInputRef} onChange={handleDocumentUpload} accept=".pdf,.doc,.docx,.txt" className="hidden" />

      {/* Participant Info Modal */}
      {showPeerInfoModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-gray-300 w-full max-w-md shadow-xl rounded-[3px] overflow-hidden">
            <div className="bg-[#0b3c5d] text-white px-4 py-3 flex items-center justify-between">
              <span className="text-sm font-bold">Participant Details</span>
              <button
                type="button"
                onClick={() => setShowPeerInfoModal(false)}
                className="text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2.5 bg-[#f7fbfe] border border-[#bce8f1] p-3">
                <div>
                  <span className="text-[10px] uppercase text-gray-500 font-bold block">Name</span>
                  <span className="font-bold text-[#0b3c5d]">{peerName}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase text-gray-500 font-bold block">Status</span>
                  <span className="font-semibold">{peerOnline ? "Online" : "Offline"}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase text-gray-500 font-bold block">Branch</span>
                  <span className="font-semibold">{peerBranch}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase text-gray-500 font-bold block">College</span>
                  <span className="font-semibold">{peerCollege}</span>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowPeerInfoModal(false);
                    setEmailResult(null);
                    setShowEmailModal(true);
                  }}
                  className="px-3.5 py-1.5 bg-[#0b3c5d] text-white font-bold rounded-[2px] flex items-center gap-1.5 cursor-pointer"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Send Email Alert</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Email Notification Modal */}
      {showEmailModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-gray-300 w-full max-w-lg shadow-xl rounded-[3px] overflow-hidden">
            <div className="bg-[#0b3c5d] text-white px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-cyan-200" />
                <h3 className="text-sm font-bold">Send Mentorship Email Alert</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowEmailModal(false)}
                className="text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSendEmailNotification} className="p-4 space-y-3.5 text-xs">
              {emailResult ? (
                <div className="py-5 text-center space-y-2.5">
                  {emailResult.sent ? (
                    <CheckCircle2 className="w-10 h-10 text-[#107c41] mx-auto" />
                  ) : (
                    <AlertTriangle className="w-10 h-10 text-amber-600 mx-auto" />
                  )}
                  <h4 className="text-sm font-bold text-gray-900">
                    {emailResult.sent ? "Email Notification Sent" : "Portal Alert Saved (Email Not Sent)"}
                  </h4>
                  <p className="text-xs text-gray-700 leading-relaxed max-w-md mx-auto">
                    {emailResult.notice}
                  </p>
                  {!emailResult.sent && (
                    <button
                      type="button"
                      onClick={() => setShowEmailModal(false)}
                      className="mt-2 px-4 py-1.5 bg-[#0b3c5d] text-white text-xs font-bold rounded-[2px] cursor-pointer"
                    >
                      Close
                    </button>
                  )}
                </div>
              ) : (
                <>
                  <div className="bg-[#d7eff5] border border-[#bce8f1] text-[#007b99] p-2.5 rounded-[2px] flex items-start gap-2">
                    <Info className="w-4 h-4 shrink-0 mt-0.5" />
                    <p>
                      Dispatches an email &amp; portal notification to <strong>{peerName}</strong> with a direct session link.
                    </p>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">Subject</label>
                    <input
                      type="text"
                      value={emailSubject}
                      onChange={(e) => setEmailSubject(e.target.value)}
                      className="w-full border border-gray-300 px-3 py-2 text-xs rounded-[2px] focus:outline-none focus:border-[#2196f3]"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">Message Content</label>
                    <textarea
                      rows={5}
                      value={emailMessage}
                      onChange={(e) => setEmailMessage(e.target.value)}
                      className="w-full border border-gray-300 p-2.5 text-xs rounded-[2px] focus:outline-none focus:border-[#2196f3]"
                      required
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-2 border-t border-gray-200">
                    <button
                      type="button"
                      onClick={() => setShowEmailModal(false)}
                      className="px-4 py-1.5 border border-gray-300 text-gray-700 rounded-[2px] hover:bg-gray-50 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={emailSending}
                      className="px-4 py-1.5 bg-[#0b3c5d] hover:bg-[#07283f] text-white font-bold rounded-[2px] disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>{emailSending ? "Dispatching…" : "Dispatch Email Alert"}</span>
                    </button>
                  </div>
                </>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
