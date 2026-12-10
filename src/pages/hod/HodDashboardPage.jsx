// import { useEffect, useState } from "react";
// import { Link } from "react-router-dom";
// import api, { apiErrorMessage } from "../../api/client";
// import GovLoader from "../../components/GovLoader";
// import StatusBadge from "../../components/StatusBadge";

// export default function HodDashboardPage() {
//   const [data, setData] = useState(null);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     let isMounted = true;
//     api
//       .get("/hod/dashboard")
//       .then((res) => {
//         if (isMounted) setData(res.data);
//       })
//       .catch((err) => {
//         if (isMounted) setError(apiErrorMessage(err, "Could not load HOD department overview."));
//       });
//     return () => {
//       isMounted = false;
//     };
//   }, []);

//   if (error) {
//     return (
//       <div className="space-y-4">
//         <h1 className="font-display text-2xl font-bold text-gov-navy">Department HOD Dashboard</h1>
//         <div className="bg-red-50 border border-red-200 text-red-800 text-sm px-4 py-3 rounded-sm">
//           {error}
//         </div>
//       </div>
//     );
//   }

//   if (!data) {
//     return <GovLoader label="Loading department statistics and pending workflows…" />;
//   }

//   const {
//     totalStudentsCount,
//     detentionRiskCount,
//     pendingApprovalsCount,
//     departmentAverageAttendance,
//     detentionRisks,
//     pendingApprovals,
//   } = data;

//   return (
//     <div className="space-y-6">
//       {/* Top Banner */}
//       <div className="gov-card p-6 bg-gradient-to-r from-gov-navy via-gov-blueDark to-gov-navy text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
//         <div>
//           <div className="text-xs uppercase tracking-widest text-gov-saffron font-bold mb-1">
//             Faculty Department Control
//           </div>
//           <h1 className="font-display font-black text-2xl md:text-3xl text-white">
//             Head of Department Portal
//           </h1>
//           <p className="text-xs text-blue-100 mt-1">
//             Department roster management, student registration approvals, and exam attendance monitoring.
//           </p>
//         </div>

//         <div className="flex gap-2">
//           <Link
//             to="/hod/approvals"
//             className="gov-btn bg-gov-saffron hover:bg-amber-600 text-gov-navy font-bold text-xs px-4 py-2"
//           >
//             Review Approvals ({pendingApprovalsCount ?? 0})
//           </Link>
//           <Link
//             to="/hod/attendance"
//             className="gov-btn bg-white/10 hover:bg-white/20 text-white border border-white/30 text-xs px-3 py-2"
//           >
//             Attendance Register
//           </Link>
//         </div>
//       </div>

//       {/* Primary Metrics Grid */}
//       <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
//         <StatCard
//           label="Total Enrolled Students"
//           value={totalStudentsCount ?? 0}
//           helper="Department Roster"
//         />
//         <StatCard
//           label="Pending Registrations"
//           value={pendingApprovalsCount ?? 0}
//           warn={pendingApprovalsCount > 0}
//           helper="Requires Verification"
//           link="/hod/approvals"
//         />
//         <StatCard
//           label="Detention Risk Students"
//           value={detentionRiskCount ?? 0}
//           warn={detentionRiskCount > 0}
//           helper="Below 75% Attendance"
//           link="/hod/attendance"
//         />
//         <StatCard
//           label="Dept. Average Attendance"
//           value={departmentAverageAttendance != null ? `${departmentAverageAttendance}%` : "—"}
//           helper="Cumulative Department %"
//         />
//       </div>

