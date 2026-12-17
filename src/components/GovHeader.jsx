import { useState, useEffect, useRef } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTextSize } from "../context/TextSizeContext";
import sbtetCommisioner from "../images/sbtet-commisioner.jpg";
import sbtetSec from "../images/sbtet-sec.jpg";
import sbtetRising from "../images/sbtet-rising.jpg";
import sbtetlogo from "../images/sb-1.jpg";
import newGif from "../images/new.gif";

const NEW_FEATURES_LINKS = [
  { label: "Unified Student Dashboard", to: "/student/dashboard", isNew: true },
  { label: "Student Support & HOD Complaints", to: "/student/support", isNew: true },
  { label: "TG-ECET Question Papers (2017–2026)", to: "/ecet-papers", isNew: true },
  { label: "Attendance 75% Target Predictor", to: "/student/attendance", isNew: true },
  { label: "SBTET Student Helpdesk (Offline Cached)", to: "/student/dashboard", isNew: true },
  { label: "Online Bonafide & Certificate Tracking", to: "/student/certificates", isNew: true },
  { label: "Automatic Result Release Detection & Email Alerts", to: "/student/results", isNew: true },
  { label: "AI Doubt Solver (PDF & Image Support)", to: "/student/doubts", isNew: true },
  { label: "Senior Connect (1-on-1 Mentorship)", to: "/student/seniors", isNew: true },
  { label: "Statewide Polytechnic Community Forums", to: "/student/community", isNew: false },
  { label: "HOD Student Roster & Live CGPA/Backlog Sorting", to: "/hod/students", isNew: true },
  { label: "Fast Official Circulars Archive with Local Cache", to: "/circulars", isNew: false },
  { label: "Why PolyConnect? (All Features Overview)", to: "/features", isNew: true },
];

function useExternalAssets() {
  useEffect(() => {
    const assets = [
      {
        id: "fa-cdn",
        tag: "link",
        rel: "stylesheet",
        href: "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css",
      },
    ];
    assets.forEach(({ id, href, rel }) => {
      if (document.getElementById(id)) return;
      const link = document.createElement("link");
      link.id = id;
      link.rel = rel;
      link.href = href;
      document.head.appendChild(link);
    });
  }, []);
}

function OfficialPhoto({ src, alt }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className="w-16 h-16 sm:w-[68px] sm:h-[68px] rounded-full border-2 bg-slate-100 flex items-center justify-center overflow-hidden shadow-xs"
        style={{ borderColor: "#D2D4D8" }}
      >
        <i className="fa-solid fa-user text-2xl text-slate-400" />
      </div>
    );
  }

  return (
    <div
      className="w-16 h-16 sm:w-[68px] sm:h-[68px] rounded-full border-2 bg-slate-100 overflow-hidden shadow-xs shrink-0"
      style={{ borderColor: "#D2D4D8" }}
    >
      <img
        src={src}
        alt={alt}
        className="w-full h-full object-cover"
        onError={() => setFailed(true)}
      />
    </div>
  );
}

