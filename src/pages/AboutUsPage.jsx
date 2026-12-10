import { useEffect } from "react";
import { Link } from "react-router-dom";
import banner2Svg from "../images/banner-2.svg";

const ABOUT_POINTS = [
  "To frame policies for Technical Education",
  "To review and revise the syllabi as per requirements of the society",
  "To supervise the teaching in technical institutions",
  "To conduct examinations and award Certificates",
  "To design new courses and establish them at various Polytechnics to establish and develop liaison with industry",
  "To affiliate educational institutions and accord recognition",
  "To impart training for the teachers of technical institutions",
  "To design material and make them available to students",
  "To prescribe Syllabus for various Technical Courses at Under-Graduate level",
];

const BOARD_FUNCTIONS = [
  "To advise the Government on the coordinated development of Technical Education in the State at all levels below Under-Graduate level",
  "To work in liaison with SRC (Southern Regional Committee) of AICTE",
  "Formulation of schemes in the State",
  "To affiliate or recognise institutions conducting courses below Under-Graduate level and prescribe courses of study for them",
  "To inspect institutes periodically and ensure that the standards of the courses and the instructional facilities provided are satisfactory",
  "To conduct examinations and award Diploma and Certificates conforming to the minimum standards prescribed by the AICTE",
  "To establish and develop co-operative relationships with industry and commerce",
];

const MAJOR_AREAS = [
  "Curriculum and Academic Standards",
  "Examinations",
  "Inspection and Affiliation",
  "Liaison with industry",
  "Growth and Development of Technical Education",
];

function ChevronBullet({ text }) {
  return (
    <li className="flex items-start gap-2.5 text-[13.5px] sm:text-[14px] text-[#555b68] leading-[26px]">
      <span className="inline-flex items-center gap-1.5 shrink-0 mt-[2px]">
        <span className="w-[4.5px] h-[4.5px] rounded-full bg-[#222943] inline-block" />
        <span className="text-[#28a745] font-bold text-[14px] leading-none">&raquo;</span>
      </span>
      <span>{text}</span>
    </li>
  );
}

export default function AboutUsPage() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    document.title =
      "About TS SBTET | State Board of Technical Education and Training Telangana";
  }, []);

  return (
    <div className="w-full min-h-[calc(100vh-250px)] bg-white sbtet-about-us-page">
      <style>{`
        .sbtet-about-us-page {
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
          font-family: 'Mulish', Arial, Helvetica, sans-serif;
        }
        @media (max-width: 1200px) {
          .sbtet-about-us-page .responsive-about-container {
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
          className="responsive-about-container max-w-[1320px] w-full mx-auto px-4 sm:px-6 md:px-8 flex items-center text-[12px] sm:text-[13.5px] overflow-x-auto whitespace-nowrap"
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
            to="/about-us"
            className="text-[black] font-normal cursor-pointer hover:underline"
            style={{ fontFamily: "Mulish, sans-serif", fontWeight: "590" }}
          >
            About Us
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
            About TS SBTET
          </span>
        </div>
      </div>

      {/* 2. Main Page Content */}
      <div
        className="responsive-about-container max-w-[1320px] w-full mx-auto px-4 sm:px-6 md:px-8 pt-6 sm:pt-9 pb-16"
        style={{ marginLeft: "125px" }}
      >
        <div className="flex flex-col lg:flex-row items-start justify-between gap-8 lg:gap-10">
          {/* Left Column */}
          <div className="w-full flex-1 max-w-[960px] flex flex-col pt-1.5 space-y-6">
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-[3.5px] h-[22px] bg-[#28a745] rounded-xs shrink-0" />
                <h1
                  className="text-[18px] sm:text-[21px] text-[#222943] font-semibold tracking-normal"
                  style={{ fontFamily: "'Mulish', Arial, sans-serif" }}
                >
                  About SBTET
                </h1>
              </div>

              <p
                className="text-[13.5px] sm:text-[14px] text-[#555b68] leading-[26px] sm:leading-[32px] font-normal mb-4"
                style={{ fontFamily: "'Mulish', Arial, sans-serif" }}
              >
                The Board was created under the authority of Government of Telangana as an adjunct office of the Department of Technical<br className="hidden md:inline" />
                Education. While the Technical Education Department concentrates more on the administration and developmental aspects, the<br className="hidden md:inline" />
                Board is expected.
              </p>

              <ul className="space-y-2.5 pl-1">
                {ABOUT_POINTS.map((pt, i) => (
                  <ChevronBullet key={i} text={pt} />
                ))}
              </ul>
            </div>

            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-[3.5px] h-[22px] bg-[#28a745] rounded-xs shrink-0" />
                <h2
                  className="text-[18px] sm:text-[21px] text-[#222943] font-semibold tracking-normal"
                  style={{ fontFamily: "'Mulish', Arial, sans-serif" }}
                >
                  The functions of the Board are
                </h2>
              </div>

              <ul className="space-y-2.5 pl-1">
                {BOARD_FUNCTIONS.map((pt, i) => (
                  <ChevronBullet key={i} text={pt} />
                ))}
              </ul>
            </div>

            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-[3.5px] h-[22px] bg-[#28a745] rounded-xs shrink-0" />
                <h2
                  className="text-[18px] sm:text-[21px] text-[#222943] font-semibold tracking-normal"
                  style={{ fontFamily: "'Mulish', Arial, sans-serif" }}
                >
                  The major areas, which the Board would be required to cover in the functions, are
                </h2>
              </div>

              <ul className="space-y-2.5 pl-1">
                {MAJOR_AREAS.map((pt, i) => (
                  <ChevronBullet key={i} text={pt} />
                ))}
              </ul>
            </div>
          </div>

          {/* Right Column: Exact SBTET Illustration Banner */}
          <div className="shrink-0 w-full lg:w-auto flex justify-center lg:justify-end items-start pt-4">
            <img
              src={banner2Svg}
              alt="About SBTET Illustration"
              className="w-full max-w-[240px] sm:max-w-[260px] md:max-w-[280px] h-auto object-contain select-none mx-auto lg:mx-0"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
