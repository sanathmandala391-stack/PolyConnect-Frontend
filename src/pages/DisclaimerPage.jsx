import { useEffect } from "react";
import { Link } from "react-router-dom";
import banner2Svg from "../images/banner-2.svg";

const DISCLAIMER_POINTS = [
  "The information within the site is periodically updated.",
  "All the contents of this site are only for general information or use.",
  "Although utmost care has been taken to keep data updated on the basis of information from various sources, SBTET TS is not responsible and liable for any damages arising out of use, reference to, or reliance on any information contained within the site.",
  "The copyright of the proprietary material contained in this website remains solely with SBTET TS.",
  "SBTET TS may provide, as a convenience, links to websites operated by other entities and persons, but does not endorse or accept any responsibility for the content, or the use of such websites.",
  "SBTET TS shall not be held responsible for any loss or legal implications on account of flaws in the information/database.",
];

export default function DisclaimerPage() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    document.title =
      "Disclaimer | State Board of Technical Education and Training Telangana";
  }, []);

  return (
    <div className="w-full min-h-[calc(100vh-250px)] bg-white sbtet-disclaimer-page">
      <style>{`
        .sbtet-disclaimer-page {
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
          font-family: 'Mulish', Arial, Helvetica, sans-serif;
        }
        @media (max-width: 1200px) {
          .sbtet-disclaimer-page .responsive-disclaimer-container {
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
          className="responsive-disclaimer-container max-w-[1320px] w-full mx-auto px-4 sm:px-6 md:px-8 flex items-center text-[12px] sm:text-[13.5px] overflow-x-auto whitespace-nowrap"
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
            Disclaimer
          </span>
        </div>
      </div>

      {/* 2. Main Page Content */}
      <div
        className="responsive-disclaimer-container max-w-[1320px] w-full mx-auto px-4 sm:px-6 md:px-8 pt-6 sm:pt-9 pb-16"
        style={{ marginLeft: "125px" }}
      >
        <div className="flex flex-col lg:flex-row items-center lg:items-start justify-between gap-8 lg:gap-10">
          {/* Left Column */}
          <div className="w-full flex-1 max-w-[960px] flex flex-col pt-1.5">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-[3.5px] h-[22px] bg-[#28a745] rounded-xs shrink-0" />
              <h1
                className="text-[18px] sm:text-[21px] text-[#222943] font-semibold tracking-normal"
                style={{ fontFamily: "'Mulish', Arial, sans-serif" }}
              >
                Disclaimer
              </h1>
            </div>

            <p
              className="text-[13.5px] sm:text-[14px] text-[#555b68] leading-[26px] font-normal mb-5"
              style={{ fontFamily: "'Mulish', Arial, sans-serif" }}
            >
              The official website of STATE BOARD OF TECHNICAL EDUCATION AND TRAINING, TELANGANA is www.sbtet.telangana.gov.in
            </p>

            <ul className="space-y-3 pl-1">
              {DISCLAIMER_POINTS.map((point, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-[13.5px] sm:text-[14px] text-[#3f4654] leading-[26px]"
                >
                  <span className="inline-flex items-center gap-1.5 shrink-0 mt-[2px]">
                    <span className="w-[4.5px] h-[4.5px] rounded-full bg-[#222943] inline-block" />
                    <span className="text-[#28a745] font-bold text-[14px] leading-none">&raquo;</span>
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right Column */}
          <div className="shrink-0 w-full lg:w-auto flex justify-center lg:justify-end items-start pt-4">
            <img
              src={banner2Svg}
              alt="Disclaimer Banner"
              className="w-full max-w-[240px] sm:max-w-[260px] md:max-w-[280px] h-auto object-contain select-none mx-auto lg:mx-0"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