export default function GovHeader() {
  useExternalAssets();

  const { user, logout } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);
  const { size, increase, decrease, reset } = useTextSize();
  const navigate = useNavigate();
  const location = useLocation();

  const profileRef = useRef(null);

  // Mobile Drawer State & Accordion States
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openSubMenu, setOpenSubMenu] = useState(null); // 'student' | 'college' | 'others' | 'colleges' | 'courses' | 'more'

  const toggleSubMenu = (menuName) => {
    setOpenSubMenu((prev) => (prev === menuName ? null : menuName));
  };

  useEffect(() => {
    setMobileMenuOpen(false);
    setOpenSubMenu(null);
  }, [location.pathname]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <header
      className="z-50 no-print w-full bg-white sbtet-nav-font"
      style={{
        fontFamily: "'Mulish', 'Muli', sans-serif",
        boxShadow: "0 2px 4px rgba(0,0,0,0.08)",
      }}
    >
      {/* 1. Top Identity & Contact Bar (Responsive for Mobile & Desktop) */}
      <div className="bg-white border-b border-gray-200 px-3 sm:px-6 py-2 sm:py-3">
        <div className="max-w-7xl mx-auto flex flex-col xl:flex-row items-center justify-between gap-3 sm:gap-4">

          {/* Logo Section */}
          <div className="flex items-center justify-center gap-3 sm:gap-4 flex-wrap">
            <Link to="/" className="flex items-center justify-center shrink-0">
              <div className="h-[55px] sm:h-[70px] md:h-[80px] shrink-0 overflow-hidden flex items-center">
                <img
                  src={sbtetlogo}
                  alt="State Board of Technical Education and Training, Telangana"
                  className="h-full w-auto object-contain max-w-[260px] sm:max-w-none"
                />
              </div>
            </Link>

            {/* Rising Logo Badge */}
            <div
              className="flex items-center justify-center shrink-0 border bg-white rounded-lg p-1 sm:p-1.5 shadow-2xs"
              style={{ borderColor: "#D2D4D8" }}
            >
              <img
                src={sbtetRising}
                alt="Telangana Rising"
                className="w-[44px] sm:w-[54px] md:w-[60px] h-auto object-contain"
              />
            </div>
          </div>

          {/* Dignitaries Photos */}
          <div className="flex items-start justify-center gap-6 sm:gap-9 my-1">
            {/* Chairperson */}
            <div className="flex flex-col items-center text-center">
              <OfficialPhoto src={sbtetCommisioner} alt="Chairperson" />
              <span
                className="text-[10.5px] sm:text-[11.5px] text-[#0f4c81] mt-1 leading-tight font-bold"
              >
                Smt. A. Sridevasena,
              </span>
              <span
                className="text-[9.5px] sm:text-[10px] text-[#0f4c81] leading-tight font-bold"
              >
                IAS
              </span>
              <span
                className="text-[9px] sm:text-[9.5px] text-[#0f4c81] uppercase tracking-wide font-bold"
              >
                CHAIRPERSON
              </span>
            </div>

            {/* Secretary */}
            <div className="flex flex-col items-center text-center">
              <OfficialPhoto src={sbtetSec} alt="Secretary" />
              <span
                className="text-[10.5px] sm:text-[11.5px] text-[#0f4c81] mt-1 leading-tight font-bold"
              >
                Er A Pullaiah
              </span>
              <span
                className="text-[9px] sm:text-[9.5px] text-[#0f4c81] uppercase tracking-wide font-bold mt-0.5"
              >
                SECRETARY
              </span>
            </div>
          </div>

          {/* Contacts, Accessibility, & Mobile App */}
          <div className="flex flex-col items-center xl:items-end gap-1 text-center xl:text-right">
            {/* Text Resizing Controls */}
            <div className="flex items-center justify-center gap-1.5">
              <button
                type="button"
                onClick={decrease}
                title="Decrease font size"
                className="sbtet-fontsize-btn w-[24px] h-[24px] flex items-center justify-center bg-[#f5f5f5] hover:bg-[#e9e9e9] text-[#222222] text-[12px] font-normal rounded-none cursor-pointer active:!transform-none"
              >
                A-
              </button>
              <button
                type="button"
                onClick={increase}
                title="Increase font size"
                className="sbtet-fontsize-btn w-[24px] h-[24px] flex items-center justify-center bg-[#f5f5f5] hover:bg-[#e9e9e9] text-[#222222] text-[12px] font-normal rounded-none cursor-pointer active:!transform-none"
              >
                A+
              </button>
              <button
                type="button"
                onClick={reset}
                title="Default font size"
                className="sbtet-fontsize-btn w-[24px] h-[24px] flex items-center justify-center bg-[#f5f5f5] hover:bg-[#e9e9e9] text-[#222222] text-[12px] font-normal rounded-none cursor-pointer active:!transform-none"
              >
                A
              </button>
            </div>

            {/* Email & Phone */}
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-[11px] sm:text-[12.5px] font-semibold text-[#1a3c78] mt-0.5">
              <span className="flex items-center gap-1">
                <i className="fa-solid fa-envelope text-[#1a3c78]" />
                sbtet-helpdesk@telangana.gov.in
              </span>
              <span className="flex items-center gap-1">
                <i className="fa-solid fa-phone text-[#1a3c78]" />
                08031404549
              </span>
            </div>

            {/* Timings & Social Icons */}
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-[11px] sm:text-[12px]">
              <span className="font-semibold text-[#1a3c78]">
                All Working days: 10:30AM to 05:00PM
              </span>
              <div className="flex items-center gap-1.5">
                <a
                  href="https://www.facebook.com/profile.php?id=100076925755314"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  // className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#35a5f1] text-white flex items-center justify-center text-[10px] sm:text-xs hover:opacity-80 transition-opacity"
                  className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#368ec9] hover:bg-[#094088] text-white flex items-center justify-center text-[10px] sm:text-xs hover:opacity-80 hover:rotate-[360deg] transition-transform transition-colors duration-700 ease-in-out"
                >
                  <i className="fa-brands fa-facebook-f" />
                </a>
                <Link
                  to="/coming-soon?feature=Official+Twitter+%2F+X+Updates&category=Social+Connect"
                  aria-label="Twitter"
                  // className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#35a5f1] text-white flex items-center justify-center text-[10px] sm:text-xs hover:opacity-80 transition-opacity"
                  // className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#35a5f1] text-white flex items-center justify-center text-[10px] sm:text-xs hover:opacity-80  hover:rotate-[360deg] transition-transform duration-700 ease-in-out"
                  className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#368ec9] hover:bg-[#094088] text-white flex items-center justify-center text-[10px] sm:text-xs hover:opacity-80 hover:rotate-[360deg] transition-transform transition-colors duration-700 ease-in-out"
                >
                  <i className="fa-brands fa-twitter" />
                </Link>
              </div>
            </div>

            {/* Mobile App Download Link */}
            <a
              href="https://play.google.com/store/apps/details?id=com.sbtet.centerlocator.software_suite&pcampaignid=web_share"
              className="flex items-center justify-center gap-1.5 text-[11.5px] sm:text-[12.5px] font-bold text-[#0f4c81] hover:underline cursor-pointer"
            >
              <i className="fa-solid fa-play text-[10px] text-[#0f4c81]" />
              <span>Download Mobile App</span>
            </a>
          </div>

        </div>
      </div>

      {/* 2. Main Blue Navigation Bar */}
      <nav
        className="bg-[#24a2dc] text-white shadow-xs relative w-full border-b-2 border-[#1ca0d8] sbtet-nav-font"
        style={{ fontFamily: "'Mulish', 'Muli', sans-serif", fontSize: "12.5px" }}
      >
        <div className="max-w-7xl mx-auto px-2 sm:px-4 flex items-center justify-start min-h-[38px] relative">

          {/* Mobile Home Icon (Visible on mobile on the left) */}
          <NavLink
            to="/"
            className="xl:hidden p-2 flex items-center text-white hover:bg-[#1a93cc] transition-colors"
            aria-label="Home"
          >
            <i className="fas fa-home text-white flex items-center justify-center" aria-hidden="true">
              <svg
                viewBox="0 0 576 512"
                fill="currentColor"
                className="w-[22px] h-[20px] fill-current text-white"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M280.37 148.26L96 300.11V464a16 16 0 0 0 16 16l112.06-.29a16 16 0 0 0 15.92-16V368a16 16 0 0 1 16-16h64a16 16 0 0 1 16 16v95.64a16 16 0 0 0 16 16.05L464 480a16 16 0 0 0 16-16V300L295.67 148.26a12.19 12.19 0 0 0-15.3 0zM571.6 251.47L488 182.56V44.05a12 12 0 0 0-12-12h-56a12 12 0 0 0-12 12v72.61L318.47 43a48 48 0 0 0-61 0L4.34 251.47a12 12 0 0 0-1.6 16.9l25.5 31A12 12 0 0 0 45.15 301l235.22-193.74a12.19 12.19 0 0 1 15.3 0L530.9 301a12 12 0 0 0 16.9-1.6l25.5-31a12 12 0 0 0-1.7-16.93z" />
              </svg>
            </i>
          </NavLink>

          {/* Desktop Nav Items */}
          <div
            className="hidden xl:flex items-center flex-nowrap text-[12px] xl:text-[12.5px] sbtet-nav-font"
            style={{ fontFamily: "'Mulish', 'Muli', sans-serif" }}
          >
            <NavLink
              to="/"
              className="px-2.5 xl:px-3 py-2 flex items-center justify-center text-white hover:bg-[] transition-colors duration-100 shrink-0"
              aria-label="Home"
            >
              <i className="fas fa-home text-[17px] text-white flex items-center justify-center" aria-hidden="true">
                <svg
                  viewBox="0 0 576 512"
                  fill="currentColor"
                  className="w-[22px] h-[20px] fill-current text-white"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M280.37 148.26L96 300.11V464a16 16 0 0 0 16 16l112.06-.29a16 16 0 0 0 15.92-16V368a16 16 0 0 1 16-16h64a16 16 0 0 1 16 16v95.64a16 16 0 0 0 16 16.05L464 480a16 16 0 0 0 16-16V300L295.67 148.26a12.19 12.19 0 0 0-15.3 0zM571.6 251.47L488 182.56V44.05a12 12 0 0 0-12-12h-56a12 12 0 0 0-12 12v72.61L318.47 43a48 48 0 0 0-61 0L4.34 251.47a12 12 0 0 0-1.6 16.9l25.5 31A12 12 0 0 0 45.15 301l235.22-193.74a12.19 12.19 0 0 1 15.3 0L530.9 301a12 12 0 0 0 16.9-1.6l25.5-31a12 12 0 0 0-1.7-16.93z" />
                </svg>
              </i>
            </NavLink>

            {/* 1. STUDENT SERVICES MEGA MENU */}
            <div className="group static">
              <button
                type="button"
                className="px-2 xl:px-2.5 py-2 text-[12px] xl:text-[12.5px] uppercase font-bold tracking-[0.01em] flex items-center gap-1.5 whitespace-nowrap text-white group-hover:bg-[] transition-colors duration-10 shrink-0 cursor-pointer sbtet-nav-font"
                style={{ fontFamily: "'Mulish', sans-serif" }}
              >
                <i className="fa-solid fa-gear text-[17px] shrink-0 text-white" />
                <span style={{ fontFamily: "'Mulish', sans-serif", fontSize: "12.5px", fontWeight: "normal" }}>STUDENT SERVICES</span>
                <i className="fa-solid fa-angle-down text-[10px] ml-0.5 shrink-0 text-white/90 group-hover:text-[ ] transition-colors duration-300" />
              </button>

              <div className="origin-top opacity-0 invisible pointer-events-none -translate-y-1.5 scale-y-95 group-hover:opacity-100 group-hover:visible group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:scale-y-100 transition-all duration-300 ease-out absolute top-full left-2 right-2 sm:left-4 sm:right-4 bg-white text-slate-800 shadow-2xl border border-t-0 border-gray-200 z-50 p-5 sm:p-6 sbtet-nav-font">
                <div className="max-w-7xl mx-auto grid grid-cols-4 gap-6 text-[12px]" style={{ fontFamily: "'Mulish', 'Muli', sans-serif" }}>
                  <div>
                    <div className="bg-[#1C75BC] text-white font-bold px-3 py-1.5 uppercase text-[11px] mb-2 tracking-wide" style={{ fontFamily: "'Mulish', 'Muli', sans-serif" }}>NEW FEATURES</div>
                    <ul className="divide-y divide-dotted divide-[#cbd5e1]">
                      {NEW_FEATURES_LINKS.map((item) => (
                        <li key={item.label}>
                          <Link
                            to={item.to}
                            className="py-1.5 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors flex items-center justify-between gap-1.5"
                          >
                            <span>{item.label}</span>
                            {item.isNew && (
                              <img src={newGif} alt="New" className="h-[13px] w-auto inline-block shrink-0" />
                            )}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <div className="bg-[#1C75BC] text-white font-bold px-3 py-1.5 uppercase text-[11px] mb-2 tracking-wide" style={{ fontFamily: "'Mulish', 'Muli', sans-serif" }}>DIPLOMA</div>
                    <ul className="divide-y divide-dotted divide-[#cbd5e1]">
                      <li><Link to="/courses" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">View Syllabus</Link></li>
                      <li><Link to="/student/attendance" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">View Attendance</Link></li>
                      <li><Link to="/feedback" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">Submit Feedback</Link></li>
                      <li><Link to="/circulars" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">Time Table</Link></li>
                      <li><Link to="/Fee/exam" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">Exam fee payment</Link></li>
                      <li><Link to="/halltickets" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">Hall Ticket download & Condonation Fee</Link></li>
                      <li><Link to="/Results/consolidatedResults" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">Consolidated Results</Link></li>
                      <li><Link to="/student/results" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">Results</Link></li>
                    </ul>
                  </div>
                  <div>
                    <div className="bg-[#1C75BC] text-white font-bold px-3 py-1.5 uppercase text-[11px] mb-2 tracking-wide" style={{ fontFamily: "'Mulish', 'Muli', sans-serif" }}>CCIC</div>
                    <ul className="divide-y divide-dotted divide-[#cbd5e1]">
                      <li><Link to="/ccic/results" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">CCIC Results</Link></li>
                      <li><Link to="/ccic/revaluation" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">Photo Copy & Revaluation</Link></li>
                    </ul>
                  </div>
                  <div>
                    <div className="bg-[#1C75BC] text-white font-bold px-3 py-1.5 uppercase text-[11px] mb-2 tracking-wide" style={{ fontFamily: "'Mulish', 'Muli', sans-serif" }}>ISB ONLINE SKILLING PROGRAMMES</div>
                    <ul className="divide-y divide-dotted divide-[#cbd5e1]">
                      <li><Link to="/skilling/student-enrolment" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">Student Enrolment</Link></li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. COLLEGE SERVICES MEGA MENU */}
            <div className="group static">
              <button
                type="button"
                className="px-2 xl:px-2.5 py-2 text-[12px] xl:text-[12.5px] uppercase font-bold tracking-[0.01em] flex items-center gap-1.5 whitespace-nowrap text-white group-hover:bg-[] transition-colors duration-100 shrink-0 cursor-pointer sbtet-nav-font"
                style={{ fontFamily: "'Mulish', 'Muli', sans-serif" }}
              >
                <i className="fa-solid fa-gear text-[17px] shrink-0 text-white" />
                <span style={{ fontFamily: "'Mulish', sans-serif", fontSize: "12.5px", fontWeight: "normal" }}>COLLEGE SERVICES</span>
                <i className="fa-solid fa-angle-down text-[10px] ml-0.5 shrink-0 text-white/90 group-hover:text-[#967adc] transition-colors duration-300" />
              </button>

              <div className="origin-top opacity-0 invisible pointer-events-none -translate-y-1.5 scale-y-95 group-hover:opacity-100 group-hover:visible group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:scale-y-100 transition-all duration-300 ease-out absolute top-full left-2 right-2 sm:left-4 sm:right-4 bg-white text-slate-800 shadow-2xl border border-t-0 border-gray-200 z-50 p-5 sm:p-6 sbtet-nav-font">
                <div className="max-w-7xl mx-auto grid grid-cols-3 gap-6 text-[12px]" style={{ fontFamily: "'Mulish', 'Muli', sans-serif" }}>
                  <div>
                    <div className="bg-[#1C75BC] text-white font-bold px-3 py-1.5 uppercase text-[11px] mb-2 tracking-wide" style={{ fontFamily: "'Mulish', 'Muli', sans-serif" }}>DIPLOMA</div>
                    <ul className="divide-y divide-dotted divide-[#cbd5e1]">
                      <li><Link to="/hod/dashboard" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">Department HOD Dashboard</Link></li>
                      <li><Link to="/hod/approvals" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">Student Registration Approvals</Link></li>
                      <li><Link to="/hod/certificates" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">Bonafide &amp; Certificate Requests</Link></li>
                      <li><Link to="/hod/students" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">Department Students Roster</Link></li>
                      <li><Link to="/hod/attendance" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">Department Attendance Register</Link></li>
                    </ul>
                  </div>
                  <div>
                    <div className="bg-[#1C75BC] text-white font-bold px-3 py-1.5 uppercase text-[11px] mb-2 tracking-wide" style={{ fontFamily: "'Mulish', 'Muli', sans-serif" }}>TW & SH</div>
                    <ul className="divide-y divide-dotted divide-[#cbd5e1]">
                      <li><Link to="/login" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">College/ Institute Login</Link></li>
                    </ul>
                  </div>
                  <div>
                    <div className="bg-[#1C75BC] text-white font-bold px-3 py-1.5 uppercase text-[11px] mb-2 tracking-wide" style={{ fontFamily: "'Mulish', 'Muli', sans-serif" }}>CCIC</div>
                    <ul className="divide-y divide-dotted divide-[#cbd5e1]">
                      <li><Link to="/ccic/exams-portal" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">CCIC Exams Portal</Link></li>
                      <li><Link to="/ccic/affiliation-portal" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">CCIC Affiliation Portal</Link></li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. OTHERS SERVICES MEGA MENU */}
            <div className="group static">
              <button
                type="button"
                className="px-2 xl:px-2.5 py-2 text-[12px] xl:text-[12.5px] uppercase font-bold tracking-[0.01em] flex items-center gap-1.5 whitespace-nowrap text-white group-hover:bg-[] transition-colors duration-100 shrink-0 cursor-pointer sbtet-nav-font"
                style={{ fontFamily: "'Mulish', 'Muli', sans-serif" }}
              >
                <i className="fa-solid fa-gear text-[17px] shrink-0 text-white" />
                <span style={{ fontFamily: "'Mulish', sans-serif", fontSize: "12.5px", fontWeight: "normal" }}>OTHERS SERVICES</span>
                <i className="fa-solid fa-angle-down text-[10px] ml-0.5 shrink-0 text-white/90 group-hover:text-[#967adc] transition-colors duration-300" />
              </button>

              <div className="origin-top opacity-0 invisible pointer-events-none -translate-y-1.5 scale-y-95 group-hover:opacity-100 group-hover:visible group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:scale-y-100 transition-all duration-300 ease-out absolute top-full left-2 right-2 sm:left-4 sm:right-4 bg-white text-slate-800 shadow-2xl border border-t-0 border-gray-200 z-50 p-5 sm:p-6 sbtet-nav-font">
                <div className="max-w-7xl mx-auto grid grid-cols-4 gap-6 text-[12px]" style={{ fontFamily: "'Mulish', 'Muli', sans-serif" }}>
                  <div>
                    <div className="bg-[#1C75BC] text-white font-bold px-3 py-1.5 uppercase text-[11px] mb-2 tracking-wide flex items-center gap-1.5" style={{ fontFamily: "'Mulish', 'Muli', sans-serif" }}>
                      <span>NEW FEATURES</span>
                    </div>
                    <ul className="divide-y divide-dotted divide-[#cbd5e1]">
                      {NEW_FEATURES_LINKS.map((item) => (
                        <li key={item.label}>
                          <Link
                            to={item.to}
                            className="py-1.5 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors flex items-center justify-between gap-1.5"
                          >
                            <span>{item.label}</span>
                            {item.isNew && (
                              <img src={newGif} alt="New" className="h-[13px] w-auto inline-block shrink-0" />
                            )}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <div className="bg-[#1C75BC] text-white font-bold px-3 py-1.5 uppercase text-[11px] mb-2 tracking-wide" style={{ fontFamily: "'Mulish', 'Muli', sans-serif" }}>INSTITUTIONS</div>
                    <ul className="divide-y divide-dotted divide-[#cbd5e1]">
                      <li><Link to="/circulars" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">Official Circulars & Timetables</Link></li>
                      <li><Link to="/admin/dashboard" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">System Administration Panel</Link></li>
                    </ul>
                  </div>
                  <div>
                    <div className="bg-[#1C75BC] text-white font-bold px-3 py-1.5 uppercase text-[11px] mb-2 tracking-wide" style={{ fontFamily: "'Mulish', 'Muli', sans-serif" }}>STAFF</div>
                    <ul className="divide-y divide-dotted divide-[#cbd5e1]">
                      <li><Link to="/staff/digital-evaluation" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">Digital Evaluation</Link></li>
                    </ul>
                  </div>
                  <div>
                    <div className="bg-[#1C75BC] text-white font-bold px-3 py-1.5 uppercase text-[11px] mb-2 tracking-wide" style={{ fontFamily: "'Mulish', 'Muli', sans-serif" }}>POLYCET</div>
                    <ul className="divide-y divide-dotted divide-[#cbd5e1]">
                      <li><Link to="/student/doubts" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">AI Doubt Solver Assistant</Link></li>
                      <li><Link to="/polycet/apply" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">Apply for Polycet</Link></li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* 4. AFFILIATED COLLEGES MEGA MENU */}
            <div className="group static">
              <button
                type="button"
                className="px-2 xl:px-2.5 py-2 text-[12px] xl:text-[12.5px] uppercase font-bold tracking-[0.01em] flex items-center gap-1.5 whitespace-nowrap text-white group-hover:bg-[] transition-colors duration-100 shrink-0 cursor-pointer sbtet-nav-font"
                style={{ fontFamily: "'Mulish', 'Muli', sans-serif" }}
              >
                <i className="fa-solid fa-gear text-[17px] shrink-0 text-white" />
                <span style={{ fontFamily: "'Mulish', sans-serif", fontSize: "12.5px", fontWeight: "normal" }}>AFFILIATED COLLEGES</span>
                <i className="fa-solid fa-angle-down text-[10px] ml-0.5 shrink-0 text-white/90 group-hover:text-[#967adc] transition-colors duration-300" />
              </button>

              <div className="origin-top opacity-0 invisible pointer-events-none -translate-y-1.5 scale-y-95 group-hover:opacity-100 group-hover:visible group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:scale-y-100 transition-all duration-300 ease-out absolute top-full left-2 right-2 sm:left-4 sm:right-4 bg-white text-slate-800 shadow-2xl border border-t-0 border-gray-200 z-50 p-5 sm:p-6 sbtet-nav-font">
                <div className="max-w-7xl mx-auto grid grid-cols-3 gap-6 text-[12px]" style={{ fontFamily: "'Mulish', 'Muli', sans-serif" }}>
                  <div>
                    <div className="bg-[#1C75BC] text-white font-bold px-3 py-1.5 uppercase text-[11px] mb-2 tracking-wide" style={{ fontFamily: "'Mulish', 'Muli', sans-serif" }}>DIPLOMA</div>
                    <ul className="divide-y divide-dotted divide-[#cbd5e1]">
                      <li><Link to="/admin/colleges" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">All Affiliated Polytechnic Colleges</Link></li>
                    </ul>
                  </div>
                  <div>
                    <div className="bg-[#1C75BC] text-white font-bold px-3 py-1.5 uppercase text-[11px] mb-2 tracking-wide" style={{ fontFamily: "'Mulish', 'Muli', sans-serif" }}>TW & SH</div>
                    <ul className="divide-y divide-dotted divide-[#cbd5e1]">
                      <li><Link to="/institutions/typewriting-shorthand" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">Typewriting & Shorthand Institutions</Link></li>
                    </ul>
                  </div>
                  <div>
                    <div className="bg-[#1C75BC] text-white font-bold px-3 py-1.5 uppercase text-[11px] mb-2 tracking-wide" style={{ fontFamily: "'Mulish', 'Muli', sans-serif" }}>CCIC</div>
                    <ul className="divide-y divide-dotted divide-[#cbd5e1]">
                      <li><Link to="/ccic/portal" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">CCIC Portal</Link></li>
                      <li><Link to="/ccic/affiliated-colleges" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">CCIC Affiliated Colleges</Link></li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* 5. COURSES MEGA MENU */}
            <div className="group static">
              <button
                type="button"
                className="px-2 xl:px-2.5 py-2 text-[12px] xl:text-[12.5px] uppercase font-bold tracking-[0.01em] flex items-center gap-1.5 whitespace-nowrap text-white group-hover:bg-[] transition-colors duration-100 shrink-0 cursor-pointer sbtet-nav-font"
                style={{ fontFamily: "'Mulish', 'Muli', sans-serif" }}
              >
                <i className="fa-solid fa-gear text-[17px] shrink-0 text-white" />
                <span style={{ fontFamily: "'Mulish', sans-serif", fontSize: "12.5px", fontWeight: "normal" }}>COURSES</span>
                <i className="fa-solid fa-angle-down text-[10px] ml-0.5 shrink-0 text-white/90 group-hover:text-[#967adc] transition-colors duration-300" />
              </button>

              <div className="origin-top opacity-0 invisible pointer-events-none -translate-y-1.5 scale-y-95 group-hover:opacity-100 group-hover:visible group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:scale-y-100 transition-all duration-300 ease-out absolute top-full left-2 right-2 sm:left-4 sm:right-4 bg-white text-slate-800 shadow-2xl border border-t-0 border-gray-200 z-50 p-5 sm:p-6 sbtet-nav-font">
                <div className="max-w-7xl mx-auto grid grid-cols-3 gap-6 text-[12px]" style={{ fontFamily: "'Mulish', 'Muli', sans-serif" }}>
                  <div>
                    <div className="bg-[#1C75BC] text-white font-bold px-3 py-1.5 uppercase text-[11px] mb-2 tracking-wide" style={{ fontFamily: "'Mulish', 'Muli', sans-serif" }}>DIPLOMA</div>
                    <ul className="divide-y divide-dotted divide-[#cbd5e1]">
                      <li><Link to="/courses" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">Diploma Courses List</Link></li>
                    </ul>
                  </div>
                  <div>
                    <div className="bg-[#1C75BC] text-white font-bold px-3 py-1.5 uppercase text-[11px] mb-2 tracking-wide" style={{ fontFamily: "'Mulish', 'Muli', sans-serif" }}>TW & SH</div>
                    <ul className="divide-y divide-dotted divide-[#cbd5e1]">
                      <li><Link to="/courses" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">Typewriting & Shorthand</Link></li>
                    </ul>
                  </div>
                  <div>
                    <div className="bg-[#1C75BC] text-white font-bold px-3 py-1.5 uppercase text-[11px] mb-2 tracking-wide" style={{ fontFamily: "'Mulish', 'Muli', sans-serif" }}>CCIC</div>
                    <ul className="divide-y divide-dotted divide-[#cbd5e1]">
                      <li><Link to="/courses" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">CCIC Courses</Link></li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* CONTACT-US */}
            <Link
              to="/contact-us"
              className="px-2 xl:px-2.5 py-2 text-[12px] xl:text-[12.5px] uppercase font-bold tracking-[0.01em] flex items-center gap-1.5 whitespace-nowrap text-white hover:bg-[] transition-colors duration-100 shrink-0 cursor-pointer sbtet-nav-font"
              style={{ fontFamily: "'Mulish', 'Muli', sans-serif" }}
            >
              <i className="fa-solid fa-square-phone text-[19px] shrink-0 text-white" />
              <span style={{ fontFamily: "'Mulish', sans-serif", fontSize: "12.5px", fontWeight: "normal" }}>CONTACT-US</span>
            </Link>

            {/* 6. MORE MEGA MENU */}
            <div className="group static">
              <button
                type="button"
                className="px-2 xl:px-2.5 py-2 text-[12px] xl:text-[12.5px] uppercase font-bold tracking-[0.01em] flex items-center gap-1.5 whitespace-nowrap text-white group-hover:bg-[] transition-colors duration-100 shrink-0 cursor-pointer sbtet-nav-font"
                style={{ fontFamily: "'Mulish', 'Muli', sans-serif" }}
              >
                <i className="fa-solid fa-circle-info text-[19px] shrink-0 text-white" />
                <span style={{ fontFamily: "'Mulish', sans-serif", fontSize: "12.5px", fontWeight: "normal" }}>MORE</span>
                <i className="fa-solid fa-angle-down text-[10px] ml-0.5 shrink-0 text-white/90 group-hover:text-[#967adc] transition-colors duration-300" />
              </button>

              <div className="origin-top opacity-0 invisible pointer-events-none -translate-y-1.5 scale-y-95 group-hover:opacity-100 group-hover:visible group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:scale-y-100 transition-all duration-300 ease-out absolute top-full left-2 right-2 sm:left-4 sm:right-4 bg-white text-slate-800 shadow-2xl border border-t-0 border-gray-200 z-50 p-5 sm:p-6 sbtet-nav-font">
                <div className="max-w-7xl mx-auto grid grid-cols-3 gap-6 text-[12px]" style={{ fontFamily: "'Mulish', 'Muli', sans-serif" }}>
                  <div>
                    <div className="bg-[#1C75BC] text-white font-bold px-3 py-1.5 uppercase text-[11px] mb-2 tracking-wide" style={{ fontFamily: "'Mulish', 'Muli', sans-serif" }}>MORE</div>
                    <ul className="divide-y divide-dotted divide-[#cbd5e1]">
                      <li><Link to="/about-us" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">About-Us</Link></li>
                      <li><Link to="/privacy-policy" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">Privacy Policy</Link></li>
                      <li><Link to="/disclaimer" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">Disclaimer</Link></li>
                      <li><Link to="/hierarchy" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">Hierarchy</Link></li>
                      <li><Link to="/circulars" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">Notifications</Link></li>
                      <li><Link to="/student/community" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">Statewide Polytechnic Community</Link></li>
                      <li><Link to="/register/student" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">Student Registration</Link></li>
                      <li><Link to="/register/hod" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">HOD Registration</Link></li>
                    </ul>
                  </div>
                  <div>
                    <div className="bg-[#1C75BC] text-white font-bold px-3 py-1.5 uppercase text-[11px] mb-2 tracking-wide" style={{ fontFamily: "'Mulish', 'Muli', sans-serif" }}>PORTAL</div>
                    <ul className="divide-y divide-dotted divide-[#cbd5e1]">
                      <li><Link to="/sitemap" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">Site Map</Link></li>
                      <li><Link to="/tenders" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">Tenders</Link></li>
                      <li><Link to="/circulars" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">Latest News Notifications</Link></li>
                    </ul>
                  </div>
                  <div>
                    <div className="bg-[#1C75BC] text-white font-bold px-3 py-1.5 uppercase text-[11px] mb-2 tracking-wide" style={{ fontFamily: "'Mulish', 'Muli', sans-serif" }}>RTI</div>
                    <ul className="divide-y divide-dotted divide-[#cbd5e1]">
                      <li><Link to="/rti/full-details" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">Full details of Right to Information Act</Link></li>
                      <li><Link to="/rti/about" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">About Right to Information</Link></li>
                      <li><Link to="/rti/obligations" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">Obligations of Public Authority</Link></li>
                      <li>
                        <a
                          href="https://www.sbtet.telangana.gov.in/assets/files/PIO's,_APIOS_&_Appellate_authorities_of_SBTET.pdf"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors"
                        >
                          APIO/PIO/AA of SBTET
                        </a>
                      </li>
                      <li><Link to="/rti/how-to-request" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">How to Request For Information</Link></li>
                      <li><Link to="/rti/role-of-government" className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors">What is the role of central/State government</Link></li>
                      <li>
                        <a
                          href="https://www.sbtet.telangana.gov.in/assets/files/Draft_SBTET_RTI_manual.pdf"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block py-2 px-1 hover:bg-slate-50 hover:text-[#24a2dc] font-normal text-[13px] text-[#444444] transition-colors"
                        >
                          Information U/s 4(1)(b) of RTI Act 2025
                        </a>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* 7. USER PROFILE / LOGIN BUTTON */}
            {user ? (
              <div className="relative shrink-0" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen((prev) => !prev)}
                  title={user.fullName || user.username}
                  className="px-3 xl:px-4 py-2 text-[12px] xl:text-[12.5px] uppercase font-bold tracking-[0.01em] flex items-center gap-1.5 whitespace-nowrap text-white bg-[#1a82b8] hover:bg-[#156e9c] transition-colors shrink-0 cursor-pointer sbtet-nav-font"
                  style={{ fontFamily: "'Mulish', 'Muli', sans-serif" }}
                >
                  <i className="fa-solid fa-user text-[13px] shrink-0 text-white" />
                  <span className="truncate max-w-[120px]">
                    {(user.fullName || user.username || "USER").toUpperCase()}
                  </span>
                </button>

                {profileOpen && (
                  <div className="absolute right-0 top-full mt-1 w-56 bg-white text-slate-800 rounded-xs shadow-2xl border border-gray-200 z-50 overflow-hidden sbtet-nav-font">
                    <div className="px-4 py-3 border-b border-gray-100">
                      <div className="text-[13px] font-semibold truncate">{user.fullName || user.username}</div>
                      <div className="text-[11px] text-slate-500 uppercase tracking-wide">{user.role}</div>
                    </div>
                    <Link
                      to={
                        user.role === "STUDENT"
                          ? "/student/dashboard"
                          : user.role === "HOD"
                            ? "/hod/dashboard"
                            : "/admin/dashboard"
                      }
                      onClick={() => setProfileOpen(false)}
                      className="block px-4 py-2.5 text-[13px] hover:bg-slate-100 transition-colors"
                    >
                      Dashboard
                    </Link>
                    {user.role === "STUDENT" && (
                      <Link
                        to="/student/certificates"
                        onClick={() => setProfileOpen(false)}
                        className="block px-4 py-2.5 text-[13px] font-semibold text-[#0f4c81] hover:bg-slate-100 transition-colors"
                      >
                        Bonafide / Certificates
                      </Link>
                    )}
                    {user.role === "HOD" && (
                      <Link
                        to="/hod/certificates"
                        onClick={() => setProfileOpen(false)}
                        className="block px-4 py-2.5 text-[13px] font-semibold text-[#0f4c81] hover:bg-slate-100 transition-colors"
                      >
                        Certificate Requests
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2.5 text-[13px] text-[#d9534f] hover:bg-red-50 transition-colors"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="px-3 xl:px-4 py-2 text-[12px] xl:text-[12.5px] uppercase font-bold tracking-[0.01em] flex items-center gap-1.5 whitespace-nowrap text-white bg-[#1a82b8] hover:bg-[] transition-colors shrink-0 cursor-pointer sbtet-nav-font"
                style={{ fontFamily: "'Mulish', 'Muli', sans-serif" }}
              >
                <i className="fa-solid fa-user text-[17px] shrink-0 text-white" />
                <span style={{ fontFamily: "'Mulish', sans-serif", fontSize: "12.5px", fontWeight: "normal" }}>LOGIN</span>
              </Link>
            )}
          </div>

          {/* Mobile Hamburger Button (Shows on mobile / tablet) */}
          <div className="xl:hidden flex items-center gap-2 ml-auto py-1.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 rounded hover:bg-[#2888c9]/50 transition-colors flex flex-col justify-center items-center gap-[4px] cursor-pointer"
              aria-label="Open Navigation Drawer"
            >
              <span className="block w-[22px] h-[2.5px] bg-white rounded-[1px]" />
              <span className="block w-[22px] h-[2.5px] bg-white rounded-[1px]" />
              <span className="block w-[22px] h-[2.5px] bg-white rounded-[1px]" />
            </button>
          </div>
        </div>
      </nav>

      {/* 3. Mobile Slide-Over Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex xl:hidden">
          {/* Backdrop Overlay */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Slide-out Drawer Container */}
          <div
            className="relative w-[280px] sm:w-[320px] max-w-[85vw] bg-white h-full shadow-2xl flex flex-col z-50 overflow-y-auto animate-in slide-in-from-left duration-200"
            style={{ fontFamily: "'Mulish', sans-serif", fontWeight: 500 }}
          >

            {/* Top Bar with Home Icon and Close 'X' button */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-white">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="text-[#35a5f1] hover:opacity-80 transition-opacity flex items-center p-1"
                aria-label="Home"
              >
                <i className="fas fa-home text-[#35a5f1] flex items-center justify-center" aria-hidden="true">
                  <svg
                    viewBox="0 0 576 512"
                    fill="currentColor"
                    className="w-[22px] h-[20px] fill-current text-[#35a5f1]"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M280.37 148.26L96 300.11V464a16 16 0 0 0 16 16l112.06-.29a16 16 0 0 0 15.92-16V368a16 16 0 0 1 16-16h64a16 16 0 0 1 16 16v95.64a16 16 0 0 0 16 16.05L464 480a16 16 0 0 0 16-16V300L295.67 148.26a12.19 12.19 0 0 0-15.3 0zM571.6 251.47L488 182.56V44.05a12 12 0 0 0-12-12h-56a12 12 0 0 0-12 12v72.61L318.47 43a48 48 0 0 0-61 0L4.34 251.47a12 12 0 0 0-1.6 16.9l25.5 31A12 12 0 0 0 45.15 301l235.22-193.74a12.19 12.19 0 0 1 15.3 0L530.9 301a12 12 0 0 0 16.9-1.6l25.5-31a12 12 0 0 0-1.7-16.93z" />
                  </svg>
                </i>
              </Link>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="text-slate-400 hover:text-slate-700 transition-colors p-1 flex items-center justify-center text-lg cursor-pointer"
                aria-label="Close menu"
              >
                <i className="fa-solid fa-xmark text-lg text-slate-500 hover:text-slate-800" />
              </button>
            </div>

            {/* Drawer Menu List */}
            <div className="flex-1 divide-y divide-gray-100 text-[12.5px]">

              {/* 1. STUDENT SERVICES */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleSubMenu("student")}
                  className="w-full flex items-center justify-between px-4 py-2.5 bg-white hover:bg-slate-50 transition-colors text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <i className="fa-solid fa-gear text-slate-800 text-[13px] w-4 text-center shrink-0" />
                    <span className="font-semibold text-[13px] uppercase text-slate-800 tracking-normal" style={{ fontFamily: "'Mulish', sans-serif" }}>
                      STUDENT SERVICES
                    </span>
                  </div>
                  <i
                    className={`fa-solid fa-chevron-down text-slate-400 text-[10px] transition-transform duration-200 ${openSubMenu === "student" ? "rotate-180" : ""
                      }`}
                  />
                </button>

                {openSubMenu === "student" && (
                  <div className="bg-white border-t border-gray-100" style={{ fontFamily: "'Mulish', sans-serif" }}>
                    <div className="bg-[#35a5f1] text-white font-bold uppercase text-[11px] px-4 py-1.5 tracking-wider">
                      NEW FEATURES
                    </div>
                    <div className="divide-y divide-dotted divide-[#cbd5e1]">
                      {NEW_FEATURES_LINKS.map((item) => (
                        <Link
                          key={item.label}
                          to={item.to}
                          onClick={() => setMobileMenuOpen(false)}
                          className="px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors flex items-center justify-between gap-1.5"
                        >
                          <span>{item.label}</span>
                          {item.isNew && (
                            <img src={newGif} alt="New" className="h-[13px] w-auto inline-block shrink-0" />
                          )}
                        </Link>
                      ))}
                    </div>

                    <div className="bg-[#35a5f1] text-white font-bold uppercase text-[11px] px-4 py-1.5 tracking-wider mt-1">
                      DIPLOMA
                    </div>
                    <div className="divide-y divide-dotted divide-[#cbd5e1]">
                      <Link to="/courses" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">View Syllabus</Link>
                      <Link to="/student/attendance" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">View Attendance</Link>
                      <Link to="/feedback" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">Submit Feedback</Link>
                      <Link to="/circulars" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">Time Table</Link>
                      <Link to="/Fee/exam" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">Exam fee payment</Link>
                      <Link to="/halltickets" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">Hall Ticket download & Condonation Fee</Link>
                      <Link to="/Results/consolidatedResults" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">Consolidated Results</Link>
                      <Link to="/student/results" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">Results</Link>
                    </div>

                    <div className="bg-[#35a5f1] text-white font-bold uppercase text-[11px] px-4 py-1.5 tracking-wider mt-1">
                      CCIC
                    </div>
                    <div className="divide-y divide-dotted divide-[#cbd5e1]">
                      <Link to="/ccic/results" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">CCIC Results</Link>
                      <Link to="/ccic/revaluation" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">Photo Copy &amp; Revaluation</Link>
                    </div>

                    <div className="bg-[#35a5f1] text-white font-bold uppercase text-[11px] px-4 py-1.5 tracking-wider mt-1">
                      ISB ONLINE SKILLING PROGRAMMES
                    </div>
                    <div className="divide-y divide-dotted divide-[#cbd5e1]">
                      <Link to="/skilling/student-enrolment" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">Student Enrolment</Link>
                    </div>
                  </div>
                )}
              </div>

              {/* 2. COLLEGE SERVICES */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleSubMenu("college")}
                  className="w-full flex items-center justify-between px-4 py-2.5 bg-white hover:bg-slate-50 transition-colors text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <i className="fa-solid fa-gear text-slate-800 text-[13px] w-4 text-center shrink-0" />
                    <span className="font-semibold text-[13px] uppercase text-slate-800 tracking-normal" style={{ fontFamily: "'Mulish', sans-serif" }}>
                      COLLEGE SERVICES
                    </span>
                  </div>
                  <i
                    className={`fa-solid fa-chevron-down text-slate-400 text-[10px] transition-transform duration-200 ${openSubMenu === "college" ? "rotate-180" : ""
                      }`}
                  />
                </button>

                {openSubMenu === "college" && (
                  <div className="bg-white border-t border-gray-100" style={{ fontFamily: "'Mulish', sans-serif" }}>
                    <div className="bg-[#35a5f1] text-white font-bold uppercase text-[11px] px-4 py-1.5 tracking-wider">
                      DIPLOMA
                    </div>
                    <div className="divide-y divide-dotted divide-[#cbd5e1]">
                      <Link to="/hod/dashboard" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">Department HOD Dashboard</Link>
                      <Link to="/hod/approvals" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">Student Registration Approvals</Link>
                      <Link to="/hod/certificates" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">Bonafide &amp; Certificate Requests</Link>
                      <Link to="/hod/students" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">Department Students Roster</Link>
                      <Link to="/hod/attendance" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">Department Attendance Register</Link>
                    </div>

                    <div className="bg-[#35a5f1] text-white font-bold uppercase text-[11px] px-4 py-1.5 tracking-wider mt-1">
                      TW &amp; SH
                    </div>
                    <div className="divide-y divide-dotted divide-[#cbd5e1]">
                      <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">College/ Institute Login</Link>
                    </div>

                    <div className="bg-[#35a5f1] text-white font-bold uppercase text-[11px] px-4 py-1.5 tracking-wider mt-1">
                      CCIC
                    </div>
                    <div className="divide-y divide-dotted divide-[#cbd5e1]">
                      <Link to="/ccic/exams-portal" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">CCIC Exams Portal</Link>
                      <Link to="/ccic/affiliation-portal" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">CCIC Affiliation Portal</Link>
                    </div>
                  </div>
                )}
              </div>

              {/* 3. OTHERS SERVICES */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleSubMenu("others")}
                  className="w-full flex items-center justify-between px-4 py-2.5 bg-white hover:bg-slate-50 transition-colors text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <i className="fa-solid fa-gear text-slate-800 text-[13px] w-4 text-center shrink-0" />
                    <span className="font-semibold text-[13px] uppercase text-slate-800 tracking-normal" style={{ fontFamily: "'Mulish', sans-serif" }}>
                      OTHERS SERVICES
                    </span>
                  </div>
                  <i
                    className={`fa-solid fa-chevron-down text-slate-400 text-[10px] transition-transform duration-200 ${openSubMenu === "others" ? "rotate-180" : ""
                      }`}
                  />
                </button>

                {openSubMenu === "others" && (
                  <div className="bg-white border-t border-gray-100" style={{ fontFamily: "'Mulish', sans-serif" }}>
                    <div className="bg-[#35a5f1] text-white font-bold uppercase text-[11px] px-4 py-1.5 tracking-wider">
                      NEW FEATURES
                    </div>
                    <div className="divide-y divide-dotted divide-[#cbd5e1]">
                      {NEW_FEATURES_LINKS.map((item) => (
                        <Link
                          key={item.label}
                          to={item.to}
                          onClick={() => setMobileMenuOpen(false)}
                          className="px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors flex items-center justify-between gap-1.5"
                        >
                          <span>{item.label}</span>
                          {item.isNew && (
                            <img src={newGif} alt="New" className="h-[13px] w-auto inline-block shrink-0" />
                          )}
                        </Link>
                      ))}
                    </div>

                    <div className="bg-[#35a5f1] text-white font-bold uppercase text-[11px] px-4 py-1.5 tracking-wider mt-1">
                      INSTITUTIONS
                    </div>
                    <div className="divide-y divide-dotted divide-[#cbd5e1]">
                      <Link to="/circulars" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">Official Circulars &amp; Timetables</Link>
                      <Link to="/admin/dashboard" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">System Administration Panel</Link>
                    </div>

                    <div className="bg-[#35a5f1] text-white font-bold uppercase text-[11px] px-4 py-1.5 tracking-wider mt-1">
                      STAFF
                    </div>
                    <div className="divide-y divide-dotted divide-[#cbd5e1]">
                      <Link to="/staff/digital-evaluation" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">Digital Evaluation</Link>
                    </div>

                    <div className="bg-[#35a5f1] text-white font-bold uppercase text-[11px] px-4 py-1.5 tracking-wider mt-1">
                      POLYCET
                    </div>
                    <div className="divide-y divide-dotted divide-[#cbd5e1]">
                      <Link to="/student/doubts" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">AI Doubt Solver Assistant</Link>
                      <Link to="/polycet/apply" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">Apply for Polycet</Link>
                    </div>
                  </div>
                )}
              </div>

              {/* 4. AFFILIATED COLLEGES */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleSubMenu("colleges")}
                  className="w-full flex items-center justify-between px-4 py-2.5 bg-white hover:bg-slate-50 transition-colors text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <i className="fa-solid fa-gear text-slate-800 text-[13px] w-4 text-center shrink-0" />
                    <span className="font-semibold text-[13px] uppercase text-slate-800 tracking-normal" style={{ fontFamily: "'Mulish', sans-serif" }}>
                      AFFILIATED COLLEGES
                    </span>
                  </div>
                  <i
                    className={`fa-solid fa-chevron-down text-slate-400 text-[10px] transition-transform duration-200 ${openSubMenu === "colleges" ? "rotate-180" : ""
                      }`}
                  />
                </button>

                {openSubMenu === "colleges" && (
                  <div className="bg-white border-t border-gray-100" style={{ fontFamily: "'Mulish', sans-serif" }}>
                    <div className="bg-[#35a5f1] text-white font-bold uppercase text-[11px] px-4 py-1.5 tracking-wider">
                      DIPLOMA
                    </div>
                    <div className="divide-y divide-dotted divide-[#cbd5e1]">
                      <Link to="/admin/colleges" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">All Affiliated Polytechnic Colleges</Link>
                    </div>

                    <div className="bg-[#35a5f1] text-white font-bold uppercase text-[11px] px-4 py-1.5 tracking-wider mt-1">
                      TW &amp; SH
                    </div>
                    <div className="divide-y divide-dotted divide-[#cbd5e1]">
                      <Link to="/institutions/typewriting-shorthand" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">Typewriting &amp; Shorthand Institutions</Link>
                    </div>

                    <div className="bg-[#35a5f1] text-white font-bold uppercase text-[11px] px-4 py-1.5 tracking-wider mt-1">
                      CCIC
                    </div>
                    <div className="divide-y divide-dotted divide-[#cbd5e1]">
                      <Link to="/ccic/portal" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">CCIC Portal</Link>
                      <Link to="/ccic/affiliated-colleges" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">CCIC Affiliated Colleges</Link>
                    </div>
                  </div>
                )}
              </div>

              {/* 5. COURSES */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleSubMenu("courses")}
                  className="w-full flex items-center justify-between px-4 py-2.5 bg-white hover:bg-slate-50 transition-colors text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <i className="fa-solid fa-gear text-slate-800 text-[13px] w-4 text-center shrink-0" />
                    <span className="font-semibold text-[13px] uppercase text-slate-800 tracking-normal" style={{ fontFamily: "'Mulish', sans-serif" }}>
                      COURSES
                    </span>
                  </div>
                  <i
                    className={`fa-solid fa-chevron-down text-slate-400 text-[10px] transition-transform duration-200 ${openSubMenu === "courses" ? "rotate-180" : ""
                      }`}
                  />
                </button>

                {openSubMenu === "courses" && (
                  <div className="bg-white border-t border-gray-100" style={{ fontFamily: "'Mulish', sans-serif" }}>
                    <div className="bg-[#35a5f1] text-white font-bold uppercase text-[11px] px-4 py-1.5 tracking-wider">
                      DIPLOMA
                    </div>
                    <div className="divide-y divide-dotted divide-[#cbd5e1]">
                      <Link to="/courses" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">Diploma Courses List</Link>
                    </div>

                    <div className="bg-[#35a5f1] text-white font-bold uppercase text-[11px] px-4 py-1.5 tracking-wider mt-1">
                      TW &amp; SH
                    </div>
                    <div className="divide-y divide-dotted divide-[#cbd5e1]">
                      <Link to="/courses" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">Typewriting &amp; Shorthand</Link>
                    </div>

                    <div className="bg-[#35a5f1] text-white font-bold uppercase text-[11px] px-4 py-1.5 tracking-wider mt-1">
                      CCIC
                    </div>
                    <div className="divide-y divide-dotted divide-[#cbd5e1]">
                      <Link to="/courses" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">CCIC Courses</Link>
                    </div>
                  </div>
                )}
              </div>

              {/* 6. CONTACT-US Link */}
              <Link
                to="/contact-us"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-2.5 transition-colors ${location.pathname === "/contact-us"
                  ? "bg-blue-50 text-[#1e88e5]"
                  : "bg-white hover:bg-slate-50 text-slate-800"
                  }`}
              >
                <i className="fa-solid fa-phone text-[13px] w-4 text-center shrink-0" />
                <span className="font-semibold text-[13px] uppercase tracking-normal" style={{ fontFamily: "'Mulish', sans-serif" }}>
                  CONTACT-US
                </span>
              </Link>

              {/* 7. MORE */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleSubMenu("more")}
                  className="w-full flex items-center justify-between px-4 py-2.5 bg-white hover:bg-slate-50 transition-colors text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <i className="fa-solid fa-circle-info text-slate-800 text-[13px] w-4 text-center shrink-0" />
                    <span className="font-semibold text-[13px] uppercase text-slate-800 tracking-normal" style={{ fontFamily: "'Mulish', sans-serif" }}>
                      MORE
                    </span>
                  </div>
                  <i
                    className={`fa-solid fa-chevron-down text-slate-400 text-[10px] transition-transform duration-200 ${openSubMenu === "more" ? "rotate-180" : ""
                      }`}
                  />
                </button>

                {openSubMenu === "more" && (
                  <div className="bg-white border-t border-gray-100" style={{ fontFamily: "'Mulish', sans-serif" }}>
                    <div className="bg-[#35a5f1] text-white font-bold uppercase text-[11px] px-4 py-1.5 tracking-wider">
                      MORE
                    </div>
                    <div className="divide-y divide-dotted divide-[#cbd5e1]">
                      <Link to="/about-us" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">About-Us</Link>
                      <Link to="/privacy-policy" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">Privacy Policy</Link>
                      <Link to="/disclaimer" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">Disclaimer</Link>
                      <Link to="/hierarchy" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">Hierarchy</Link>
                      <Link to="/circulars" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">Notifications</Link>
                      <Link to="/student/community" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">Statewide Polytechnic Community</Link>
                      <Link to="/register/student" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">Student Registration</Link>
                      <Link to="/register/hod" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">HOD Registration</Link>
                    </div>

                    <div className="bg-[#35a5f1] text-white font-bold uppercase text-[11px] px-4 py-1.5 tracking-wider mt-1">
                      PORTAL
                    </div>
                    <div className="divide-y divide-dotted divide-[#cbd5e1]">
                      <Link to="/sitemap" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">Site Map</Link>
                      <Link to="/tenders" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">Tenders</Link>
                      <Link to="/circulars" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">Latest News Notifications</Link>
                    </div>

                    <div className="bg-[#35a5f1] text-white font-bold uppercase text-[11px] px-4 py-1.5 tracking-wider mt-1">
                      RTI
                    </div>
                    <div className="divide-y divide-dotted divide-[#cbd5e1]">
                      <Link to="/rti/full-details" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">Full details of Right to Information Act</Link>
                      <Link to="/rti/about" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">About Right to Information</Link>
                      <Link to="/rti/obligations" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">Obligations of Public Authority</Link>
                      <a
                        href="https://www.sbtet.telangana.gov.in/assets/files/PIO's,_APIOS_&_Appellate_authorities_of_SBTET.pdf"
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setMobileMenuOpen(false)}
                        className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors"
                      >
                        APIO/PIO/AA of SBTET
                      </a>
                      <Link to="/rti/how-to-request" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">How to Request For Information</Link>
                      <Link to="/rti/role-of-government" onClick={() => setMobileMenuOpen(false)} className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors">What is the role of central/State government</Link>
                      <a
                        href="https://www.sbtet.telangana.gov.in/assets/files/Draft_SBTET_RTI_manual.pdf"
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setMobileMenuOpen(false)}
                        className="block px-5 py-2 hover:bg-slate-50 hover:text-[#35a5f1] font-normal text-[13px] text-[#444444] transition-colors"
                      >
                        Information U/s 4(1)(b) of RTI Act 2025
                      </a>
                    </div>
                  </div>
                )}
              </div>

              {/* 8. LOGIN / USER SECTION */}
              <div>
                {user ? (
                  <div className="bg-[#35a5f1] text-white">
                    <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/20">
                      <div className="flex items-center gap-3 min-w-0">
                        <i className="fa-solid fa-user text-white text-[13px] w-4 text-center shrink-0" />
                        <span className="font-bold text-[11.5px] uppercase text-white tracking-wide truncate">
                          {user.fullName || user.username} ({user.role})
                        </span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 divide-x divide-white/20 text-center text-xs font-bold">
                      <Link
                        to={
                          user.role === "STUDENT"
                            ? "/student/dashboard"
                            : user.role === "HOD"
                              ? "/hod/dashboard"
                              : "/admin/dashboard"
                        }
                        onClick={() => setMobileMenuOpen(false)}
                        className="py-2.5 hover:bg-white/15 transition-colors uppercase tracking-wider text-white flex items-center justify-center gap-1.5"
                      >
                        <i className="fa-solid fa-gauge-high text-xs" />
                        <span>Dashboard</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          handleLogout();
                        }}
                        className="py-2.5 hover:bg-rose-600 transition-colors uppercase tracking-wider text-white flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <i className="fa-solid fa-right-from-bracket text-xs" />
                        <span>Logout</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full flex items-center gap-3 px-4 py-3 bg-[#35a5f1] hover:bg-[#2888c9] text-white transition-colors"
                  >
                    <i className="fa-solid fa-user text-white text-[13px] w-4 text-center shrink-0" />
                    <span className="font-bold text-[12px] uppercase tracking-wide text-white">
                      LOGIN
                    </span>
                  </Link>
                )}
              </div>

            </div>
          </div>
        </div>
      )}
    </header>
  );
}