//       {/* Split Roster Lists */}
//       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//         {/* Pending Student Registrations */}
//         <div className="gov-card overflow-hidden">
//           <div className="gov-title-bar">
//             <span>Pending Student Approvals</span>
//             <Link to="/hod/approvals" className="text-xs text-blue-200 hover:text-white font-normal underline">
//               View all &rarr;
//             </Link>
//           </div>
//           <div className="p-4">
//             {(!pendingApprovals || pendingApprovals.length === 0) ? (
//               <p className="text-xs text-gov-slate py-4 text-center">No student registrations pending review.</p>
//             ) : (
//               <ul className="divide-y divide-gov-border text-xs">
//                 {pendingApprovals.slice(0, 6).map((a) => (
//                   <li key={a.id} className="py-2.5 flex items-center justify-between">
//                     <div>
//                       <p className="font-semibold text-gov-ink">{a.student?.fullName || "Student"}</p>
//                       <p className="text-[11px] text-gov-slate font-mono">{a.student?.pin || a.student?.email}</p>
//                     </div>
//                     <StatusBadge status={a.status || "PENDING"} />
//                   </li>
//                 ))}
//               </ul>
//             )}
//           </div>
//         </div>

//         {/* Detention Risk Students */}
//         <div className="gov-card overflow-hidden">
//           <div className="gov-title-bar">
//             <span>Students with Low Attendance (&lt; 75%)</span>
//             <Link to="/hod/attendance" className="text-xs text-blue-200 hover:text-white font-normal underline">
//               Full Register &rarr;
//             </Link>
//           </div>
//           <div className="p-4">
//             {(!detentionRisks || detentionRisks.length === 0) ? (
//               <p className="text-xs text-gov-slate py-4 text-center">
//                 All department students currently meet the 75% examination eligibility criteria.
//               </p>
//             ) : (
//               <ul className="divide-y divide-gov-border text-xs">
//                 {detentionRisks.slice(0, 6).map((att) => (
//                   <li key={att.id} className="py-2.5 flex items-center justify-between">
//                     <div>
//                       <p className="font-mono font-bold text-gov-navy">{att.studentPin}</p>
//                       <p className="text-[11px] text-gov-slate">Exam Eligibility Cutoff</p>
//                     </div>
//                     <span className="font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded text-xs">
//                       {att.examEligibilityPercentage}%
//                     </span>
//                   </li>
//                 ))}
//               </ul>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// function StatCard({ label, value, warn = false, helper, icon, link }) {
//   const content = (
//     <div className={`gov-card p-4 flex flex-col justify-between h-full ${warn ? "border-amber-400 bg-amber-50/30" : ""}`}>
//       <div className="flex items-center justify-between mb-2">
//         <span className="text-[11px] uppercase tracking-wider text-gov-slate font-bold">{label}</span>
//         <span className="text-base">{icon}</span>
//       </div>
//       <div className={`font-display font-black text-2xl ${warn ? "text-amber-700" : "text-gov-navy"}`}>
//         {value}
//       </div>
//       {helper && <span className="text-[10px] text-gov-slate mt-1 block">{helper}</span>}
//     </div>
//   );
//   return link ? <Link to={link}>{content}</Link> : content;
// }











