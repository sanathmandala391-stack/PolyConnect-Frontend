import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, ChevronRight, X, Clock, GraduationCap, CheckCircle } from "lucide-react";
import api from "../api/client";
import WhatsNew from "../WhatsNew";
import notificationIcon from "../images/ic.png";
import notificationRowIcon from "../images/row.png";
import sbLogo from "../images/sb.png";
import sbtet1 from "../images/sbtet1.png";
import sbtet2 from "../images/sbtet2.png";
import sbtet3 from "../images/sbtet3.png";
import sbtet4 from "../images/sbtet4.png";
import sbtetDip from "../images/sbtet-diploma.jpg";
import sbtetFbCover from "../images/sbtet-fb-cover.jpg";
import SbtetType from "../images/typewriter.jpg";
import newGif from "../images/new.gif";

// --- Stats Icons ---
const CertificateIcon = ({ className = "" }) => (
  <i className={`fa-solid fa-certificate text-[30px] leading-none ${className}`}></i>
);

const BullhornIcon = ({ className = "" }) => (
  <i className={`fa-solid fa-bullhorn text-[28px] leading-none ${className}`}></i>
);

const NameCorrectionIcon = ({ className = "" }) => (
  <i className={`fa-solid fa-rectangle-list text-[28px] leading-none ${className}`}></i>
);

// --- Course SVGs ---
export function DiplomaIcon({ className = "w-14 h-14 text-white shrink-0" }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="4" y="8" width="38" height="30" rx="3.5" strokeWidth="2.2" />
      <line x1="4" y1="15" x2="42" y2="15" strokeWidth="2" />
      <circle cx="9" cy="11.5" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="14" cy="11.5" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="19" cy="11.5" r="1.3" fill="currentColor" stroke="none" />
      <rect x="16" y="18" width="44" height="38" rx="3.5" strokeWidth="2.4" fill="none" />
      <line x1="16" y1="26" x2="60" y2="26" strokeWidth="2.2" />
      <circle cx="22" cy="22" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="27" cy="22" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="32" cy="22" r="1.4" fill="currentColor" stroke="none" />
      <g transform="translate(38 41)">
        <path
          d="M0 -9.5 L0 -7.5 M0 7.5 L0 9.5 M-9.5 0 L-7.5 0 M7.5 0 L9.5 0 M-6.7 -6.7 L-5.3 -5.3 M5.3 5.3 L6.7 6.7 M-6.7 6.7 L-5.3 5.3 M5.3 -5.3 L6.7 -6.7"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <circle cx="0" cy="0" r="6.2" strokeWidth="2.4" fill="none" />
        <circle cx="0" cy="0" r="2.2" fill="currentColor" stroke="none" />
      </g>
    </svg>
  );
}

export function TypeWritingIcon({ className = "w-14 h-14 text-white shrink-0" }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="6" y="8" width="46" height="34" rx="3.5" strokeWidth="2.3" />
      <rect x="11" y="13" width="6" height="6" rx="1.2" strokeWidth="1.8" />
      <rect x="21" y="13" width="6" height="6" rx="1.2" strokeWidth="1.8" />
      <rect x="31" y="13" width="6" height="6" rx="1.2" strokeWidth="1.8" />
      <rect x="41" y="13" width="6" height="6" rx="1.2" strokeWidth="1.8" />
      <rect x="11" y="23" width="6" height="6" rx="1.2" strokeWidth="1.8" />
      <rect x="41" y="23" width="6" height="6" rx="1.2" strokeWidth="1.8" />
      <circle cx="28" cy="26" r="3.5" strokeWidth="1.6" strokeDasharray="2 1.5" />
      <circle cx="28" cy="26" r="1.2" fill="currentColor" stroke="none" />
      <path
        d="M26 27 v14 c0 1.2 0.8 2.2 2 2.2 c1.2 0 2-1 2-2.2 v-5 h2 c1.2 0 2 0.8 2 2 v3 c0 1.5-1.2 2.8-2.8 2.8 c-1.5 0-2.5-1-2.5-2.2 v-2"
        strokeWidth="2.3"
      />
      <path
        d="M22 41 c-1.5 1.5-2 3.5-2 5.5 c0 4 3.5 7.5 7.5 7.5 c4.5 0 8.5-3.5 8.5-8 v-5"
        strokeWidth="2.2"
      />
      <circle cx="28" cy="55" r="2.5" strokeWidth="1.8" />
      <circle cx="28" cy="55" r="5" strokeWidth="1.5" strokeDasharray="2 2" />
    </svg>
  );
}

