import { useEffect, useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  Mail,
  CheckCircle2,
  ArrowRight,
  GraduationCap,
  X,
  Info,
  Plus,
  MessageSquare,
  Building2,
  AlertTriangle,
} from "lucide-react";
import api, { apiErrorMessage } from "../../api/client";
import GovLoader from "../../components/GovLoader";
import { useAuth } from "../../context/AuthContext";
import { usePresence } from "../../context/PresenceContext";
import usePolling from "../../hooks/usePolling";

export default function SeniorsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isUserOnline, refreshPresence } = usePresence();

  const [mentors, setMentors] = useState(null);
  const [rooms, setRooms] = useState(null);
  const [error, setError] = useState("");
  const [startingId, setStartingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all"); // 'all' | 'online' | 'active' | 'offline'

  // Offline Email Modal State
  const [selectedOfflineMentor, setSelectedOfflineMentor] = useState(null);
  const [emailSubject, setEmailSubject] = useState("");
  const [emailMessage, setEmailMessage] = useState("");
  const [emailSending, setEmailSending] = useState(false);
  const [emailResult, setEmailResult] = useState(null); // { sent: boolean, notice: string, recipient: string }

  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [newChatTopic, setNewChatTopic] = useState("");

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    document.title = "Senior Connect Mentorship | SBTET Telangana Portal";
  }, []);

  useEffect(() => {
    let isMounted = true;
    Promise.all([api.get("/seniors/mentors"), api.get("/seniors/chat/rooms")])
      .then(([mentorsRes, roomsRes]) => {
        if (!isMounted) return;
        setMentors(Array.isArray(mentorsRes.data) ? mentorsRes.data : []);
        setRooms(Array.isArray(roomsRes.data) ? roomsRes.data : []);
      })
      .catch((err) => {
        if (isMounted) {
          setError(apiErrorMessage(err, "Could not load Senior Connect directory."));
        }
      });
    return () => {
      isMounted = false;
    };
  }, []);

  usePolling(
    async () => {
      if (document.hidden) return;
      try {
        const [mentorsRes, roomsRes] = await Promise.all([
          api.get("/seniors/mentors"),
          api.get("/seniors/chat/rooms"),
        ]);
        if (Array.isArray(mentorsRes.data)) setMentors(mentorsRes.data);
        if (Array.isArray(roomsRes.data)) setRooms(roomsRes.data);
      } catch {
        // silent background poll
      }
    },
    5000
  );

  async function handleOpenChat(mentorUserId, existingRoomId = null) {
    if (existingRoomId) {
      navigate(`/student/seniors/chat/${existingRoomId}`);
      return;
    }

    setStartingId(mentorUserId);
    try {
      const res = await api.post("/seniors/chat/start", {
        mentorId: mentorUserId,
        topic: newChatTopic.trim() || "General Guidance & Career Advice",
      });
      setShowNewChatModal(false);
      setNewChatTopic("");
      navigate(`/student/seniors/chat/${res.data.id}`);
    } catch (err) {
      setError(apiErrorMessage(err, "Could not start mentorship session with this senior."));
    } finally {
      setStartingId(null);
    }
  }

  function openOfflineEmailModal(mentor, e) {
    if (e) e.stopPropagation();
    setSelectedOfflineMentor(mentor);
    setEmailResult(null);
    const mentorName = mentor.user?.fullName || mentor.fullName || "Senior Mentor";
    const studentName = user?.fullName || "Polytechnic Student";
    const studentPin = user?.pin || user?.username || "SBTET Student";

    setEmailSubject("PolyConnect SBTET: Mentorship & Doubt Session Request");
    setEmailMessage(
      `Respected ${mentorName},\n\n` +
      `Student ${studentName} (PIN: ${studentPin}) has requested an academic doubt-solving session on PolyConnect Senior Connect regarding "${newChatTopic || "ECET / Subject Mentorship"}".\n\n` +
      `Since you are currently offline, please log in to PolyConnect at your convenience to respond.\n\n` +
      `Portal: ${window.location.origin}/login\n\n` +
      `Regards,\nPolyConnect Mentorship Cell\nState Board of Technical Education & Training (SBTET)`
    );
  }

  async function sendOfflineEmail(e) {
    e.preventDefault();
    setEmailSending(true);
    setEmailResult(null);
    const mentorUserId = selectedOfflineMentor?.user?.id || selectedOfflineMentor?.id;
    const mentorEmail = selectedOfflineMentor?.user?.email || selectedOfflineMentor?.email || "";

    try {
      const res = await api.post(`/seniors/mentors/${mentorUserId}/notify-offline`, {
        subject: emailSubject,
        message: emailMessage,
        recipientEmail: mentorEmail,
      });
      const data = res?.data || {};
      const wasSent = Boolean(data.emailSent);
      setEmailResult({
        sent: wasSent,
        recipient: data.recipient || mentorEmail,
        notice: wasSent
          ? `Official email notification delivered to ${data.recipient || mentorEmail}.`
          : data.notice || "Portal notification saved, but email delivery failed (check backend mail settings).",
      });
      if (wasSent) {
        setTimeout(() => {
          setSelectedOfflineMentor(null);
          setEmailResult(null);
        }, 2000);
      }
    } catch (err) {
      setEmailResult({
        sent: false,
        recipient: mentorEmail,
        notice: apiErrorMessage(err, "Could not send notification request to server."),
      });
    } finally {
      setEmailSending(false);
    }
  }

  function isFinalYearSenior(userObj, mentorProfile) {
    const sem = (
      mentorProfile?.semester ||
      userObj?.currentSemester ||
      userObj?.semester ||
      ""
    )
      .toString()
      .trim()
      .toUpperCase();

    if (sem) {
      if (
        sem === "1" || sem === "2" || sem === "3" || sem === "4" ||
        sem.startsWith("1") || sem.startsWith("2") || sem.startsWith("3") || sem.startsWith("4")
      ) {
        return false;
      }
      if (sem.includes("5") || sem.includes("6")) {
        return true;
      }
    }

    const desig = (mentorProfile?.designation || userObj?.designation || "").toLowerCase();
    const bio = (mentorProfile?.bio || "").toLowerCase();
    const fullText = `${desig} ${bio}`;

    if (
      fullText.includes("1st sem") || fullText.includes("2nd sem") ||
      fullText.includes("3rd sem") || fullText.includes("4th sem")
    ) {
      return false;
    }
    if (
      fullText.includes("final") || fullText.includes("5th") || fullText.includes("6th") ||
      userObj?.role === "ALUMNI" || mentorProfile?.ecetRank
    ) {
      return true;
    }

    const pin = userObj?.pin || userObj?.username || "";
    const match = pin.match(/^(\d{2})\d{3}-[A-Z0-9]+-\d+/i);
    if (match) {
      const admYear = parseInt(match[1], 10);
      if (admYear <= 23) return true;
      if (admYear >= 24) return false;
    }
    return true;
  }

  function resolveBranchName(userObj, mentorProfile) {
    const b =
      userObj?.branch?.name ||
      userObj?.branchName ||
      mentorProfile?.branchName ||
      mentorProfile?.branch?.name;
    if (b) return b;
    const code = userObj?.branch?.code || "";
    if (code === "CS") return "Computer Engineering (CS)";
    if (code === "EC") return "Electronics & Communication (EC)";
    if (code === "EE") return "Electrical & Electronics (EE)";
    if (code === "ME") return "Mechanical Engineering (ME)";
    if (code === "CE") return "Civil Engineering (CE)";
    if (code === "AI") return "AI & Machine Learning (AI)";
    return "Polytechnic Engineering";
  }

  function resolveCollegeName(userObj, mentorProfile) {
    return (
      userObj?.college?.name ||
      userObj?.collegeName ||
      mentorProfile?.collegeName ||
      mentorProfile?.currentCompanyOrCollege ||
      "Government Polytechnic"
    );
  }

  const currentUserSem = String(user?.currentSemester || user?.semester || "").toUpperCase();
  const isCurrentUserFinalYear =
    currentUserSem.includes("5") || currentUserSem.includes("6");
  const userBranchLabel = resolveBranchName(user, null);

  function extractBranchInfo(userObj, profileObj = null) {
    const id = userObj?.branch?.id ?? profileObj?.branch?.id ?? null;
    let code = (
      userObj?.branch?.code ||
      profileObj?.branch?.code ||
      ""
    )
      .toString()
      .trim()
      .toUpperCase();
    if (!code) {
      const pinOrUser = String(userObj?.pin || userObj?.username || "").trim();
      const match = pinOrUser.match(/^\d{5}-([A-Z0-9]+)-\d+$/i);
      if (match) code = match[1].toUpperCase();
    }
    const name = (
      userObj?.branch?.name ||
      userObj?.branchName ||
      profileObj?.branchName ||
      profileObj?.branch?.name ||
      ""
    )
      .toString()
      .trim()
      .toLowerCase();
    return { id, code, name };
  }

  function isSameUserBranch(otherUser, profileObj = null) {
    const req = extractBranchInfo(user, null);
    if (!req.id && !req.code && !req.name) return true;
    const cand = extractBranchInfo(otherUser, profileObj);
    if (req.id != null && cand.id != null) return String(req.id) === String(cand.id);
    if (req.code && cand.code) return req.code === cand.code;
    if (req.name && cand.name) return req.name === cand.name;
    return false;
  }

  function resolveSemesterDisplay(userObj, mentorProfile) {
    const sem = (
      mentorProfile?.semester ||
      userObj?.currentSemester ||
      userObj?.semester ||
      ""
    )
      .toString()
      .toUpperCase();
    if (sem.includes("6")) return "6th Sem (Final Year)";
    if (sem.includes("5")) return "5th Sem (Final Year)";
    if (sem.includes("4")) return "4th Sem";
    if (sem.includes("3")) return "3rd Sem";
    if (sem.includes("2")) return "2nd Sem";
    if (sem.includes("1")) return "1st Sem";
    if (String(userObj?.role || "").toUpperCase() === "ALUMNI") return "Alumni Mentor";
    return "Student";
  }

  const unifiedChats = useMemo(() => {
    if (!mentors || !rooms) return [];
    const list = [];
    const processedUserIds = new Set();

    rooms.forEach((r) => {
      const otherUser = r.mentor?.id === user?.id ? r.student : r.mentor;
      if (!otherUser) return;
      const mentorProfile = mentors.find((m) => m.user?.id === otherUser.id);
      if (!isSameUserBranch(otherUser, mentorProfile)) return;
      const otherIsFinalYearOrAlumni = isFinalYearSenior(otherUser, mentorProfile);
      const otherIsAlumni = String(otherUser?.role || "").toUpperCase() === "ALUMNI";
      if (isCurrentUserFinalYear && otherIsFinalYearOrAlumni && !otherIsAlumni) return;
      if (!isCurrentUserFinalYear && !otherIsFinalYearOrAlumni) return;

      processedUserIds.add(otherUser.id);
      const branchName = resolveBranchName(otherUser, mentorProfile);
      const collegeName = resolveCollegeName(otherUser, mentorProfile);

      list.push({
        id: `room-${r.id}`,
        roomId: r.id,
        userId: otherUser.id,
        user: otherUser,
        fullName: otherUser.fullName || (otherIsFinalYearOrAlumni ? "Senior Mentor" : "Junior Student"),
        collegeName,
        branchName,
        semesterDisplay: resolveSemesterDisplay(otherUser, mentorProfile),
        skills: mentorProfile?.skills || `${branchName} • ECET Guidance`,
        topic: r.topic || "Academic Mentorship Session",
        hasActiveRoom: true,
        isOnline: isUserOnline(otherUser.id),
        mentorProfile: mentorProfile || { user: otherUser },
      });
    });

    mentors.forEach((m) => {
      const u = m.user;
      if (!u || processedUserIds.has(u.id)) return;
      if (u.id === user?.id) return;
      if (!isSameUserBranch(u, m)) return;
      const isAlumni = String(u?.role || "").toUpperCase() === "ALUMNI";
      const isSeniorEntry = isFinalYearSenior(u, m);
      if (isCurrentUserFinalYear) {
        // 5th & 6th sem students see 1st-4th sem juniors & alumni of their branch only (no 5th/6th sem peers)
        if (isSeniorEntry && !isAlumni) return;
      } else {
        // Below 5th & 6th sem students see 5th & 6th sem seniors & alumni of their branch only
        if (!isSeniorEntry) return;
      }

      processedUserIds.add(u.id);
      const branchName = resolveBranchName(u, m);
      const collegeName = resolveCollegeName(u, m);

      list.push({
        id: `mentor-${m.id}`,
        roomId: null,
        userId: u.id,
        user: u,
        fullName: u.fullName || (isCurrentUserFinalYear && !isAlumni ? "Junior Student" : "Senior Mentor"),
        collegeName,
        branchName,
        semesterDisplay: resolveSemesterDisplay(u, m),
        skills: m.skills || `${branchName} • ECET & Subject Guidance`,
        topic: m.skills ? `Mentoring: ${m.skills}` : "Available for Academic Mentorship",
        hasActiveRoom: false,
        isOnline: isUserOnline(u.id),
        mentorProfile: m,
      });
    });

    return list;
  }, [mentors, rooms, user, isCurrentUserFinalYear, isUserOnline]);

  const filteredChats = useMemo(() => {
    return unifiedChats.filter((item) => {
      if (activeFilter === "online" && !item.isOnline) return false;
      if (activeFilter === "offline" && item.isOnline) return false;
      if (activeFilter === "active" && !item.hasActiveRoom) return false;

      if (!searchQuery.trim()) return true;
      const query = searchQuery.toLowerCase();
      return (
        (item.fullName || "").toLowerCase().includes(query) ||
        (item.collegeName || "").toLowerCase().includes(query) ||
        (item.branchName || "").toLowerCase().includes(query) ||
        (item.skills || "").toLowerCase().includes(query) ||
        (item.topic || "").toLowerCase().includes(query)
      );
    });
  }, [unifiedChats, activeFilter, searchQuery]);

  if (error && (!mentors || !rooms)) {
    return (
      <div className="space-y-4 max-w-5xl mx-auto p-4" style={{ fontFamily: "'Mulish', sans-serif" }}>
        <h1 className="text-xl font-bold text-[#1a365d]">Senior Connect — Mentorship Directory</h1>
        <div className="bg-red-50 border border-red-300 text-red-800 text-xs px-4 py-3 rounded-[2px]">
          {error}
        </div>
      </div>
    );
  }

  if (!mentors || !rooms) {
    return <GovLoader label="Loading verified SBTET Senior Mentors directory…" />;
  }

  return (
    <div style={{ fontFamily: "'Mulish', sans-serif" }} className="space-y-4 pb-12 text-gray-800">
      {/* Government Breadcrumb Bar */}
      <div
        className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen bg-[#d8dadc] border-b border-[#cbd5e1] h-[34px] flex items-center mb-4 -mt-2"
        style={{ boxSizing: "border-box" }}
      >
        <div className="max-w-7xl w-full mx-auto px-3 sm:px-4 md:px-6 flex items-center gap-2 text-[13px] text-black font-semibold">
          <Link to="/" className="hover:text-[#003366]" style={{ color: "black", fontSize: "14px" }}>
            Home
          </Link>
          <span className="text-gray-500 font-normal">/</span>
          <span className="text-gray-700 font-normal" style={{ fontSize: "14px" }}>
            Student Services
          </span>
          <span className="text-gray-500 font-normal">/</span>
          <span className="font-bold" style={{ color: "black", fontSize: "14px" }}>
            Senior Connect
          </span>
        </div>
      </div>

      {/* Section Heading */}
      <div className="flex items-center justify-between flex-wrap gap-3 pt-1 max-w-5xl mx-auto">
        <div className="flex items-center gap-2.5">
          <div className="w-1.5 h-6 bg-[#2e7d32] rounded-xs shrink-0" />
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#1a365d] tracking-tight leading-tight">
              Senior Connect — Mentorship Directory
            </h1>
            <p className="text-xs text-gray-600">
              Official 1-on-1 academic mentorship with Final Year (5th &amp; 6th Sem) Seniors &amp; Alumni
            </p>
          </div>
        </div>

        {!isCurrentUserFinalYear && (
          <button
            type="button"
            onClick={() => setShowNewChatModal(true)}
            className="bg-[#107c41] hover:bg-[#0c6233] text-white text-xs font-bold px-3.5 py-2 rounded-[2px] flex items-center gap-1.5 shadow-2xs cursor-pointer uppercase tracking-wide"
          >
            <Plus className="w-4 h-4" />
            <span>New Mentorship Topic</span>
          </button>
        )}
      </div>

      {isCurrentUserFinalYear && (
        <div className="max-w-5xl mx-auto mb-3 bg-[#eef6fc] border border-[#bce8f1] border-l-4 border-l-[#0f4c81] rounded-[2px] px-4 py-2.5 text-xs text-[#0b3960]">
          <span className="font-bold uppercase tracking-wide text-[#0f4c81]">
            Senior Mentor Mode (5th / 6th Sem • {userBranchLabel}):{" "}
          </span>
          <span>
            Showing 1st–4th semester students and incoming sessions from your branch only. 5th &amp; 6th semester peers cannot connect with each other; juniors initiate doubt sessions.
          </span>
        </div>
      )}

      {/* Main Directory Container */}
      <div className="max-w-5xl mx-auto bg-white border border-[#bce8f1] rounded-[3px] shadow-xs overflow-hidden">
        {/* Government Blue Panel Bar */}
        <div className="bg-[#5ca0d3] text-white px-4 py-2.5 flex items-center justify-between gap-2 border-b border-[#4a8ec2]">
          <span className="text-[13px] font-bold uppercase tracking-wide">
            {isCurrentUserFinalYear
              ? `${userBranchLabel} — Students & Doubt Sessions (${filteredChats.length})`
              : `Verified Senior Mentors — ${userBranchLabel} (${filteredChats.length})`}
          </span>
          <button
            type="button"
            onClick={refreshPresence}
            className="text-[11px] bg-white/15 hover:bg-white/25 text-white px-2.5 py-1 rounded-[2px] border border-white/30 cursor-pointer flex items-center gap-1.5"
          >
            <span className={`w-2 h-2 rounded-full ${isUserOnline(user?.id) ? "bg-emerald-300" : "bg-gray-300"}`} />
            <span>{isUserOnline(user?.id) ? "Live Portal Connected" : "Refresh Status"}</span>
          </button>
        </div>

        {/* Search & Filter Strip */}
        <div className="p-3.5 bg-[#f7fbfe] border-b border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search mentor by name, branch, college, or subject..."
              className="w-full bg-white border border-gray-300 rounded-[2px] pl-9 pr-8 py-1.5 text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#2196f3]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: "all", label: "All Mentors", count: unifiedChats.length },
              { id: "online", label: "Online", count: unifiedChats.filter((c) => c.isOnline).length },
              { id: "active", label: "Active Sessions", count: rooms.length },
              { id: "offline", label: "Offline", count: unifiedChats.filter((c) => !c.isOnline).length },
            ].map((tab) => {
              const isActive = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveFilter(tab.id)}
                  className={`text-xs px-3 py-1 rounded-[2px] border cursor-pointer transition-colors ${
                    isActive
                      ? "bg-[#2196f3] text-white border-[#2196f3] font-bold"
                      : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50 font-medium"
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Directory Rows */}
        <div className="divide-y divide-gray-200 bg-white">
          {filteredChats.length === 0 ? (
            <div className="p-10 text-center space-y-2 text-gray-500 text-xs">
              <MessageSquare className="w-8 h-8 text-gray-300 mx-auto" />
              <p className="font-semibold text-gray-700">
                {isCurrentUserFinalYear
                  ? "No incoming doubt sessions from 1st–4th semester juniors yet."
                  : "No mentors matched your current filter."}
              </p>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="text-[#007b99] font-semibold hover:underline cursor-pointer"
                >
                  Clear Search Filter
                </button>
              )}
            </div>
          ) : (
            filteredChats.map((item) => {
              const initials =
                item.fullName
                  .split(" ")
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join("")
                  .toUpperCase() || "SM";

              return (
                <div
                  key={item.id}
                  className="px-4 py-3.5 hover:bg-[#f5faff] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-[3px] bg-[#0b3c5d] text-white flex items-center justify-center text-xs font-bold shrink-0 border border-[#07283f]">
                      {initials}
                    </div>

                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center flex-wrap gap-2">
                        <h2 className="text-[14px] font-bold text-[#0b3c5d] truncate">
                          {item.fullName}
                        </h2>
                        <span className="text-[10.5px] font-semibold px-2 py-0.5 bg-[#e8f4fd] text-[#0b3c5d] border border-[#b8daff] rounded-[2px]">
                          {item.semesterDisplay}
                        </span>
                        <span
                          className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-[2px] border inline-flex items-center gap-1 ${
                            item.isOnline
                              ? "bg-[#e8f5e9] text-[#2e7d32] border-[#c8e6c9]"
                              : "bg-gray-100 text-gray-600 border-gray-300"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              item.isOnline ? "bg-[#2e7d32]" : "bg-gray-400"
                            }`}
                          />
                          {item.isOnline ? "Online" : "Offline"}
                        </span>
                      </div>

                      <div className="flex items-center flex-wrap gap-x-3 gap-y-1 text-xs text-gray-700">
                        <span className="inline-flex items-center gap-1 font-medium">
                          <GraduationCap className="w-3.5 h-3.5 text-[#007b99]" />
                          {item.branchName}
                        </span>
                        <span className="inline-flex items-center gap-1 text-gray-600">
                          <Building2 className="w-3.5 h-3.5 text-gray-400" />
                          {item.collegeName}
                        </span>
                      </div>

                      <p className="text-[12px] text-gray-600 truncate">
                        {item.hasActiveRoom
                          ? `Session #${item.roomId}: ${item.topic}`
                          : item.skills}
                      </p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2 shrink-0 sm:ml-4">
                    {isCurrentUserFinalYear &&
                    !item.hasActiveRoom &&
                    String(item.user?.role || "").toUpperCase() !== "ALUMNI" ? (
                      <span
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-gray-100 text-gray-600 border border-gray-300 rounded-[2px]"
                        title="Only below 5th/6th semester juniors can initiate doubt connections with 5th/6th semester seniors"
                      >
                        Awaiting Junior Request
                      </span>
                    ) : (
                      <>
                        {!item.isOnline && (
                          <button
                            type="button"
                            onClick={(e) => openOfflineEmailModal(item.mentorProfile || item, e)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white hover:bg-[#f0f4f8] text-[#0b3c5d] border border-[#0b3c5d] rounded-[2px] cursor-pointer"
                            title="Send Doubt Session Email Alert"
                          >
                            <Mail className="w-3.5 h-3.5" />
                            <span>Email Alert</span>
                          </button>
                        )}

                        <button
                          type="button"
                          disabled={startingId === item.userId}
                          onClick={() => handleOpenChat(item.userId, item.roomId)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold bg-[#107c41] hover:bg-[#0c6233] text-white rounded-[2px] cursor-pointer disabled:opacity-50"
                        >
                          <span>{startingId === item.userId ? "Opening…" : item.hasActiveRoom ? `Open Session #${item.roomId}` : "Start Session"}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Topic Setup Modal */}
      {showNewChatModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-gray-300 w-full max-w-md shadow-xl rounded-[3px] overflow-hidden">
            <div className="bg-[#0b3c5d] text-white px-4 py-3 flex items-center justify-between">
              <span className="text-sm font-bold">Set Default Doubt Topic</span>
              <button
                type="button"
                onClick={() => setShowNewChatModal(false)}
                className="text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-3 text-xs">
              <label className="block font-semibold text-gray-700">
                Enter your doubt topic (applied when opening a new mentor session):
              </label>
              <input
                type="text"
                value={newChatTopic}
                onChange={(e) => setNewChatTopic(e.target.value)}
                placeholder="e.g. ECET Preparation, C-24 Viva / Lab Prep"
                className="w-full border border-gray-300 px-3 py-2 text-xs rounded-[2px] focus:outline-none focus:border-[#2196f3]"
              />
              <div className="flex justify-end gap-2 pt-2 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setShowNewChatModal(false)}
                  className="px-4 py-1.5 text-xs bg-[#107c41] text-white font-bold rounded-[2px] cursor-pointer"
                >
                  Save &amp; Select Mentor
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Offline Email Modal */}
      {selectedOfflineMentor && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-gray-300 w-full max-w-lg shadow-xl rounded-[3px] overflow-hidden">
            <div className="bg-[#0b3c5d] text-white px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-cyan-200" />
                <h3 className="text-sm font-bold">Send Doubt Session Email Alert</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOfflineMentor(null)}
                className="text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={sendOfflineEmail} className="p-4 space-y-3.5 text-xs">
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
                      onClick={() => setSelectedOfflineMentor(null)}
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
                      Sends an official portal notification &amp; email alert to{" "}
                      <strong>{selectedOfflineMentor.user?.fullName || selectedOfflineMentor.fullName}</strong>.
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
                    <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">Message</label>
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
                      onClick={() => setSelectedOfflineMentor(null)}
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
                      <span>{emailSending ? "Sending…" : "Send Email Alert"}</span>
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
