import { useEffect } from "react";
import { Link } from "react-router-dom";
import newGif from "../images/new.gif";

const FEATURE_SECTIONS = [
  {
    title: "Student Academic & Career Tools",
    items: [
      {
        name: "Unified Student Dashboard",
        role: "Students",
        path: "/student/dashboard",
        isNew: true,
        summary:
          "Single-screen view of live SBTET attendance %, exam eligibility, cumulative CGPA, backlogs, notifications, and quick actions.",
      },
      {
        name: "TG-ECET Question Papers (2017–2026)",
        role: "All Diploma Students",
        path: "/ecet-papers",
        isNew: true,
        summary:
          "Year-wise and branch-wise previous TG-ECET question papers organized for lateral entry B.Tech preparation—not available on the standard SBTET portal.",
      },
      {
        name: "Attendance 75% Target Predictor",
        role: "Students",
        path: "/student/attendance",
        isNew: false,
        summary:
          "Shows exact consecutive classes needed to reach 75% (or safe buffer classes) along with biometric attendance trends.",
      },
      {
        name: "SBTET Student Helpdesk (Offline Cached)",
        role: "Students",
        path: "/student/dashboard",
        isNew: true,
        summary:
          "Concise helpdesk inside the portal that reads your records plus official SBTET circulars/PDFs stored in localStorage for instant replies.",
      },
    ],
  },
  {
    title: "Automation, Certificates & Mentorship",
    items: [
      {
        name: "Online Bonafide & Certificate Tracking",
        role: "Students & HODs",
        path: "/student/certificates",
        isNew: true,
        summary:
          "Submit Bonafide, Study, TC, or Custodian requests online with live 4-stage approval tracking, remarks, and collection counter details.",
      },
      {
        name: "Automatic Result Release Detection & Email Alerts",
        role: "Students",
        path: "/student/results",
        isNew: true,
        summary:
          "Scheduled SBTET monitor automatically detects newly published semester/supplementary results and emails a formatted Marks & CGPA summary card.",
      },
      {
        name: "AI Doubt Solver (PDF & Image Support)",
        role: "Students",
        path: "/student/doubts",
        isNew: false,
        summary:
          "Ask subject doubts in C, Java, DBMS, Mathematics, and Engineering subjects with option to attach textbook pages or question paper images.",
      },
      {
        name: "Senior Connect (1-on-1 Mentorship)",
        role: "Students",
        path: "/student/seniors",
        isNew: false,
        summary:
          "Verified mentorship chat rooms connecting polytechnic students with seniors for ECET guidance, industrial training, and project advice.",
      },
    ],
  },
  {
    title: "Department HOD & Portal Enhancements",
    items: [
      {
        name: "Statewide Polytechnic Community Forums",
        role: "Students",
        path: "/student/community",
        isNew: false,
        summary:
          "Telangana-wide branch and campus discussions, feedback threads, and peer academic updates.",
      },
      {
        name: "HOD Student Roster & Live CGPA/Backlog Sorting",
        role: "Department HODs",
        path: "/hod/students",
        isNew: true,
        summary:
          "Real-time branch student verification approvals, live SBTET CGPA/backlog roster sorting, certificate approvals, and attendance monitoring.",
      },
      {
        name: "Fast Official Circulars Archive with Local Cache",
        role: "Public",
        path: "/circulars",
        isNew: false,
        summary:
          "Sortable, keyword-searchable SBTET circulars table with instant localStorage caching and direct official PDF downloads.",
      },
    ],
  },
];