export function CcicIcon({ className = "w-14 h-14 text-white shrink-0" }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M7 24 h7 v24 h-7" strokeWidth="2.2" />
      <circle cx="7" cy="24" r="2.2" fill="currentColor" stroke="none" />
      <circle cx="7" cy="48" r="2.2" fill="currentColor" stroke="none" />
      <line x1="14" y1="36" x2="19" y2="36" strokeWidth="2" />
      <path d="M57 24 h-7 v24 h7" strokeWidth="2.2" />
      <circle cx="57" cy="24" r="2.2" fill="currentColor" stroke="none" />
      <circle cx="57" cy="48" r="2.2" fill="currentColor" stroke="none" />
      <line x1="50" y1="36" x2="45" y2="36" strokeWidth="2" />
      <g transform="translate(32 40)">
        <path
          d="M0 -11.5 L0 -9 M0 9 L0 11.5 M-11.5 0 L-9 0 M9 0 L11.5 0 M-8.1 -8.1 L-6.4 -6.4 M6.4 6.4 L8.1 8.1 M-8.1 8.1 L-6.4 6.4 M6.4 -6.4 L8.1 -8.1"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <circle cx="0" cy="0" r="8.2" strokeWidth="2.4" fill="none" />
        <circle cx="0" cy="0" r="4.2" strokeWidth="2" fill="none" />
      </g>
      <path
        d="M26 12 C26 7.5 38 7.5 38 12 C38 15 35 17 34 20 L34 32 L30 32 L30 20 C29 17 26 15 26 12 Z"
        strokeWidth="2.3"
        fill="none"
      />
      <path d="M29 8.5 L35 8.5 L35 12.5 L29 12.5 Z" strokeWidth="1.8" fill="none" />
      <line x1="32" y1="32" x2="32" y2="48" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

// --- Courses Data ---
// const COURSES_DATA = [
//   {
//     id: "diploma",
//     title: "Diploma",
//     subtitle: "3-Year Polytechnic Engineering Programs",
//     badge: "Polytechnic / Technical",
//     bgColor: "bg-[#2370db]",
//     hoverColor: "hover:bg-[#1d63c4]",
//     icon: DiplomaIcon,
//     bgImage: sbtetDip,
//     description:
//       "Comprehensive 3-year technical diploma engineering programs designed to build high-level practical engineering expertise across cutting-edge technical disciplines.",
//     duration: "3 Years (6 Semesters / Industrial Training)",
//     eligibility: "SSC (10th Class) Pass with POLYCET Rank",
//     programs: [
//       "Computer Engineering & Artificial Intelligence",
//       "Electronics & Communication Engineering (ECE)",
//       "Electrical & Electronics Engineering (EEE)",
//       "Mechanical & Automobile Engineering",
//       "Civil & Architectural Engineering",
//       "Information Technology (IT) & Cloud Systems",
//     ],
//   },
//   {
//     id: "twsh",
//     title: "Type Writing & Shorthand",
//     subtitle: "TWSH Technical Examinations & Certifications",
//     badge: "Commercial & Secretarial",
//     bgColor: "bg-[#00b4d8]",
//     hoverColor: "hover:bg-[#009ec0]",
//     icon: TypeWritingIcon,
//     bgImage: SbtetType,
//     description:
//       "State Board recognized Typewriting (English, Telugu, Hindi, Urdu) and Shorthand examinations certifying typing speeds, secretarial accuracy, and government job qualification standards.",
//     duration: "Graded Certification (Lower, Higher, High Speed)",
//     eligibility: "Matriculation (10th) or equivalent",
//     programs: [
//       "Typewriting English (Junior, Lower 30 WPM, Higher 45 WPM, High Speed)",
//       "Typewriting Telugu / Hindi / Urdu",
//       "Shorthand English (80 WPM, 100 WPM, 120 WPM, 150 WPM, 180 WPM)",
//       "Shorthand Telugu & Regional Languages",
//       "Secretarial Practice & Office Automation",
//     ],
//   },
//   {
//     id: "ccic",
//     title: "CCIC",
//     subtitle: "Certificate Courses In Computers & IT",
//     badge: "IT & Skill Development",
//     bgColor: "bg-[#00c853]",
//     hoverColor: "hover:bg-[#2EA893]",
//     icon: CcicIcon,
//     bgImage: null,
//     description:
//       "Craft Courses and Certificate Courses in Computers & IT (CCIC) empowering students and professionals with hands-on software development, hardware networking, and modern digital competencies.",
//     duration: "3 Months to 1 Year Modular Diplomas",
//     eligibility: "Intermediate (10+2) or SSC (10th)",
//     programs: [
//       "Certificate Course in Computer Applications (CCCA)",
//       "Hardware, Networking & Cybersecurity Maintenance",
//       "Full-Stack Web Technologies & Python Programming",
//       "Financial Accounting with Tally & GST Automation",
//       "AutoCAD & 3D Industrial Modeling",
//     ],
//   },
// ];

// --- Stats Items matching Images 3 & 4 (Dynamic from SBTET API) ---
const SBTET_STUDENT_SERVICES_API_PROXIED = "/sbtet-api/PreExamination/GetStudentServicesCounts";
const SBTET_STUDENT_SERVICES_API_DIRECT = "https://www.sbtet.telangana.gov.in/api/api/PreExamination/GetStudentServicesCounts";

const DEFAULT_SERVICES_COUNTS = {
  DDCCount: 31,
  DMMCount: 6248,
  MigrationCount: 2116,
  InterimCount: 42352,
  TranscriptsCount: 4321,
  NameCorrectionCount: 2429,
  BonafiedCount: 12809,
  TransferCount: 59953,
};

function StatCard({ label, count, suffix, icon: Icon }) {
  return (
    <div
      className="group border border-[#bcdffb] bg-white flex flex-col justify-between overflow-hidden text-center cursor-pointer transition-shadow duration-200 hover:shadow-md w-full h-[140px]"
      style={{ fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif" }}
    >
      <div className="relative bg-white px-1 pt-4 pb-3 flex-1 flex flex-col items-center justify-between overflow-hidden">
        <span className="block text-[13px] font-semibold text-[#2fa6f6] tracking-tight whitespace-nowrap mb-1 transition-all duration-300 ease-in-out group-hover:translate-y-4 group-hover:opacity-0">
          {label}
        </span>
        <div className="text-[#2fa6f6] my-auto flex items-center justify-center h-9 transition-all duration-300 ease-in-out group-hover:translate-y-8 group-hover:opacity-0">
          <Icon />
        </div>
        <div className="absolute inset-0 bg-[#2fa6f6] -translate-y-full group-hover:translate-y-0 transition-transform duration-700 ease-in-out flex items-center justify-center px-1 text-center overflow-hidden z-10 pointer-events-none">
          <span className="text-white font-semibold text-[16px] tracking-tight leading-tight select-none -translate-y-2 group-hover:translate-y-2 transition-transform duration-300 ease-in-out">
            {label}
          </span>
        </div>
      </div>

      <div className="bg-[#2fa6f6] text-white text-center py-2.5 px-1 select-none">
        <div className="font-bold text-[24px] sm:text-[25px] leading-tight tracking-tight">
          {count}
        </div>
        <div className="text-[11.5px] font-normal mt-0.5 leading-tight text-white whitespace-nowrap">
          {suffix}
        </div>
      </div>
    </div>
  );
}

function StatsRibbon() {
  const [counts, setCounts] = useState(() => {
    try {
      const cached = localStorage.getItem("sbtet_student_services_counts");
      if (cached) {
        return { ...DEFAULT_SERVICES_COUNTS, ...JSON.parse(cached) };
      }
    } catch {
      // ignore
    }
    return DEFAULT_SERVICES_COUNTS;
  });

  useEffect(() => {
    let isMounted = true;

    async function fetchCounts() {
      const endpoints = [
        SBTET_STUDENT_SERVICES_API_PROXIED,
        SBTET_STUDENT_SERVICES_API_DIRECT,
      ];

      for (const url of endpoints) {
        try {
          const res = await fetch(url, {
            headers: { Accept: "application/json" },
          });
          if (!res.ok) continue;

          const data = await res.json();
          const tableData =
            data?.Table?.[0] ??
            data?.Table1?.[0] ??
            (Array.isArray(data) ? data[0] : null) ??
            data;

          if (tableData && typeof tableData === "object" && isMounted) {
            setCounts((prev) => {
              const updated = {
                ...prev,
                ...tableData,
              };
              try {
                localStorage.setItem(
                  "sbtet_student_services_counts",
                  JSON.stringify(updated)
                );
              } catch {
                // ignore
              }
              return updated;
            });
            break;
          }
        } catch {
          // ignore and try next endpoint
        }
      }
    }

    fetchCounts();
    const interval = setInterval(fetchCounts, 60000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const statItems = [
    { label: "Migration", count: counts.MigrationCount ?? 2116, suffix: "Certificate Issued", icon: CertificateIcon },
    { label: "Interim", count: counts.InterimCount ?? 42352, suffix: "Certificate Issued", icon: CertificateIcon },
    { label: "Bonafied", count: counts.BonafiedCount ?? 12809, suffix: "Certificate Issued", icon: CertificateIcon },
    { label: "Transcript", count: counts.TranscriptsCount ?? 4321, suffix: "Transcript Issued", icon: BullhornIcon },
    { label: "Duplicate Memo", count: counts.DMMCount ?? 6248, suffix: "Memo Issued", icon: BullhornIcon },
    { label: "Duplicate ODC", count: counts.DDCCount ?? 31, suffix: "Certificate Issued", icon: CertificateIcon },
    { label: "Transfer", count: counts.TransferCount ?? 59953, suffix: "Certificate Issued", icon: CertificateIcon },
    { label: "Name Correction", count: counts.NameCorrectionCount ?? 2429, suffix: "Performed", icon: NameCorrectionIcon },
  ];

  return (
    <section className="w-full bg-white py-2" id="stats-ribbon-section">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-3 lg:gap-3.5">
        {statItems.map((item) => (
          <StatCard
            key={item.label}
            label={item.label}
            count={item.count}
            suffix={item.suffix}
            icon={item.icon}
          />
        ))}
      </div>
    </section>
  );
}

// Banner Slides
const BANNER_SLIDES = [
  { src: sbtet1, alt: "SBTET Banner 1" },
  { src: sbtet2, alt: "SBTET Banner 2" },
  { src: sbtet3, alt: "SBTET Banner 3" },
  { src: sbtet4, alt: "SBTET Banner 4" },
];

const EXTENDED_SLIDES = [...BANNER_SLIDES, BANNER_SLIDES[0]];
const SLIDE_INTERVAL_MS = 3000;
const NEW_GIF_URL = "/images/new.gif";

// Quick Links and External Links Lists
const QUICK_LINKS = [
  { label: "TG ECET Previous Papers (2017–2026)", url: "/ecet-papers", internal: true },
  { label: "Diploma Results", url: "/student/results", internal: true },
  { label: "POLYCET- Results", url: "https://tgpolycet.nic.in/", internal: false },
  { label: "Polycet", url: "https://polycet.sbtet.telangana.gov.in/", internal: false },
  { label: "College Websites", url: "https://dtets.cgg.gov.in/", internal: false },
  { label: "Exams Portal", url: "https://exams.sbtet.telangana.gov.in/", internal: false },
];

const EXTERNAL_LINKS = [
  { label: "http://www.nitttrc.ac.in/", url: "http://www.nitttrc.ac.in/", internal: false },
  { label: "https://dtets.cgg.gov.in/", url: "https://dtets.cgg.gov.in/", internal: false },
  { label: "http://mhrdnats.gov.in/", url: "http://mhrdnats.gov.in/", internal: false },
  { label: "https://www.aicte-india.org/", url: "https://www.aicte-india.org/", internal: false },
];

function parseNotificationDate(val) {
  if (!val) return null;
  if (typeof val === "number") return new Date(val);
  if (val instanceof Date) return isNaN(val.getTime()) ? null : val;
  const str = String(val).trim();
  if (!str) return null;

  const aspMatch = str.match(/\/Date\((\d+)\)\//);
  if (aspMatch) {
    const d = new Date(parseInt(aspMatch[1], 10));
    return isNaN(d.getTime()) ? null : d;
  }

  // Handle DD-MM-YYYY or DD/MM/YYYY
  const ddmmyyyy = str.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})(.*)$/);
  if (ddmmyyyy) {
    const p1 = parseInt(ddmmyyyy[1], 10);
    const p2 = parseInt(ddmmyyyy[2], 10);
    const year = parseInt(ddmmyyyy[3], 10);

    // Standard DD-MM-YYYY
    const d1 = new Date(year, p2 - 1, p1);
    const now = new Date();
    // If d1 is far in the future (> now + 1 day) and p1 <= 12, check if MM-DD-YYYY resolves an inverted date
    if (d1.getTime() > now.getTime() + 86400000 && p1 <= 12) {
      const d2 = new Date(year, p1 - 1, p2);
      if (!isNaN(d2.getTime()) && d2.getTime() <= now.getTime() + 86400000) {
        return d2;
      }
    }
    if (!isNaN(d1.getTime())) return d1;
  }

  const d = new Date(str);
  if (!isNaN(d.getTime())) {
    const now = new Date();
    // If date string is far in the future (> now + 1 day), check if day and month were swapped (e.g. 2026-12-10 for Oct 12)
    if (d.getTime() > now.getTime() + 86400000) {
      const day = d.getDate();
      const month = d.getMonth();
      const year = d.getFullYear();
      if (day <= 12) {
        const swapped = new Date(year, day - 1, month + 1);
        if (!isNaN(swapped.getTime()) && swapped.getTime() <= now.getTime() + 86400000) {
          return swapped;
        }
      }
    }
    return d;
  }
  return null;
}

function getNotificationPublishDate(itemOrDate) {
  if (!itemOrDate) return null;
  if (itemOrDate instanceof Date || typeof itemOrDate === "number" || typeof itemOrDate === "string") {
    return parseNotificationDate(itemOrDate);
  }

  // timeStamp is the authoritative arrival/publication timestamp recorded by the system
  const ts = parseNotificationDate(itemOrDate.timeStamp || itemOrDate.timestamp);
  const nd = parseNotificationDate(
    itemOrDate.NotificationDate || itemOrDate.date || itemOrDate.createdAt || itemOrDate.created_at
  );

  const now = new Date();
  if (ts && !isNaN(ts.getTime()) && ts.getTime() <= now.getTime() + 86400000) {
    return ts;
  }

  if (nd && !isNaN(nd.getTime())) {
    return nd;
  }

  return ts || null;
}

/**
 * Checks if a notification was published within the last 5 to 6 calendar days.
 * E.g., if published on 10th Oct, shows through 16th Oct.
 */
function isRecentNotification(itemOrDate, maxDays = 6) {
  const pubDate = getNotificationPublishDate(itemOrDate);
  if (!pubDate || isNaN(pubDate.getTime())) return false;

  const now = new Date();
  const pubMidnight = new Date(pubDate.getFullYear(), pubDate.getMonth(), pubDate.getDate()).getTime();
  const nowMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

  const diffDays = Math.floor((nowMidnight - pubMidnight) / (24 * 60 * 60 * 1000));
  return diffDays >= -1 && diffDays <= maxDays;
}

export default function HomePage() {
  const [notifications, setNotifications] = useState(() => {
    try {
      const cached = localStorage.getItem("pc_cache_circulars");
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.slice(0, 5);
        }
      }
    } catch {
      // Ignore parse error
    }
    return [];
  });
  const [loadingNotifications, setLoadingNotifications] = useState(() => {
    try {
      const cached = localStorage.getItem("pc_cache_circulars");
      return !cached;
    } catch {
      return true;
    }
  });
  const [notificationsError, setNotificationsError] = useState(false);

  // Link box active tab
  const [activeLinkTab, setActiveLinkTab] = useState("quick"); // 'quick' | 'external'

  // Course Details Modal
  const [selectedCourse, setSelectedCourse] = useState(null);

  // Carousel States
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    let isMounted = true;
    api
      .get("/sbtet/circulars")
      .then((res) => {
        if (!isMounted) return;
        if (Array.isArray(res.data)) {
          const sorted = [...res.data].sort(
            (a, b) =>
              new Date(b.timeStamp || b.NotificationDate || 0).getTime() -
              new Date(a.timeStamp || a.NotificationDate || 0).getTime()
          );
          try {
            localStorage.setItem("pc_cache_circulars", JSON.stringify(sorted));
          } catch {
            // storage full
          }
          setNotifications(sorted.slice(0, 5));
        }
      })
      .catch(() => {
        if (isMounted && notifications.length === 0) setNotificationsError(true);
      })
      .finally(() => {
        if (isMounted) setLoadingNotifications(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  // Auto-play timer
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => {
        if (prev >= BANNER_SLIDES.length) {
          return 1;
        }
        return prev + 1;
      });
      setIsTransitioning(true);
    }, SLIDE_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [isPaused]);

  // Tab visibility listener
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setIsPaused(true);
      } else {
        setIsPaused(false);
        setCurrentIndex((prev) => (prev >= BANNER_SLIDES.length ? 0 : prev));
        setIsTransitioning(false);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  const handleTransitionEnd = () => {
    if (currentIndex >= BANNER_SLIDES.length) {
      setIsTransitioning(false);
      setCurrentIndex(0);
    }
  };

  function goToNextSlide() {
    setIsTransitioning(true);
    setCurrentIndex((prev) => (prev >= BANNER_SLIDES.length ? 1 : prev + 1));
  }

  function goToPrevSlide() {
    if (currentIndex <= 0) {
      setIsTransitioning(false);
      setCurrentIndex(BANNER_SLIDES.length - 1);
    } else {
      setIsTransitioning(true);
      setCurrentIndex((prev) => prev - 1);
    }
  }

  return (
    <div className="space-y-2 sm:space-y-2.5">
      {/* 1. What's New Ticker (Exact match to Image 2) */}
      <WhatsNew />

      {/* 2. Top Hero Section: Split 50% Banner + 50% Notifications (Exact match to Image 2) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 items-stretch">
        {/* Left: Carousel Slider */}
        <div
          className="overflow-hidden relative bg-white h-[220px] sm:h-[300px] md:h-[340px] border border-[#cbd5e1] shadow-2xs flex items-center justify-center"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Previous Arrow */}
          <button
            type="button"
            onClick={goToPrevSlide}
            className="absolute left-0 inset-y-0 my-auto z-10 w-10 h-10 bg-[#9ad2f8] hover:bg-[#35a5f1] text-white flex items-center justify-center cursor-pointer transition-colors active:!transform-none"
            className="absolute left-0 inset-y-0 my-auto z-10 w-10 h-10 bg-[#35a5f1] opacity-50 hover:opacity-90 text-white flex items-center justify-center cursor-pointer transition-opacity duration-200 active:!transform-none"
            aria-label="Previous banner"
          >
            <svg
              viewBox="0 0 16 20"
              className="w-4 h-5"
              fill="none"
              aria-hidden="true"
            >
              <polyline
                points="11.5 3.5 5 10 11.5 16.5"
                stroke="#ffffff"
                strokeWidth="3.8"
                strokeLinecap="butt"
                strokeLinejoin="miter"
              />
            </svg>
          </button>

          {/* Next Arrow */}
          <button
            type="button"
            onClick={goToNextSlide}
            className="absolute right-0 inset-y-0 my-auto z-10 w-10 h-10 bg-[#9ad2f8] hover:bg-[#35a5f1] text-white flex items-center justify-center cursor-pointer transition-colors active:!transform-none"
            className="absolute right-0 inset-y-0 my-auto z-10 w-10 h-10 bg-[#35a5f1] opacity-50 hover:opacity-90 text-white flex items-center justify-center cursor-pointer transition-opacity duration-200 active:!transform-none"
            aria-label="Next banner"
          >
            <svg
              viewBox="0 0 16 20"
              className="w-4 h-5"
              fill="none"
              aria-hidden="true"
            >
              <polyline
                points="4.5 3.5 11 10 4.5 16.5"
                stroke="#ffffff"
                strokeWidth="3.8"
                strokeLinecap="butt"
                strokeLinejoin="miter"
              />
            </svg>
          </button>

          {/* Viewport */}
          <div className="relative w-full h-full overflow-hidden">
            <div
              className={`flex w-full h-full ${isTransitioning ? "transition-transform duration-700 ease-in-out" : ""
                }`}
              style={{
                transform: `translate3d(-${Math.min(currentIndex, BANNER_SLIDES.length) * 100}%, 0, 0)`,
              }}
              onTransitionEnd={handleTransitionEnd}
            >
              {EXTENDED_SLIDES.map((slide, index) => (
                <div key={`${slide.src}-${index}`} className="w-full h-full shrink-0 flex items-center justify-center bg-white">
                  <img
                    src={slide.src}
                    alt={slide.alt}
                    className="block w-full h-full object-cover"
                    draggable="false"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Top Notifications Card (Exact match to Image 2) */}
        <div
          className="bg-white border border-[#cbd5e1] flex flex-col justify-between overflow-hidden shadow-2xs select-none h-auto lg:h-[340px]"
          style={{ fontFamily: "'Mulish', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" }}
        >
          <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
            {/* Header */}
            <div className="px-4 py-2 border-b border-[#cbd5e1] flex items-center gap-2 bg-white shrink-0">
              <img
                src={notificationIcon}
                alt="Notifications"
                className="w-[18px] h-[18px] shrink-0 object-contain"
              />
              <h2 className="text-[15px] font-normal text-[#2196f3] tracking-normal m-0 p-0">
                Notifications
              </h2>
            </div>

            {/* List */}
            <div className="px-5 pt-2 pb-1 flex-1 min-h-0 overflow-hidden">
              {loadingNotifications ? (
                <div className="py-8 text-center text-xs text-gov-slate">
                  <div className="inline-block w-6 h-6 border-2 border-[#2196f3] border-t-transparent rounded-full animate-spin mb-2"></div>
                  <p>Fetching notifications from server…</p>
                </div>
              ) : notificationsError || notifications.length === 0 ? (
                <div className="py-8 text-center text-xs text-gov-slate">
                  No notifications recorded currently.
                </div>
              ) : (
                <ul className="list-none m-0 p-0">
                  {notifications.slice(0, 5).map((n, idx) => (
                    <li key={n.ID || idx} className="py-[4px]">
                      <a
                        href={n.Url || n.link || "/circulars"}
                        target={n.Url ? "_blank" : "_self"}
                        rel={n.Url ? "noopener noreferrer" : undefined}
                        className="flex items-start gap-2 no-underline group"
                      >
                        <span className="mt-[2px] shrink-0 inline-flex items-center justify-center">
                          <img
                            src={notificationRowIcon}
                            alt=""
                            className="w-[18px] h-[14px]"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        </span>

                        <div
                          className="text-[13px] leading-[1.38] font-normal tracking-[0.005em]"
                          style={{ fontFamily: "'Mulish', sans-serif" }}
                        >
                          <span className="text-[#222222] font-normal mr-2 inline-block">
                            {n.NotificationDate
                              ? new Date(n.NotificationDate)
                                .toLocaleDateString("en-GB", {
                                  day: "2-digit",
                                  month: "2-digit",
                                  year: "numeric",
                                })
                                .replace(/\//g, "-")
                              : n.date || ""}
                          </span>
                          <span className="text-[#2196f3] group-hover:underline font-normal">
                            {n.Title || n.title}
                            {isRecentNotification(n) && (
                              <img
                                src={newGif || NEW_GIF_URL}
                                alt="New"
                                className="inline-block h-[13px] w-auto align-middle ml-1.5 select-none"
                                onError={(e) => {
                                  if (!e.currentTarget.dataset.retried) {
                                    e.currentTarget.dataset.retried = "true";
                                    e.currentTarget.src = NEW_GIF_URL;
                                  } else {
                                    e.currentTarget.style.display = "none";
                                  }
                                }}
                              />
                            )}
                          </span>
                        </div>
                      </a>

                      {idx < Math.min(notifications.length, 5) - 1 && (
                        <div className="mt-[5px] border-b border-dotted border-[#222222]" />
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* View All Button */}
          <div className="flex justify-end shrink-0 mt-auto bg-white">
            <Link
              to="/circulars"
              className="bg-[#2ca0f6] hover:bg-[#1e88e5] text-white text-[14px] font-normal px-6 py-1.5 rounded-none transition-colors border-none outline-none focus:outline-none focus-visible:outline-none select-none"
            >
              View All
            </Link>
          </div>
        </div>
      </div>

      {/* 3. Stats Section Header Strip (Exact match to Images 3 & 4) */}
      <div className="bg-[#35a5f1] py-2 px-4 mt-2 shadow-2xs">
        <p className="text-center text-white text-[12.5px] font-normal tracking-wide m-0" style={{ fontFamily: "Mulish" }}>
          Student services statistics
        </p>
      </div>

      {/* 4. Stats Ribbon: 8 Cards (Exact match to Images 3 & 4) */}
      <StatsRibbon />

      {/* 5. 3-Box Section: Quick Links | SBTET Facebook | Latest News (Exact Same Dimensions to Image 4) */}
      <section className="w-full my-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 items-stretch">
          {/* BOX 1 (LEFT): Quick Links & External Links Tabbed Card */}
          <div
            className="bg-white border border-[#c8d1db] flex flex-col justify-start overflow-hidden h-[280px] sm:h-[320px] md:h-[330px] shadow-2xs"
            style={{ fontFamily: "Segoe UI, Roboto, Helvetica, Arial, sans-serif" }}
          >
            {/* Tabs Header */}
            <div className="flex items-stretch border-b border-[#cbd5e1] bg-[#f1f5f9]">
              <button
                type="button"
                onClick={() => setActiveLinkTab("quick")}
                className={`flex-1 py-2 px-4 text-[13.5px] transition-colors cursor-pointer border-none text-center ${activeLinkTab === "quick"
                  ? "bg-[#2196f3] text-white font-semibold"
                  : "bg-[#e9ecef] text-[#475569] font-medium hover:bg-[#dee2e6]"
                  }`}
              >
                Quick Links
              </button>
              <button
                type="button"
                onClick={() => setActiveLinkTab("external")}
                className={`flex-1 py-2 px-4 text-[13.5px] transition-colors cursor-pointer border-none text-center ${activeLinkTab === "external"
                  ? "bg-[#2196f3] text-white font-semibold"
                  : "bg-[#e9ecef] text-[#475569] font-medium hover:bg-[#dee2e6]"
                  }`}
              >
                External Links
              </button>
            </div>

            {/* Links List Content */}
            <div
              className="p-4 flex-1 overflow-y-auto no-scrollbar"
              style={{ fontFamily: "'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif" }}
            >
              {activeLinkTab === "quick" ? (
                <ul className="list-none m-0 p-0 space-y-3.5">
                  {QUICK_LINKS.map((link) => (
                    <li key={link.label}>
                      {link.internal ? (
                        <Link
                          to={link.url}
                          className="flex items-center text-[16px] text-[#337ab7] hover:text-[#23527c] no-underline group cursor-pointer"
                        >
                          <i className="fa fa-arrow-circle-right text-[#286090] group-hover:text-[#23527c] text-[18px] shrink-0 leading-none mr-2.5">&nbsp;</i>
                          <span className="group-hover:underline leading-normal">{link.label}</span>
                        </Link>
                      ) : (
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center text-[16px] text-[#337ab7] hover:text-[#23527c] no-underline group cursor-pointer"
                        >
                          <i className="fa fa-arrow-circle-right text-[#286090] group-hover:text-[#23527c] text-[18px] shrink-0 leading-none mr-2.5">&nbsp;</i>
                          <span className="group-hover:underline leading-normal">{link.label}</span>
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <ul className="list-none m-0 p-0 space-y-3.5">
                  {EXTERNAL_LINKS.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center text-[15px] text-[#337ab7] hover:text-[#23527c] no-underline group cursor-pointer"
                      >
                        <i className="fa fa-arrow-circle-right text-[#286090] group-hover:text-[#23527c] text-[18px] shrink-0 leading-none mr-2.5">&nbsp;</i>
                        <span className="group-hover:underline leading-snug">{link.label}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* BOX 2 (MIDDLE): SBTET Telangana Facebook Social Widget Card (Matching Real SBTET Official Portal) */}
          <div
            className="bg-white border border-[#c8d1db] flex flex-col overflow-hidden h-[280px] sm:h-[320px] md:h-[330px] shadow-2xs select-none"
            style={{ fontFamily: "Segoe UI, Roboto, Helvetica, Arial, sans-serif" }}
          >
            {/* SBTET Masab Tank Building Cover Header */}
            <div className="relative w-full h-[125px] sm:h-[135px] md:h-[145px] bg-[#e2e8f0] overflow-hidden shrink-0">
              <img
                src={sbtetFbCover}
                alt="SBTET Campus Masab Tank Hyderabad"
                className="w-full h-full object-cover object-top"
              />
              {/* Circular Facebook Badge Link */}
              <a
                href="https://www.facebook.com/profile.php?id=100076925755314&ref=embed_page#"
                target="_blank"
                rel="noopener noreferrer"
                className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-[#1877f2] hover:bg-[#166fe5] flex items-center justify-center text-white shadow-xs transition-transform hover:scale-110 no-underline"
                title="Visit SBTET Official Facebook Page"
              >
                <i className="fa-brands fa-facebook-f text-xs leading-none"></i>
              </a>
            </div>

            {/* Profile Card Body Overlay */}
            <div className="relative z-10 bg-white rounded-t-[14px] -mt-5 px-4 pt-1 pb-3 sm:pb-3.5 flex-1 flex flex-col justify-between">
              {/* Top Row: Circular Emblem + Name & Followers */}
              <div className="flex items-center gap-3">
                <div className="relative shrink-0 -mt-6 sm:-mt-7">
                  <img
                    src={sbLogo}
                    alt="SBTET Emblem"
                    className="w-14 h-14 sm:w-16 sm:h-16 rounded-full border-[3px] border-white shadow-md object-contain bg-white"
                  />
                </div>
                <div className="min-w-0 pt-0.5">
                  <h3 className="text-[15.5px] sm:text-[16.5px] font-bold text-[#050505] tracking-tight leading-tight m-0 truncate">
                    SBTET, Telangana
                  </h3>
                  <p className="text-[11.5px] sm:text-[12px] text-[#65676B] font-normal m-0 mt-0.5 leading-tight">
                    3.2K followers
                  </p>
                </div>
              </div>

              {/* Category Info */}
              <div className="flex items-center gap-2 text-[#050505] text-[13px] font-medium my-auto pt-1">
                <svg className="w-4 h-4 text-black shrink-0 fill-current" viewBox="0 0 24 24">
                  <path d="M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z" />
                </svg>
                <span>Education</span>
              </div>

              {/* Action Button: Official Facebook Follow */}
              <a
                href="https://www.facebook.com/profile.php?id=100076925755314&ref=embed_page#"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-[#1877f2] hover:bg-[#166fe5] active:bg-[#1465d2] text-white py-2 px-4 rounded-[6px] font-semibold text-[13.5px] flex items-center justify-center gap-2 transition-all no-underline shadow-2xs hover:shadow-xs cursor-pointer"
              >
                {/* Facebook Follow Icon (ID badge with plus) */}
                <svg className="w-4 h-4 fill-white shrink-0" viewBox="0 0 24 24">
                  <path d="M14 2H10C8.9 2 8 2.9 8 4v1H5c-1.1 0-2 .9-2 2v13c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2h-3V4c0-1.1-.9-2-2-2zm-4 2h4v1h-4V4zm3 8h2v2h-2v2h-2v-2H9v-2h2v-2h2v2z" />
                </svg>
                <span>Follow</span>
              </a>
            </div>
          </div>

          {/* BOX 3 (RIGHT): Latest News Card with View All Button */}
          <div
            className="bg-white border border-[#c8d1db] flex flex-col justify-between overflow-hidden shadow-2xs"
            style={{ fontFamily: "Segoe UI, Roboto, Helvetica, Arial, sans-serif" }}
          >
            <div>
              {/* Header */}
              <div className="px-4 py-2 border-b border-[#cbd5e1] flex items-center gap-2 bg-white">
                <img
                  src={notificationIcon}
                  alt="Latest News"
                  className="w-[18px] h-[18px] shrink-0 object-contain"
                />
                <h2 className="text-[15px] font-normal text-[#2196f3] tracking-normal m-0 p-0">
                  Latest News
                </h2>
              </div>

              {/* List */}
              <div className="px-3 sm:px-4 pt-2 pb-1">
                {loadingNotifications ? (
                  <div className="py-8 text-center text-xs text-gov-slate">
                    <div className="inline-block w-6 h-6 border-2 border-[#2196f3] border-t-transparent rounded-full animate-spin mb-2"></div>
                    <p>Fetching news from server…</p>
                  </div>
                ) : notificationsError || notifications.length === 0 ? (
                  <div className="py-8 text-center text-xs text-gov-slate">
                    No latest circulars recorded currently.
                  </div>
                ) : (
                  <ul className="list-none m-0 p-0">
                    {notifications.slice(0, 5).map((n, idx) => (
                      <li key={n.ID || idx} className="py-1">
                        <a
                          href={n.Url || n.link || "/circulars"}
                          target={n.Url ? "_blank" : "_self"}
                          rel={n.Url ? "noopener noreferrer" : undefined}
                          className="flex items-start gap-2 no-underline group"
                        >
                          <span className="mt-[3px] shrink-0 inline-flex items-center justify-center">
                            <img
                              src={notificationRowIcon}
                              alt=""
                              className="w-[20px] h-[15px]"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          </span>

                          <div className="text-[12.5px] leading-[22px] font-normal tracking-[0.01em]">
                            <span className="text-[#222222] font-normal mr-2 inline-block">
                              {n.NotificationDate
                                ? new Date(n.NotificationDate)
                                  .toLocaleDateString("en-GB", {
                                    day: "2-digit",
                                    month: "2-digit",
                                    year: "numeric",
                                  })
                                  .replace(/\//g, "-")
                                : n.date || ""}
                            </span>
                            <span className="text-[#2196f3] font-normal">
                              {n.Title || n.title}
                              {isRecentNotification(n) && (
                                <img
                                  src={newGif || NEW_GIF_URL}
                                  alt="New"
                                  className="inline-block h-[13px] w-auto align-middle ml-1.5 select-none"
                                  onError={(e) => {
                                    if (!e.currentTarget.dataset.retried) {
                                      e.currentTarget.dataset.retried = "true";
                                      e.currentTarget.src = NEW_GIF_URL;
                                    } else {
                                      e.currentTarget.style.display = "none";
                                    }
                                  }}
                                />
                              )}
                            </span>
                          </div>
                        </a>

                        {idx < Math.min(notifications.length, 5) - 1 && (
                          <div className="mt-1.5 border-b-[1.2px] border-dotted border-[#cbd5e1]" />
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* View All Button */}
            <div className="flex justify-end mt-auto border-t border-[#f1f5f9]">
              <Link
                to="/circulars"
                className="bg-[#2196f3] hover:bg-[#1e88e5] text-white text-[14px] font-normal px-6 py-1.5 rounded-none transition-colors border-none outline-none focus:outline-none focus-visible:outline-none select-none"
              >
                View All
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Courses Section */}
      <section id="our-courses-section" className="w-full my-6">
        <div className="text-center mb-5 sm:mb-7">
          <h2
            className="uppercase text-[#001c44] select-none"
            style={{
              fontFamily: "Arial, Helvetica, sans-serif",
              fontSize: "24px",
              fontWeight: 600,
              letterSpacing: "1px",
              lineHeight: "1.2",
              margin: 0,
            }}
          >
            OUR COURSES
          </h2>
        </div>

        {/* 3 Course Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 lg:gap-6 items-stretch">
          {/* CARD 1: Diploma */}
          <div
            id="course-card-diploma"
            onClick={() => setSelectedCourse(COURSES_DATA[0])}
            className="group relative bg-[#2370db] text-white rounded-[4px] shadow-[0_4px_10px_rgba(0,0,0,0.12)] hover:shadow-[0_8px_20px_rgba(35,112,219,0.28)] transition-all duration-200 cursor-pointer min-h-[120px] sm:min-h-[140px] md:min-h-[150px] lg:h-[154px] flex items-center px-5 sm:px-7 py-4 sm:py-5 select-none overflow-hidden"
            style={{ fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif" }}
          >
            <div
              className="absolute inset-0 bg-cover bg-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              style={{ backgroundImage: `url(${sbtetDip})` }}
            />
            <div className="absolute inset-0 bg-[#2370db]/70 group-hover:bg-[#1d63c4]/70 transition-colors duration-300" />

            <div className="relative flex items-center gap-4 sm:gap-5 w-full z-10">
              <div className="shrink-0">
                <DiplomaIcon className="w-[44px] h-[44px] sm:w-[56px] sm:h-[56px] text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-[19px] sm:text-[23px] font-bold text-white tracking-tight leading-tight m-0">
                  Diploma
                </h3>
              </div>
            </div>
          </div>

          {/* CARD 2: Type Writing & Shorthand */}
          <div
            id="course-card-twsh"
            onClick={() => setSelectedCourse(COURSES_DATA[1])}
            className="group relative bg-[#00b4d8] text-white rounded-[4px] shadow-[0_4px_10px_rgba(0,0,0,0.12)] hover:shadow-[0_8px_20px_rgba(0,180,216,0.28)] transition-all duration-200 cursor-pointer min-h-[120px] sm:min-h-[140px] md:min-h-[150px] lg:h-[154px] flex items-center px-5 sm:px-7 py-4 sm:py-5 select-none overflow-hidden"
            style={{ fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif" }}
          >
            <div
              className="absolute inset-0 bg-cover bg-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              style={{ backgroundImage: `url(${SbtetType})` }}
            />
            <div className="absolute inset-0 bg-[#00b4d8]/70 group-hover:bg-[#009ec0]/70 transition-colors duration-300" />

            <div className="relative flex items-center gap-4 sm:gap-5 w-full z-10">
              <div className="shrink-0">
                <TypeWritingIcon className="w-[44px] h-[44px] sm:w-[56px] sm:h-[56px] text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-[18px] sm:text-[21px] font-bold text-white tracking-tight leading-snug m-0">
                  Type Writing &amp; Shorthand
                </h3>
              </div>
            </div>
          </div>

          {/* CARD 3: CCIC */}
          <div
            id="course-card-ccic"
            onClick={() => setSelectedCourse(COURSES_DATA[2])}
            className="group relative bg-[#00c853] hover:bg-[#2EA893] text-white rounded-[4px] shadow-[0_4px_10px_rgba(0,0,0,0.12)] hover:shadow-[0_8px_20px_rgba(46,168,147,0.28)] transition-all duration-300 cursor-pointer min-h-[120px] sm:min-h-[140px] md:min-h-[150px] lg:h-[154px] flex items-center px-5 sm:px-7 py-4 sm:py-5 select-none overflow-hidden"
            style={{ fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif" }}
          >
            <div className="relative flex items-center gap-4 sm:gap-5 w-full z-10">
              <div className="shrink-0">
                <CcicIcon className="w-[44px] h-[44px] sm:w-[56px] sm:h-[56px] text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-[19px] sm:text-[23px] font-bold text-white tracking-tight leading-tight m-0">
                  CCIC
                </h3>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Course Detail Modal */}
      {
        selectedCourse && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn"
            onClick={() => setSelectedCourse(null)}
          >
            <div
              className="bg-white rounded-lg shadow-2xl max-w-lg w-full overflow-hidden border border-gray-200 animate-scaleUp"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className={`${selectedCourse.bgColor} p-6 text-white relative`}>
                <button
                  type="button"
                  onClick={() => setSelectedCourse(null)}
                  className="absolute top-4 right-4 text-white/80 hover:text-white p-1 rounded-full hover:bg-white/20 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
                <div className="inline-block px-3 py-1 bg-white/20 rounded-full text-xs font-semibold uppercase tracking-wider mb-2">
                  {selectedCourse.badge}
                </div>
                <h3 className="text-2xl font-bold tracking-tight">{selectedCourse.title}</h3>
                <p className="text-white/90 text-sm mt-1">{selectedCourse.subtitle}</p>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto no-scrollbar">
                <p className="text-gray-700 text-sm leading-relaxed">{selectedCourse.description}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="bg-gray-50 p-3 rounded border border-gray-200">
                    <div className="flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      <Clock className="w-3.5 h-3.5 text-[#2196f3]" />
                      Duration
                    </div>
                    <p className="text-gray-800 text-xs font-medium mt-1">{selectedCourse.duration}</p>
                  </div>

                  <div className="bg-gray-50 p-3 rounded border border-gray-200">
                    <div className="flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      <GraduationCap className="w-3.5 h-3.5 text-[#00c853]" />
                      Eligibility
                    </div>
                    <p className="text-gray-800 text-xs font-medium mt-1">{selectedCourse.eligibility}</p>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                    Specializations &amp; Key Modules
                  </h4>
                  <ul className="space-y-1.5 list-none p-0 m-0">
                    {selectedCourse.programs.map((prog, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-gray-700">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{prog}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedCourse(null)}
                  className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 text-xs font-semibold rounded transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )
      }
    </div >
  );
}