import { useEffect, useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { apiErrorMessage } from "../../api/client";
import GovLoader from "../../components/GovLoader";
import StatusBadge from "../../components/StatusBadge";

// Official Government Arrow Back Button
function OfficialBackButton({ to, label = "Go Back" }) {
  const navigate = useNavigate();

  const handleClick = () => {
    if (to) {
      navigate(to);
    } else {
      navigate(-1);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      title={label}
      aria-label={label}
      className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-white text-[#0f2a4a] hover:bg-[#35a5f1] hover:text-white border border-slate-200 shadow-sm transition-all duration-150 active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#35a5f1] flex-shrink-0"
    >
      <svg
        className="w-5 h-5 transition-transform"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        viewBox="0 0 24 24"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
      </svg>
    </button>
  );
}

export default function HodDashboardPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [sortField, setSortField] = useState("pin"); // 'pin' | 'attendance'

  // Branch-specific HOD Notices state
  const [branchNotices, setBranchNotices] = useState([]);
  const [noticeForm, setNoticeForm] = useState({ title: "", content: "", priority: "NORMAL", sendEmail: true });
  const [publishingNotice, setPublishingNotice] = useState(false);
  const [noticeFeedback, setNoticeFeedback] = useState("");

  // Student Support / Complaints Queue state
  const [complaints, setComplaints] = useState([]);
  const [replyTargetId, setReplyTargetId] = useState(null);
  const [replyForm, setReplyForm] = useState({ status: "UNDER_REVIEW", hodResponse: "" });
  const [savingReply, setSavingReply] = useState(false);

  const currentDate = new Date().toLocaleDateString("en-IN", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  useEffect(() => {
    let isMounted = true;
    Promise.allSettled([
      api.get("/hod/dashboard"),
      api.get("/hod/notices"),
      api.get("/hod/complaints"),
    ])
      .then(([dashRes, noticeRes, cmpRes]) => {
        if (!isMounted) return;
        if (dashRes.status === "fulfilled" && dashRes.value?.data) {
          setData(dashRes.value.data);
        } else if (dashRes.status === "rejected") {
          setError(apiErrorMessage(dashRes.reason, "Could not load HOD department overview."));
        }
        if (noticeRes.status === "fulfilled" && Array.isArray(noticeRes.value?.data)) {
          setBranchNotices(noticeRes.value.data);
        }
        if (cmpRes.status === "fulfilled" && Array.isArray(cmpRes.value?.data)) {
          setComplaints(cmpRes.value.data);
        }
      });
    return () => {
      isMounted = false;
    };
  }, []);

  async function handlePublishNotice(e) {
    e.preventDefault();
    if (!noticeForm.title.trim() || !noticeForm.content.trim()) return;
    setPublishingNotice(true);
    setNoticeFeedback("");
    try {
      const res = await api.post("/hod/notices", noticeForm);
      if (res.data) {
        setBranchNotices((prev) => [res.data, ...prev]);
        setNoticeForm({ title: "", content: "", priority: "NORMAL", sendEmail: true });
        setNoticeFeedback("Notice published exclusively to students in your branch & college.");
      }
    } catch (err) {
      setNoticeFeedback(apiErrorMessage(err, "Failed to publish branch notice."));
    } finally {
      setPublishingNotice(false);
    }
  }

  async function handleRespondComplaint(complaintId) {
    setSavingReply(true);
    try {
      const res = await api.post(`/hod/complaints/${complaintId}/respond`, replyForm);
      if (res.data) {
        setComplaints((prev) => prev.map((c) => (c.id === complaintId ? res.data : c)));
        setReplyTargetId(null);
        setReplyForm({ status: "UNDER_REVIEW", hodResponse: "" });
      }
    } catch (err) {
      setNoticeFeedback(apiErrorMessage(err, "Could not update complaint ticket."));
    } finally {
      setSavingReply(false);
    }
  }

  // Guarantee ascending sort whenever new data arrives
  const sortedDetentionRisks = useMemo(() => {
    if (!data?.detentionRisks) return [];
    return [...data.detentionRisks].sort((a, b) => {
      if (sortField === "attendance") {
        const attA = parseFloat(a.examEligibilityPercentage ?? 0);
        const attB = parseFloat(b.examEligibilityPercentage ?? 0);
        return attA - attB;
      }
      const pinA = a.studentPin || "";
      const pinB = b.studentPin || "";
      return pinA.localeCompare(pinB, undefined, { numeric: true, sensitivity: "base" });
    });
  }, [data?.detentionRisks, sortField]);

  // Guarantee pending approvals are also in ascending order
  const sortedPendingApprovals = useMemo(() => {
    if (!data?.pendingApprovals) return [];
    return [...data.pendingApprovals].sort((a, b) => {
      const pinA = a.student?.pin || a.student?.fullName || "";
      const pinB = b.student?.pin || b.student?.fullName || "";
      return pinA.localeCompare(pinB, undefined, { numeric: true, sensitivity: "base" });
    });
  }, [data?.pendingApprovals]);

  if (error) {
    return (
      <div className="max-w-7xl mx-auto space-y-4 p-4 font-sans">
        <div className="flex items-center gap-3">
          <OfficialBackButton />
          <h1 className="text-xl md:text-2xl font-bold text-[#0f2a4a]">Department HOD Dashboard</h1>
        </div>
        <div className="bg-red-50 border-l-4 border-red-600 p-4 rounded-r shadow-sm flex items-start gap-3">
          <svg className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          <div>
            <p className="text-sm font-semibold text-red-900">System Notification</p>
            <p className="text-xs text-red-700 mt-0.5">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return <GovLoader label="Authenticating and loading department statistics…" />;
  }

  const {
    totalStudentsCount,
    detentionRiskCount,
    pendingApprovalsCount,
    pendingCertificatesCount,
    departmentAverageAttendance,
  } = data;

  return (
    <div className="w-full bg-white min-h-[75vh] font-sans text-[#1f2933] pb-12">
      {/* Official TG SBTET Breadcrumb Strip */}
      <div className="w-full bg-[#e9ecef] py-2.5 px-4 sm:px-6 md:px-10 border-b border-gray-300">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#333333]">
          <div>
            <Link to="/" className="font-bold text-[#003366] hover:underline">Home</Link>
            <span className="mx-1.5 text-gray-500">/</span>
            <span>Faculty Portal</span>
            <span className="mx-1.5 text-gray-500">/</span>
            <span className="text-gray-600">HOD Dashboard</span>
          </div>
          <div className="text-[11px] font-semibold text-[#003366]">
            {currentDate}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 pt-5 space-y-6">
        {/* Main Official Government Header Banner */}
        <div className="relative overflow-hidden rounded-sm bg-gradient-to-r from-[#092240] via-[#0d3461] to-[#1C75BC] p-4 sm:p-6 text-white shadow-sm border-b-4 border-[#35a5f1]">
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <OfficialBackButton label="Return to Faculty Overview" />
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-[11px] text-sky-200 font-medium">{currentDate}</span>
                </div>
                <h1 className="font-serif text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-white">
                  Head of Department (HOD) Dashboard
                </h1>
                <p className="text-xs sm:text-sm text-sky-100/90 mt-1 max-w-2xl font-light leading-relaxed">
                  Department roster management, student registration approvals, examination attendance monitoring, and branch notices.
                </p>
              </div>
            </div>

            {/* Government Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1 lg:pt-0">
              <Link
                to="/hod/approvals"
                className="inline-flex items-center gap-1.5 bg-[#FF9933] hover:bg-[#e68524] text-[#092240] font-bold text-xs px-3.5 py-2.5 rounded-sm shadow-xs transition-colors"
              >
                <span>Review Pending ({pendingApprovalsCount ?? 0})</span>
              </Link>
              <Link
                to="/hod/certificates"
                className="inline-flex items-center gap-1.5 bg-[#2e7d32] hover:bg-[#1b5e20] text-white font-bold text-xs px-3.5 py-2.5 rounded-sm shadow-xs transition-colors"
              >
                <span>Certificate Requests ({pendingCertificatesCount ?? 0})</span>
              </Link>
              <Link
                to="/hod/attendance"
                className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs px-3.5 py-2.5 rounded-sm border border-white/30 transition-colors"
              >
                <span>Attendance Register</span>
              </Link>
            </div>
          </div>
        </div>

      {/* Primary Statutory Ledger Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border border-gray-300 bg-white divide-y lg:divide-y-0 lg:divide-x divide-gray-300">
        <GovStatCard
          label="Total Enrolled"
          value={totalStudentsCount ?? 0}
          helper="Department Roster"
          link="/hod/students"
        />
        <GovStatCard
          label="Pending Approvals"
          value={pendingApprovalsCount ?? 0}
          warn={pendingApprovalsCount > 0}
          helper="Needs Verification"
          link="/hod/approvals"
        />
        <GovStatCard
          label="Detention Risks"
          value={detentionRiskCount ?? 0}
          danger={detentionRiskCount > 0}
          helper="Below 75% Cutoff"
          link="/hod/attendance"
        />
        <GovStatCard
          label="Avg. Attendance"
          value={departmentAverageAttendance != null ? `${departmentAverageAttendance}%` : "—"}
          helper="Cumulative Progress"
        />
      </div>

      {/* Split Department Records Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Card 1: Pending Student Registrations */}
        <div className="bg-white rounded-sm border border-gray-300 overflow-hidden flex flex-col">
          {/* Header Bar */}
          <div className="bg-[#1C75BC] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2.5 text-white">
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              <span className="font-semibold text-xs sm:text-sm uppercase tracking-wide">Pending Student Approvals</span>
            </div>

            <Link
              to="/hod/approvals"
              className="inline-flex items-center gap-1 text-xs font-semibold bg-white/15 hover:bg-white/25 px-2.5 py-1 rounded-sm transition-colors text-white"
            >
              <span>View All</span>
              <span>&rarr;</span>
            </Link>
          </div>

          <div className="p-4 flex-1">
            {sortedPendingApprovals.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">No student registrations pending review.</p>
            ) : (
              <ul className="divide-y divide-slate-100 text-xs">
                {sortedPendingApprovals.slice(0, 6).map((a) => (
                  <li key={a.id} className="py-2.5 px-2 flex items-center justify-between hover:bg-slate-50/70 rounded transition-colors">
                    <div>
                      <p className="font-semibold text-slate-900">{a.student?.fullName || "Student"}</p>
                      <p className="text-[11px] text-slate-500 font-mono">{a.student?.pin || a.student?.email}</p>
                    </div>
                    <StatusBadge status={a.status || "PENDING"} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Card 2: Detention Risk Students (Clean Responsive Header) */}
        <div className="bg-white rounded-sm border border-gray-300 overflow-hidden flex flex-col">
          {/* Header Bar */}
          <div className="bg-[#003366] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-white">
            {/* Title & Count Badge */}
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm tracking-wide text-white">
                Students with Low Attendance (&lt; 75%)
              </span>
              {/* <span className="bg-rose-500/20 text-rose-300 text-[10px] font-bold px-1.5 py-0.5 rounded border border-rose-500/30">
                {/* {detentionRiskCount ?? 0} */}
              {/* </span>  */}
            </div>

            {/* Controls Group: Sort Segmented Control + Full Register Button */}
            <div className="flex items-center gap-2.5 ml-auto">
              {/* Segmented Sort Pill */}
              <div className="inline-flex items-center bg-[#07172b] p-0.5 rounded-md border border-slate-700/60 text-[11px]">
                <button
                  type="button"
                  onClick={() => setSortField("pin")}
                  className={`px-2.5 py-1 rounded transition-all font-medium ${
                    sortField === "pin"
                      ? "bg-[#35a5f1] text-white shadow-sm font-semibold"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                  title="Sort numerically by Student PIN in ascending order"
                >
                  PIN ↑
                </button>
                <button
                  type="button"
                  onClick={() => setSortField("attendance")}
                  className={`px-2.5 py-1 rounded transition-all font-medium ${
                    sortField === "attendance"
                      ? "bg-[#35a5f1] text-white shadow-sm font-semibold"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                  title="Sort by Attendance % from lowest to highest"
                >
                  % ↑
                </button>
              </div>

              {/* Full Register Link */}
              <Link
                to="/hod/attendance"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#35a5f1] hover:text-white bg-[#35a5f1]/10 hover:bg-[#35a5f1]/20 px-2.5 py-1 rounded border border-[#35a5f1]/30 transition-colors whitespace-nowrap"
              >
                <span>Full Register</span>
                <span>&rarr;</span>
              </Link>
            </div>
          </div>

          <div className="p-4 flex-1">
            {sortedDetentionRisks.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">
                All department students currently meet the 75% examination eligibility criteria.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 text-xs">
                {sortedDetentionRisks.slice(0, 6).map((att) => (
                  <li key={att.id} className="py-2.5 px-2 flex items-center justify-between hover:bg-rose-50/30 rounded transition-colors">
                    <div>
                      <p className="font-mono font-bold text-[#0f2a4a] tracking-wide" style={{fontFamily: "'Mulish', sans-serif"}}>{att.studentPin}</p>
                      <p className="text-[11px] text-slate-500">Exam Eligibility Cutoff</p>
                    </div>
                    <span className="font-mono font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded text-xs shadow-2xs" style={{fontFamily: "'Mulish', sans-serif", fontWeight: "600"}}>
                      {att.examEligibilityPercentage}%
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

      </div>

      {/* Department Notices Publisher (Strictly Branch-Scoped) + Student Complaints Support Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card 3: Branch-Exclusive HOD Notices */}
        <div className="bg-white rounded-sm border border-slate-300 shadow-gov overflow-hidden flex flex-col">
          <div className="bg-[#0b3d63] px-4 py-3 text-white flex items-center justify-between border-b-2 border-[#FF9933]">
            <span className="font-bold text-sm tracking-wide">Publish Notice (Your Branch Students Only)</span>
            <span className="text-[10px] font-mono bg-white/15 px-2 py-0.5 rounded-sm">BRANCH SCOPED</span>
          </div>
          <div className="p-4 space-y-4 text-xs">
            {noticeFeedback && (
              <div className="bg-[#eaf3fa] border-l-4 border-[#1b75bb] text-[#0b3d63] p-2.5 font-semibold">
                {noticeFeedback}
              </div>
            )}
            <form onSubmit={handlePublishNotice} className="bg-[#f4f8fc] border border-slate-200 p-3 rounded-sm space-y-2.5">
              <input
                type="text"
                required
                placeholder="Notice Title (e.g. Internal Lab Viva Schedule)"
                value={noticeForm.title}
                onChange={(e) => setNoticeForm((f) => ({ ...f, title: e.target.value }))}
                className="gov-input text-xs py-1.5"
              />
              <textarea
                rows={3}
                required
                placeholder="Full notice details for your department students..."
                value={noticeForm.content}
                onChange={(e) => setNoticeForm((f) => ({ ...f, content: e.target.value }))}
                className="gov-input text-xs py-1.5"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <select
                    value={noticeForm.priority}
                    onChange={(e) => setNoticeForm((f) => ({ ...f, priority: e.target.value }))}
                    className="gov-input text-xs py-1 w-32"
                  >
                    <option value="NORMAL">Normal</option>
                    <option value="URGENT">Urgent</option>
                    <option value="CRITICAL">Critical</option>
                  </select>
                  <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={noticeForm.sendEmail}
                      onChange={(e) => setNoticeForm((f) => ({ ...f, sendEmail: e.target.checked }))}
                    />
                    <span>Email branch students</span>
                  </label>
                </div>
                <button
                  type="submit"
                  disabled={publishingNotice}
                  className="bg-[#0b3d63] hover:bg-[#1b75bb] text-white font-bold px-3.5 py-1.5 rounded-sm cursor-pointer disabled:opacity-60"
                >
                  {publishingNotice ? "Publishing…" : "Publish Branch Notice"}
                </button>
              </div>
            </form>

            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                Recent Branch Notices ({branchNotices.length})
              </h3>
              {branchNotices.length === 0 ? (
                <p className="text-slate-500 text-center py-4">No branch notices published yet.</p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {branchNotices.slice(0, 5).map((n) => (
                    <li key={n.id} className="py-2">
                      <p className="font-bold text-[#0f2a4a]">{n.title}</p>
                      <p className="text-[11px] text-slate-600 line-clamp-2">{n.content}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* Card 4: Student Complaints & Grievance Queue */}
        <div className="bg-white rounded-sm border border-slate-300 shadow-gov overflow-hidden flex flex-col">
          <div className="bg-[#092240] px-4 py-3 text-white flex items-center justify-between border-b-2 border-[#35a5f1]">
            <span className="font-bold text-sm tracking-wide">
              Student Support &amp; Complaints ({complaints.length})
            </span>
            <span className="text-[10px] font-mono bg-[#FF9933] text-[#092240] font-bold px-2 py-0.5 rounded-sm">
              {complaints.filter((c) => !["RESOLVED", "REJECTED"].includes(c.status)).length} OPEN
            </span>
          </div>
          <div className="p-4 flex-1 text-xs">
            {complaints.length === 0 ? (
              <p className="text-slate-500 py-8 text-center">No student complaints filed in your department.</p>
            ) : (
              <div className="space-y-3">
                {complaints.slice(0, 6).map((c) => (
                  <div key={c.id} className="border border-slate-200 rounded-sm p-3 bg-[#f4f8fc]/50 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono font-bold text-[#0b3d63]">
                        {c.ticketNumber} • {c.studentPin}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-sm bg-white border border-slate-300">
                        {c.status}
                      </span>
                    </div>
                    <p className="font-bold text-[#0f2a4a]">{c.subject}</p>
                    <p className="text-[11px] text-slate-700">{c.description}</p>
                    {c.hodResponse && (
                      <p className="text-[11px] text-[#2e7d32] font-semibold">HOD Reply: {c.hodResponse}</p>
                    )}

                    {replyTargetId === c.id ? (
                      <div className="pt-2 space-y-2 border-t border-slate-200">
                        <div className="flex gap-2">
                          <select
                            value={replyForm.status}
                            onChange={(e) => setReplyForm((f) => ({ ...f, status: e.target.value }))}
                            className="gov-input text-xs py-1 w-40"
                          >
                            <option value="UNDER_REVIEW">Under Review</option>
                            <option value="ACTION_REQUIRED">Action Required</option>
                            <option value="RESOLVED">Resolved</option>
                            <option value="REJECTED">Rejected</option>
                          </select>
                          <input
                            type="text"
                            placeholder="Resolution remarks to email student…"
                            value={replyForm.hodResponse}
                            onChange={(e) => setReplyForm((f) => ({ ...f, hodResponse: e.target.value }))}
                            className="gov-input text-xs py-1 flex-1"
                          />
                        </div>
                        <div className="flex gap-2 justify-end">
                          <button
                            type="button"
                            onClick={() => setReplyTargetId(null)}
                            className="px-2.5 py-1 border border-slate-300 rounded-sm cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={savingReply}
                            onClick={() => handleRespondComplaint(c.id)}
                            className="px-3 py-1 bg-[#2e7d32] text-white font-bold rounded-sm cursor-pointer disabled:opacity-60"
                          >
                            {savingReply ? "Sending…" : "Save & Notify Student"}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setReplyTargetId(c.id);
                            setReplyForm({
                              status: c.status === "SUBMITTED" ? "UNDER_REVIEW" : c.status,
                              hodResponse: c.hodResponse || "",
                            });
                          }}
                          className="text-[11px] font-bold text-[#1b75bb] hover:underline cursor-pointer"
                        >
                          Update Status / Respond &rarr;
                        </button>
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

function GovStatCard({ label, value, warn = false, danger = false, helper, link }) {
  const valueColor = danger ? "text-[#b91c1c]" : warn ? "text-[#b45309]" : "text-[#003366]";

  const content = (
    <div className="p-3.5 sm:p-4 flex flex-col justify-between h-full hover:bg-[#f8fafc] transition-colors">
      <span className="text-[11px] uppercase tracking-wide text-gray-600 font-bold mb-1 truncate">{label}</span>
      <span className={`text-xl sm:text-2xl font-bold tracking-tight my-0.5 ${valueColor}`}>{value}</span>
      {helper && <span className="text-[11px] text-gray-500 mt-0.5 truncate">{helper}</span>}
    </div>
  );

  return link ? <Link to={link}>{content}</Link> : content;
}