export default function PolyConnectFeaturesPage() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    document.title = "New Features & Why PolyConnect | SBTET Telangana Portal";
  }, []);

  return (
    <div
      style={{ fontFamily: "'Mulish', sans-serif" }}
      className="space-y-5 pb-12 font-['Mulish',sans-serif] text-gray-800"
    >
      {/* Breadcrumb Bar */}
      <div
        className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen bg-[#d8dadc] border-b border-[#cbd5e1] h-[34px] flex items-center mb-4 -mt-4 sm:-mt-6"
        style={{ boxSizing: "border-box" }}
      >
        <div className="max-w-7xl w-full mx-auto px-3 sm:px-4 md:px-6 flex items-center gap-2 text-[13px] text-black font-semibold">
          <Link to="/" className="hover:text-[#003366]" style={{ color: "black", fontSize: "14px" }}>
            Home
          </Link>
          <span className="text-gray-500 font-normal">/</span>
          <span className="text-gray-700 font-normal" style={{ fontSize: "14px" }}>
            Others Services
          </span>
          <span className="text-gray-500 font-normal">/</span>
          <span className="font-bold" style={{ color: "black", fontSize: "14px" }}>
            New Features &amp; Why PolyConnect
          </span>
        </div>
      </div>

      {/* Section Title */}
      <div className="flex items-center justify-between flex-wrap gap-3 pt-1">
        <div className="flex items-center gap-2.5">
          <div className="w-1.5 h-6 bg-[#2e7d32] rounded-xs shrink-0" />
          <h1 className="text-xl sm:text-2xl font-bold text-[#1a365d] tracking-tight flex items-center gap-2">
            <span>New Features &amp; Why PolyConnect Was Created</span>
            <img src={newGif} alt="New" className="h-[15px] w-auto inline-block" />
          </h1>
        </div>
        <span className="text-[11px] uppercase tracking-wider font-bold bg-[#e8f4fd] text-[#0b3c5d] border border-[#b8daff] px-2.5 py-1">
          Built Alongside Official SBTET Portal
        </span>
      </div>

      {/* Why We Created PolyConnect */}
      <div className="bg-white border border-[#bce8f1] shadow-xs">
        <div className="bg-[#5ca0d3] text-white px-4 py-2.5 text-[13px] font-bold uppercase tracking-wide">
          Why We Built PolyConnect Beyond Official SBTET
        </div>
        <div className="p-4 sm:p-5 text-[13.5px] leading-relaxed text-[#2c3e50] space-y-2.5 bg-[#f7fbfe]">
          <p>
            The official SBTET Telangana portal manages core exam registrations, hall tickets, fee payments, and results.
            However, diploma students and Department HODs often needed multiple separate tools for daily academic tracking,
            ECET preparation, timely result alerts, certificate paperwork, and mentoring.
          </p>
          <p>
            <strong>PolyConnect</strong> solves this by preserving the familiar Government SBTET interface while adding{" "}
            <strong>real-time student dashboards, 2017–2026 TG-ECET papers, automated result email alerts, digital bonafide certificate tracking, an offline-cached SBTET Helpdesk, and HOD workflows</strong>{" "}
            all in one place.
          </p>
        </div>
      </div>

      {/* Feature Groups */}
      <div className="space-y-5">
        {FEATURE_SECTIONS.map((section) => (
          <div key={section.title} className="bg-white border border-gray-300 shadow-xs">
            <div className="bg-[#2196f3] text-white px-4 py-2 text-[12.5px] font-bold uppercase tracking-wider">
              {section.title}
            </div>
            <div className="divide-y divide-gray-200">
              {section.items.map((item, idx) => (
                <div
                  key={item.name}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#f5faff] transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center flex-wrap gap-2">
                      <span className="text-[13.5px] font-bold text-[#0b3c5d]">
                        {idx + 1}. {item.name}
                      </span>
                      {item.isNew && (
                        <img src={newGif} alt="New" className="h-[13px] w-auto inline-block" />
                      )}
                      <span className="text-[10.5px] font-semibold uppercase px-2 py-0.5 bg-[#eef5fb] text-[#1a5f96] border border-[#c8e0f4]">
                        {item.role}
                      </span>
                    </div>
                    <p className="text-[13px] text-gray-600 leading-snug">{item.summary}</p>
                  </div>
                  <Link
                    to={item.path}
                    className="shrink-0 inline-flex items-center justify-center px-3.5 py-1.5 bg-[#107c41] hover:bg-[#0c6233] text-white text-[12px] font-bold uppercase tracking-wide transition-colors"
                  >
                    Open
                  </Link>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
