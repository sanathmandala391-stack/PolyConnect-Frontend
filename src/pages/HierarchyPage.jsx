import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import adminChartImg from "../images/hierarchy-administration.jpg";
import examChartImg from "../images/hierarchy-examinations.jpg";

export default function HierarchyPage() {
  const [activeTab, setActiveTab] = useState("administration"); // "administration" | "examinations"

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    document.title =
      "Hierarchy | State Board of Technical Education and Training Telangana";
  }, []);

  return (
    <div className="w-full min-h-[calc(100vh-250px)] bg-white sbtet-hierarchy-page">
      <style>{`
        .sbtet-hierarchy-page {
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
          font-family: 'Mulish', Arial, Helvetica, sans-serif;
        }
        @media (max-width: 1200px) {
          .sbtet-hierarchy-page .responsive-hierarchy-container {
            margin-left: 0 !important;
            padding-left: 1rem !important;
            padding-right: 1rem !important;
          }
        }
      `}</style>

      {/* 1. Header Breadcrumb Bar */}
      <div
        className="w-full bg-[#e9ecef] border-b border-[#dee2e6] min-h-[36px] sm:h-[38px] flex items-center py-1 sm:py-0"
        style={{ boxSizing: "border-box" }}
      >
        <div
          className="responsive-hierarchy-container max-w-[1320px] w-full mx-auto px-4 sm:px-6 md:px-8 flex items-center text-[12px] sm:text-[13.5px] overflow-x-auto whitespace-nowrap"
          style={{ marginLeft: "123px" }}
        >
          <Link
            to="/"
            className="text-[black] font-normal cursor-pointer hover:underline"
            style={{ fontFamily: "'Open Sans', Arial, sans-serif", fontWeight: "600" }}
          >
            Home
          </Link>
          <span
            className="text-[black] mx-1.5 font-normal select-none"
            style={{ fontFamily: "Mulish, sans-serif", fontWeight: "590" }}
          >
            /
          </span>
          <Link
            to="/sitemap"
            className="text-[black] font-normal cursor-pointer hover:underline"
            style={{ fontFamily: "Mulish, sans-serif", fontWeight: "590" }}
          >
            More
          </Link>
          <span
            className="text-[black] mx-1.5 font-normal select-none"
            style={{ fontFamily: "Mulish, sans-serif", fontWeight: "590" }}
          >
            /
          </span>
          <span
            className="text-[#6c757d] font-semibold"
            style={{ fontFamily: "'Open Sans', Arial, sans-serif" }}
          >
            Hierarchy
          </span>
        </div>
      </div>

      {/* 2. Tabs + Chart Content */}
      <div
        className="responsive-hierarchy-container max-w-[1320px] w-full mx-auto px-4 sm:px-6 md:px-8 pt-6 pb-16"
        style={{ marginLeft: "125px" }}
      >
        {/* SBTET Pill Tabs: Administration | Examinations */}
        <div className="border-b border-[#dee2e6] pb-3 mb-5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("administration")}
            className={`px-4 py-2 text-[13px] font-semibold rounded-[4px] transition-colors cursor-pointer border ${
              activeTab === "administration"
                ? "bg-[#15a596] text-white border-[#15a596]"
                : "bg-white text-[#444444] border-[#dee2e6] hover:bg-slate-50"
            }`}
          >
            Administration
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("examinations")}
            className={`px-4 py-2 text-[13px] font-semibold rounded-[4px] transition-colors cursor-pointer border ${
              activeTab === "examinations"
                ? "bg-[#15a596] text-white border-[#15a596]"
                : "bg-white text-[#444444] border-[#dee2e6] hover:bg-slate-50"
            }`}
          >
            Examinations
          </button>
        </div>

        <h1 className="text-[18px] sm:text-[20px] font-semibold text-[#222943] mb-4">
          {activeTab === "administration" ? "Administration" : "Examinations"}
        </h1>

        <div className="flex justify-center">
          <img
            src={activeTab === "administration" ? adminChartImg : examChartImg}
            alt={
              activeTab === "administration"
                ? "SBTET Administration Organizational Hierarchy"
                : "SBTET Examinations Organizational Hierarchy"
            }
            className="w-full max-w-[920px] h-auto object-contain"
          />
        </div>
      </div>
    </div>
  );
}
