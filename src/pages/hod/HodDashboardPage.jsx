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
  const [showAllComplaints, setShowAllComplaints] = useState(false);
  const [showAllNotices, setShowAllNotices] = useState(false);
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
      <div className="max-w-[1280px] mx-auto space-y-4 p-4" style={{ fontFamily: "'Mulish', Arial, sans-serif" }}>
        <div className="flex items-center gap-3">
          <OfficialBackButton />
          <h1 className="text-xl md:text-2xl font-bold text-[#003366]">Department HOD Dashboard</h1>
        </div>
        <div className="bg-red-50 border-l-4 border-red-600 p-4 flex items-start gap-3">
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

  const openComplaints = complaints.filter((c) => !["RESOLVED", "REJECTED"].includes(c.status));
  const resolvedComplaintsCount = complaints.filter((c) => c.status === "RESOLVED").length;
  const visibleComplaints = showAllComplaints ? complaints : openComplaints;
  const visibleNotices = showAllNotices ? branchNotices : branchNotices.slice(0, 3);

  return (
    <div
      className="w-full bg-white min-h-[75vh] text-[#222222] pb-12"
      style={{ fontFamily: "'Mulish', Arial, sans-serif" }}
    >
      {/* Official TG SBTET Breadcrumb Strip */}
      <div className="w-full bg-[#e9ecef] py-2.5 px-4 sm:px-6 md:px-10 border-b border-gray-300">
        <div className="max-w-[1280px] mx-auto flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#333333]">
          <div>
            <Link to="/" className="font-bold text-[#003366] hover:underline">Home</Link>
            <span className="mx-1.5 text-gray-500">/</span>
            <span>Faculty Portal</span>
            <span className="mx-1.5 text-gray-500">/</span>
            <span className="text-gray-600">HOD Dashboard</span>
          </div>
          <div className="text-[11px] font-bold text-[#003366]">
            {currentDate}
          </div>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 md:px-10 pt-5 space-y-6">
        {/* Main Official Government Header Banner */}
        <div className="relative overflow-hidden bg-gradient-to-r from-[#092240] via-[#0d3461] to-[#1C75BC] p-4 sm:p-6 text-white border-b-4 border-[#35a5f1]">
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <OfficialBackButton label="Return to Faculty Overview" />
              <div>
                <div className="text-[11px] text-sky-200 font-semibold uppercase tracking-wide mb-1">
                  State Board of Technical Education &amp; Training, Telangana
                </div>
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-white">
                  Head of Department (HOD) Dashboard
                </h1>
                <p className="text-xs sm:text-sm text-sky-100/90 mt-1 max-w-2xl leading-relaxed">
                  Department roster management, student registration approvals, examination attendance monitoring, and branch notices.
                </p>
              </div>
            </div>

            {/* Government Action Buttons */}
            <div className="flex flex-wrap items-center gap-2 pt-1 lg:pt-0">
              <Link
                to="/hod/approvals"
                className="inline-flex items-center gap-1.5 bg-[#FF9933] hover:bg-[#e68524] text-[#092240] font-bold text-xs px-3.5 py-2 uppercase"
              >
                <span>Review Pending ({pendingApprovalsCount ?? 0})</span>
              </Link>
              <Link
                to="/hod/certificates"
                className="inline-flex items-center gap-1.5 bg-[#2e7d32] hover:bg-[#1b5e20] text-white font-bold text-xs px-3.5 py-2 uppercase"
              >
                <span>Certificate Requests ({pendingCertificatesCount ?? 0})</span>
              </Link>
              <Link
                to="/hod/attendance"
                className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs px-3.5 py-2 border border-white/30 uppercase"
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
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Card 1: Pending Student Registrations */}
        <div className="bg-white border border-gray-300 overflow-hidden flex flex-col">
          <div className="bg-[#1C75BC] px-3.5 py-2 flex items-center justify-between gap-2 text-white">
            <span className="font-bold text-xs uppercase tracking-wide">Pending Student Approvals</span>
            <Link
              to="/hod/approvals"
              className="text-[11px] font-bold bg-white/15 hover:bg-white/25 px-2.5 py-0.5 text-white uppercase"
            >
              View All &rarr;
            </Link>
          </div>

          <div className="flex-1">
            {sortedPendingApprovals.length === 0 ? (
              <p className="text-xs text-gray-600 py-8 text-center">No student registrations pending review.</p>
            ) : (
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="bg-[#f5f5f5] text-[#333333] border-b border-gray-300">
                    <th className="px-3 py-2 text-left border-r border-gray-300 font-bold uppercase">PIN / Email</th>
                    <th className="px-3 py-2 text-left border-r border-gray-300 font-bold uppercase">Student Name</th>
                    <th className="px-3 py-2 text-center font-bold uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {sortedPendingApprovals.slice(0, 6).map((a) => (
                    <tr key={a.id} className="hover:bg-[#f9fbfd]">
                      <td className="px-3 py-2 border-r border-gray-200 font-bold text-[#003366]">
                        {a.student?.pin || a.student?.email || "—"}
                      </td>
                      <td className="px-3 py-2 border-r border-gray-200 font-semibold text-[#222222]">
                        {a.student?.fullName || "Student"}
                      </td>
                      <td className="px-3 py-2 text-center">
                        <StatusBadge status={a.status || "PENDING"} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Card 2: Detention Risk Students */}
        <div className="bg-white border border-gray-300 overflow-hidden flex flex-col">
          <div className="bg-[#003366] px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-white">
            <span className="font-bold text-xs uppercase tracking-wide text-white">
              Low Attendance Students (&lt; 75%)
            </span>
            <div className="flex items-center gap-2 ml-auto">
              <div className="inline-flex border border-white/30 text-[11px]">
                <button
                  type="button"
                  onClick={() => setSortField("pin")}
                  className={`px-2 py-0.5 font-bold uppercase cursor-pointer ${
                    sortField === "pin" ? "bg-[#1C75BC] text-white" : "bg-transparent text-sky-200 hover:text-white"
                  }`}
                >
                  PIN &uarr;
                </button>
                <button
                  type="button"
                  onClick={() => setSortField("attendance")}
                  className={`px-2 py-0.5 font-bold uppercase border-l border-white/30 cursor-pointer ${
                    sortField === "attendance" ? "bg-[#1C75BC] text-white" : "bg-transparent text-sky-200 hover:text-white"
                  }`}
                >
                  % &uarr;
                </button>
              </div>
              <Link
                to="/hod/attendance"
                className="text-[11px] font-bold bg-white/15 hover:bg-white/25 px-2.5 py-0.5 text-white uppercase whitespace-nowrap"
              >
                Full Register &rarr;
              </Link>
            </div>
          </div>

          <div className="flex-1">
            {sortedDetentionRisks.length === 0 ? (
              <p className="text-xs text-gray-600 py-8 text-center">
                All department students currently meet the 75% examination eligibility criteria.
              </p>
            ) : (
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="bg-[#f5f5f5] text-[#333333] border-b border-gray-300">
                    <th className="px-3 py-2 text-left border-r border-gray-300 font-bold uppercase">S.No</th>
                    <th className="px-3 py-2 text-left border-r border-gray-300 font-bold uppercase">Student PIN</th>
                    <th className="px-3 py-2 text-center font-bold uppercase">Exam Attendance %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {sortedDetentionRisks.slice(0, 6).map((att, idx) => (
                    <tr key={att.id} className="hover:bg-[#f9fbfd]">
                      <td className="px-3 py-2 border-r border-gray-200 text-gray-600 font-semibold w-12">
                        {idx + 1}
                      </td>
                      <td className="px-3 py-2 border-r border-gray-200 font-bold text-[#003366]">
                        {att.studentPin}
                      </td>
                      <td className="px-3 py-2 text-center">
                        <span className="inline-block font-bold text-[#b71c1c] bg-[#ffebee] border border-[#ef9a9a] px-2 py-0.5 text-[11px]">
                          {att.examEligibilityPercentage}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Official Department Notices Publisher & Student Grievance Register */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 5 Cols: Branch-Exclusive HOD Notices */}
        <div className="lg:col-span-5 bg-white border border-gray-300 overflow-hidden">
          <div className="bg-[#1C75BC] px-3.5 py-2 text-white flex items-center justify-between gap-2">
            <span className="font-bold text-xs uppercase tracking-wide">
              Publish Branch Notice
            </span>
            <span className="text-[10px] font-bold bg-white/15 px-2 py-0.5 uppercase">
              Department Students Only
            </span>
          </div>

          <div className="text-xs">
            {noticeFeedback && (
              <div className="bg-[#e8f5e9] border-b border-[#a5d6a7] text-[#1b5e20] px-3.5 py-2 font-semibold">
                {noticeFeedback}
              </div>
            )}

            <form onSubmit={handlePublishNotice} className="divide-y divide-gray-300">
              <div className="p-3 space-y-2.5 bg-white">
                <div>
                  <label htmlFor="hod-notice-title" className="block text-[11px] font-bold text-[#333333] uppercase mb-1">
                    Notice Title *
                  </label>
                  <input
                    id="hod-notice-title"
                    type="text"
                    required
                    placeholder="e.g. Internal Lab Viva Schedule / Assignment Deadline"
                    value={noticeForm.title}
                    onChange={(e) => setNoticeForm((f) => ({ ...f, title: e.target.value }))}
                    className="w-full h-[34px] px-2.5 py-1 text-xs text-[#222222] bg-white border border-[#ced4da] focus:outline-none focus:border-[#1C75BC]"
                  />
                </div>
                <div>
                  <label htmlFor="hod-notice-content" className="block text-[11px] font-bold text-[#333333] uppercase mb-1">
                    Notice Particulars *
                  </label>
                  <textarea
                    id="hod-notice-content"
                    rows={3}
                    required
                    placeholder="Enter complete notice instructions for your branch students"
                    value={noticeForm.content}
                    onChange={(e) => setNoticeForm((f) => ({ ...f, content: e.target.value }))}
                    className="w-full px-2.5 py-2 text-xs text-[#222222] bg-white border border-[#ced4da] focus:outline-none focus:border-[#1C75BC]"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <select
                      aria-label="Notice priority"
                      value={noticeForm.priority}
                      onChange={(e) => setNoticeForm((f) => ({ ...f, priority: e.target.value }))}
                      className="h-[32px] px-2 text-xs text-[#222222] bg-white border border-[#ced4da] focus:outline-none focus:border-[#1C75BC]"
                    >
                      <option value="NORMAL">Normal</option>
                      <option value="URGENT">Urgent</option>
                      <option value="CRITICAL">Critical</option>
                    </select>
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#333333] cursor-pointer whitespace-nowrap">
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
                    className="bg-[#003366] hover:bg-[#1C75BC] text-white font-bold text-xs px-4 py-2 uppercase cursor-pointer disabled:opacity-60 whitespace-nowrap"
                  >
                    {publishingNotice ? "Publishing…" : "Publish Notice"}
                  </button>
                </div>
              </div>
            </form>

            {/* Recent Branch Notices Register */}
            <div className="border-t border-gray-300">
              <div className="bg-[#f5f5f5] px-3.5 py-2 border-b border-gray-300 flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase text-[#333333]">
                  Recent Branch Notices ({branchNotices.length})
                </span>
                {branchNotices.length > 3 && (
                  <button
                    type="button"
                    onClick={() => setShowAllNotices((v) => !v)}
                    className="text-[11px] font-bold text-[#1C75BC] hover:underline uppercase cursor-pointer"
                  >
                    {showAllNotices ? "Show Less" : `View All (${branchNotices.length})`}
                  </button>
                )}
              </div>

              {branchNotices.length === 0 ? (
                <p className="text-gray-600 text-center py-5 text-xs">No branch notices published yet.</p>
              ) : (
                <div className="divide-y divide-gray-200">
                  {visibleNotices.map((n) => (
                    <div key={n.id} className="px-3.5 py-2.5 bg-white">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-bold text-[#003366]">{n.title}</p>
                        <span className="text-[10px] font-bold px-2 py-0.5 border border-gray-300 bg-[#f5f5f5] text-[#333333] uppercase">
                          {n.priority || "NORMAL"}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-700 mt-1 leading-relaxed">{n.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right 7 Cols: Official Student Complaints & Grievance Register */}
        <div className="lg:col-span-7 bg-white border border-gray-300 overflow-hidden">
          <div className="bg-[#003366] px-3.5 py-2 text-white flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-xs uppercase tracking-wide">
              Student Support &amp; Grievance Register ({complaints.length})
            </span>
            <span className="text-[11px] font-bold bg-[#FF9933] text-[#092240] px-2 py-0.5 uppercase">
              {openComplaints.length} Open
            </span>
          </div>

          {/* Summary & History Toggle Bar */}
          <div className="bg-[#f9fafb] border-b border-gray-300 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[#333333]">
                Open / Pending: <strong className="text-[#b45309]">{openComplaints.length}</strong>
              </span>
              <span className="text-gray-300">|</span>
              <span className="text-[#333333]">
                Resolved: <strong className="text-[#1b5e20]">{resolvedComplaintsCount}</strong>
              </span>
              <span className="text-gray-300">|</span>
              <span className="text-[#333333]">
                Total: <strong className="text-[#003366]">{complaints.length}</strong>
              </span>
            </div>
            {complaints.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setShowAllComplaints((v) => !v);
                  setReplyTargetId(null);
                }}
                className={`px-3 py-1.5 text-[11px] font-bold uppercase cursor-pointer ${
                  showAllComplaints
                    ? "bg-white text-[#003366] border border-[#003366] hover:bg-gray-100"
                    : "bg-[#1C75BC] hover:bg-[#155a92] text-white"
                }`}
              >
                {showAllComplaints
                  ? "Show Open Only"
                  : `View Complaint Status & History (${complaints.length})`}
              </button>
            )}
          </div>

          <div className="text-xs">
            {complaints.length === 0 ? (
              <p className="text-gray-600 py-8 text-center">No student complaints filed in your department.</p>
            ) : visibleComplaints.length === 0 ? (
              <div className="px-4 py-8 text-center space-y-2">
                <p className="text-xs text-gray-600">
                  No open complaints pending action. {complaints.length} resolved/closed record(s) archived.
                </p>
                <button
                  type="button"
                  onClick={() => setShowAllComplaints(true)}
                  className="bg-[#003366] hover:bg-[#1C75BC] text-white font-bold text-xs px-4 py-1.5 uppercase cursor-pointer"
                >
                  View Complaint Status &amp; History ({complaints.length})
                </button>
              </div>
            ) : (
              <>
                {/* Desktop Official Register Table */}
                <div className="hidden md:block">
                  <table className="w-full border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#f5f5f5] text-[#333333] border-b border-gray-300">
                        <th className="px-3 py-2 text-left border-r border-gray-300 font-bold uppercase whitespace-nowrap">Ref No / PIN</th>
                        <th className="px-3 py-2 text-left border-r border-gray-300 font-bold uppercase">Subject &amp; Details</th>
                        <th className="px-3 py-2 text-center border-r border-gray-300 font-bold uppercase">Status</th>
                        <th className="px-3 py-2 text-center font-bold uppercase">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-300">
                      {visibleComplaints.map((c) => (
                        <tr key={c.id} className="align-top hover:bg-[#f9fbfd]">
                          <td className="px-3 py-2.5 border-r border-gray-300 whitespace-nowrap">
                            <div className="font-bold text-[#003366]">{c.ticketNumber}</div>
                            <div className="text-[11px] font-semibold text-gray-600 mt-0.5">{c.studentPin}</div>
                          </td>
                          <td className="px-3 py-2.5 border-r border-gray-300">
                            <div className="font-bold text-[#003366]">{c.subject}</div>
                            <div className="text-gray-700 mt-0.5 leading-snug">{c.description}</div>
                            {c.hodResponse && (
                              <div className="mt-1.5 bg-[#e8f5e9] border-l-2 border-[#2e7d32] px-2 py-1 text-[11px] text-[#1b5e20] font-semibold">
                                HOD Remarks: {c.hodResponse}
                              </div>
                            )}
                            {replyTargetId === c.id && (
                              <div className="mt-2.5 p-2.5 bg-[#f5f5f5] border border-gray-300 space-y-2">
                                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                                  <select
                                    value={replyForm.status}
                                    onChange={(e) => setReplyForm((f) => ({ ...f, status: e.target.value }))}
                                    className="sm:col-span-4 h-[32px] px-2 text-xs bg-white border border-[#ced4da] focus:outline-none focus:border-[#1C75BC]"
                                  >
                                    <option value="UNDER_REVIEW">Under Review</option>
                                    <option value="ACTION_REQUIRED">Action Required</option>
                                    <option value="RESOLVED">Resolved</option>
                                    <option value="REJECTED">Rejected</option>
                                  </select>
                                  <input
                                    type="text"
                                    placeholder="Official resolution remarks to email student"
                                    value={replyForm.hodResponse}
                                    onChange={(e) => setReplyForm((f) => ({ ...f, hodResponse: e.target.value }))}
                                    className="sm:col-span-8 h-[32px] px-2.5 text-xs bg-white border border-[#ced4da] focus:outline-none focus:border-[#1C75BC]"
                                  />
                                </div>
                                <div className="flex justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setReplyTargetId(null)}
                                    className="px-3 py-1 bg-white border border-gray-400 text-[#333333] font-bold uppercase cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    type="button"
                                    disabled={savingReply}
                                    onClick={() => handleRespondComplaint(c.id)}
                                    className="px-3 py-1 bg-[#2e7d32] hover:bg-[#1b5e20] text-white font-bold uppercase cursor-pointer disabled:opacity-60"
                                  >
                                    {savingReply ? "Saving…" : "Save & Notify Student"}
                                  </button>
                                </div>
                              </div>
                            )}
                          </td>
                          <td className="px-3 py-2.5 border-r border-gray-300 text-center whitespace-nowrap">
                            <span className="inline-block text-[10px] font-bold px-2 py-0.5 bg-[#f5f5f5] border border-gray-300 text-[#333333] uppercase">
                              {String(c.status).replace(/_/g, " ")}
                            </span>
                          </td>
                          <td className="px-3 py-2.5 text-center whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => {
                                setReplyTargetId(replyTargetId === c.id ? null : c.id);
                                setReplyForm({
                                  status: c.status === "SUBMITTED" ? "UNDER_REVIEW" : c.status,
                                  hodResponse: c.hodResponse || "",
                                });
                              }}
                              className="px-2.5 py-1 bg-[#1C75BC] hover:bg-[#155a92] text-white font-bold text-[11px] uppercase cursor-pointer"
                            >
                              {replyTargetId === c.id ? "Close" : "Update / Reply"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Stacked Register (Zero Horizontal Scroll) */}
                <div className="md:hidden divide-y divide-gray-300">
                  {visibleComplaints.map((c) => (
                    <div key={c.id} className="p-3 space-y-2 bg-white">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-[#003366]">
                          {c.ticketNumber} &bull; {c.studentPin}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-[#f5f5f5] border border-gray-300 uppercase">
                          {String(c.status).replace(/_/g, " ")}
                        </span>
                      </div>
                      <p className="font-bold text-[#003366]">{c.subject}</p>
                      <p className="text-[11px] text-gray-700 leading-relaxed">{c.description}</p>
                      {c.hodResponse && (
                        <div className="bg-[#e8f5e9] border-l-2 border-[#2e7d32] px-2.5 py-1.5 text-[11px] text-[#1b5e20] font-semibold">
                          HOD Remarks: {c.hodResponse}
                        </div>
                      )}

                      {replyTargetId === c.id ? (
                        <div className="p-2.5 bg-[#f5f5f5] border border-gray-300 space-y-2">
                          <select
                            value={replyForm.status}
                            onChange={(e) => setReplyForm((f) => ({ ...f, status: e.target.value }))}
                            className="w-full h-[32px] px-2 text-xs bg-white border border-[#ced4da]"
                          >
                            <option value="UNDER_REVIEW">Under Review</option>
                            <option value="ACTION_REQUIRED">Action Required</option>
                            <option value="RESOLVED">Resolved</option>
                            <option value="REJECTED">Rejected</option>
                          </select>
                          <input
                            type="text"
                            placeholder="Official remarks to email student"
                            value={replyForm.hodResponse}
                            onChange={(e) => setReplyForm((f) => ({ ...f, hodResponse: e.target.value }))}
                            className="w-full h-[32px] px-2.5 text-xs bg-white border border-[#ced4da]"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setReplyTargetId(null)}
                              className="px-3 py-1 bg-white border border-gray-400 text-[#333333] font-bold uppercase cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              disabled={savingReply}
                              onClick={() => handleRespondComplaint(c.id)}
                              className="px-3 py-1 bg-[#2e7d32] text-white font-bold uppercase cursor-pointer disabled:opacity-60"
                            >
                              {savingReply ? "Saving…" : "Save & Notify"}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setReplyTargetId(c.id);
                            setReplyForm({
                              status: c.status === "SUBMITTED" ? "UNDER_REVIEW" : c.status,
                              hodResponse: c.hodResponse || "",
                            });
                          }}
                          className="bg-[#1C75BC] hover:bg-[#155a92] text-white font-bold text-[11px] px-3 py-1.5 uppercase cursor-pointer"
                        >
                          Update Status / Respond
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </>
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
