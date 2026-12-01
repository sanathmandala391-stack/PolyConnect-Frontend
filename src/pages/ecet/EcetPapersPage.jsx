import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  ECET_BRANCHES,
  BRANCH_META_MAP,
  ECET_PAPERS,
  ECET_YEARS,
  PAPERS_BY_BRANCH,
  PAPERS_BY_YEAR,
  resolveStudentEcetBranch,
  getPaperOpenTabUrl,
  getPaperDownloadUrl,
} from "../../data/ecet";
import EcetPaperModal from "../../components/ecet/EcetPaperModal";

function DocOutlineIcon() {
  return (
    <svg
      className="w-5 h-5 text-[#2c3e50] shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
      />
    </svg>
  );
}

export default function EcetPapersPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialMode = searchParams.get("view") || "year";
  const initialYear = searchParams.get("year")
    ? Number(searchParams.get("year"))
    : null;
  const initialBranch = searchParams.get("branch") || "";

  const [mode, setMode] = useState(
    ["year", "branch", "all"].includes(initialMode) ? initialMode : "year"
  );
  const [selectedYear, setSelectedYear] = useState(initialYear);
  const [selectedBranch, setSelectedBranch] = useState(initialBranch);
  const [search, setSearch] = useState("");
  const [previewPaper, setPreviewPaper] = useState(null);

  const studentBranch = useMemo(
    () =>
      resolveStudentEcetBranch(
        user?.branchCode || user?.branch?.code || user?.branchName
      ),
    [user]
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    document.title =
      "ECET Previous Year Question Papers | State Board of Technical Education and Training Telangana";
  }, []);

  useEffect(() => {
    const params = {};
    if (mode !== "year") params.view = mode;
    if (mode === "year" && selectedYear) params.year = String(selectedYear);
    if (mode === "branch" && selectedBranch) params.branch = selectedBranch;
    setSearchParams(params, { replace: true });
  }, [mode, selectedYear, selectedBranch, setSearchParams]);

  const handleModeSwitch = (nextMode) => {
    setMode(nextMode);
    setSelectedYear(null);
    setSelectedBranch("");
    setSearch("");
  };

  const currentYearPapers = useMemo(() => {
    if (!selectedYear) return [];
    const list = PAPERS_BY_YEAR[selectedYear] || [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter((p) => {
      const fullName = BRANCH_META_MAP[p.branch]?.name || "";
      return (
        p.branch.toLowerCase().includes(q) ||
        fullName.toLowerCase().includes(q)
      );
    });
  }, [selectedYear, search]);

  const currentBranchPapers = useMemo(() => {
    if (!selectedBranch) return [];
    const list = PAPERS_BY_BRANCH[selectedBranch] || [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter((p) => String(p.year).includes(q));
  }, [selectedBranch, search]);

  const filteredTablePapers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return ECET_PAPERS;
    return ECET_PAPERS.filter((p) => {
      const fullName = BRANCH_META_MAP[p.branch]?.name || "";
      return (
        String(p.year).includes(q) ||
        p.branch.toLowerCase().includes(q) ||
        fullName.toLowerCase().includes(q)
      );
    });
  }, [search]);

  return (
    <div
      style={{ fontFamily: "'Open Sans', 'Mulish', Arial, sans-serif" }}
      className="w-full min-h-[calc(100vh-250px)] bg-[#f8fafc] text-gray-800 pb-12"
    >
      {/* 1. Edge-to-Edge Government Breadcrumb Bar (Matches TendersPage & SitemapPage) */}
      <div className="w-full bg-[#e9ecef] border-b border-[#dee2e6] min-h-[36px] flex items-center py-1.5">
        <div className="max-w-7xl w-full mx-auto px-3 sm:px-4 md:px-6 flex flex-wrap items-center gap-1.5 text-[12.5px] sm:text-[13.5px]">
          <Link to="/" className="text-[#212529] font-medium hover:underline">
            Home
          </Link>
          <span className="text-gray-500 select-none">/</span>
          <span className="text-[#212529] font-medium">Student Services</span>
          <span className="text-gray-500 select-none">/</span>
          <span className="text-[#1a365d] font-bold">
            ECET Previous Year Question Papers
          </span>
        </div>
      </div>

      {/* 2. Main Responsive Page Container */}
      <div className="max-w-7xl w-full mx-auto px-3 sm:px-4 md:px-6 pt-4 sm:pt-5 space-y-4">
        {/* Heading + My Branch Jump */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-1.5 h-6 bg-[#2e7d32] rounded-xs shrink-0" />
            <h1 className="text-lg sm:text-2xl font-bold text-[#1a365d] tracking-tight m-0">
              ECET Previous Year Question Papers
            </h1>
          </div>

          {studentBranch && (
            <button
              type="button"
              onClick={() => {
                setMode("branch");
                setSelectedYear(null);
                setSelectedBranch(studentBranch);
                setSearch("");
              }}
              className="self-start sm:self-auto text-xs font-semibold text-[#1a365d] bg-[#eaf6ff] hover:bg-[#d6ecff] border border-[#bcdffb] px-3 py-1.5 cursor-pointer transition-colors"
            >
              My Branch Papers ({studentBranch}) &rarr;
            </button>
          )}
        </div>

        {/* Plain Government Toolbar: Mode Tabs + Search */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2.5 bg-white p-3 border border-gray-300 shadow-2xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleModeSwitch("year")}
              className={`px-3 py-1.5 text-xs border transition-colors cursor-pointer ${
                mode === "year"
                  ? "bg-[#2196f3] text-white border-[#2196f3] font-bold"
                  : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50 font-medium"
              }`}
            >
              Year Wise Directory
            </button>

            <button
              type="button"
              onClick={() => handleModeSwitch("branch")}
              className={`px-3 py-1.5 text-xs border transition-colors cursor-pointer ${
                mode === "branch"
                  ? "bg-[#2196f3] text-white border-[#2196f3] font-bold"
                  : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50 font-medium"
              }`}
            >
              Branch Wise Directory
            </button>

            <button
              type="button"
              onClick={() => handleModeSwitch("all")}
              className={`px-3 py-1.5 text-xs border transition-colors cursor-pointer ${
                mode === "all"
                  ? "bg-[#2196f3] text-white border-[#2196f3] font-bold"
                  : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50 font-medium"
              }`}
            >
              All Papers Table ({ECET_PAPERS.length})
            </button>
          </div>

          <div className="w-full md:w-64">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search year or branch..."
              className="w-full border border-gray-300 px-3 py-1.5 text-xs text-gray-800 bg-white placeholder-gray-400 focus:outline-none focus:border-[#2196f3]"
            />
          </div>
        </div>

        {/* YEAR-WISE CLEAN DIRECTORY ROOT */}
        {mode === "year" && !selectedYear && (
          <div className="w-full max-w-2xl mx-auto bg-white border border-gray-300 shadow-xs overflow-hidden">
            <div className="bg-[#1a365d] text-white px-4 py-2.5 flex items-center justify-between gap-2">
              <span className="text-[13px] sm:text-[14px] font-bold">
                ECET Previous Year Question Papers (2017 &ndash; 2026)
              </span>
              <span className="text-[11px] sm:text-xs text-blue-100 shrink-0">
                {ECET_YEARS.length} Years
              </span>
            </div>

            <div className="divide-y divide-gray-200">
              {ECET_YEARS.filter((yr) =>
                !search.trim() ? true : String(yr).includes(search.trim())
              ).map((year) => {
                const count = (PAPERS_BY_YEAR[year] || []).length;
                return (
                  <button
                    key={year}
                    type="button"
                    onClick={() => {
                      setSelectedYear(year);
                      setSearch("");
                    }}
                    className="w-full text-left px-4 sm:px-5 py-3 sm:py-3.5 flex items-center justify-between gap-3 bg-white hover:bg-[#e8effc] active:bg-[#dce7fb] transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 sm:gap-3.5 min-w-0">
                      <DocOutlineIcon />
                      <div className="min-w-0">
                        <div className="text-[14px] sm:text-[15px] font-bold text-[#1f2937] leading-snug">
                          {year}
                        </div>
                        <div className="text-[12px] sm:text-[12.5px] text-gray-600 mt-0.5 truncate">
                          Choose your branch ({count} branches)
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-[#0288d1] shrink-0">
                      Open &rarr;
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* INSIDE SELECTED YEAR -> RESPONSIVE BRANCH LIST */}
        {mode === "year" && selectedYear && (
          <div className="w-full max-w-3xl mx-auto bg-white border border-gray-300 shadow-xs overflow-hidden">
            <div className="bg-[#1a365d] text-white px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedYear(null);
                    setSearch("");
                  }}
                  className="bg-white/15 hover:bg-white/25 text-white text-xs font-semibold px-2.5 py-1 cursor-pointer shrink-0"
                >
                  &larr; Back
                </button>
                <span className="text-[13px] sm:text-[14px] font-bold truncate">
                  ECET {selectedYear} &mdash; Choose Your Branch
                </span>
              </div>
              <span className="text-xs text-blue-100 shrink-0">
                {currentYearPapers.length} Papers
              </span>
            </div>

            <div className="divide-y divide-gray-200">
              {currentYearPapers.length === 0 ? (
                <div className="p-8 text-center text-xs text-gray-500">
                  No branches match your search.
                </div>
              ) : (
                currentYearPapers.map((paper) => {
                  const branchFullName =
                    BRANCH_META_MAP[paper.branch]?.name || paper.branch;
                  const openHref = getPaperOpenTabUrl(paper.paperUrl);
                  const downloadHref = getPaperDownloadUrl(paper.paperUrl);
                  const hasVerifiedBackup =
                    paper.note &&
                    paper.note.toLowerCase().includes("backup pdf checked");

                  return (
                    <div
                      key={paper.id}
                      className="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3 bg-white hover:bg-[#e8effc] transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => setPreviewPaper(paper)}
                        className="flex items-center gap-3 text-left cursor-pointer flex-1 min-w-0"
                      >
                        <DocOutlineIcon />
                        <div className="min-w-0">
                          <div className="text-[14px] font-bold text-[#1f2937] leading-snug">
                            {paper.branch}
                          </div>
                          <div className="text-[12px] text-gray-600 truncate">
                            {branchFullName} &bull; {paper.linkType}
                            {paper.hasBackup ? " (Backup link available)" : ""}
                          </div>
                        </div>
                      </button>

                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0 pl-8 sm:pl-0">
                        <button
                          type="button"
                          onClick={() => setPreviewPaper(paper)}
                          className="px-3 py-1.5 sm:py-1 bg-[#2196f3] hover:bg-[#1976d2] text-white text-xs font-semibold cursor-pointer"
                        >
                          View
                        </button>

                        <a
                          href={openHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 sm:py-1 bg-white hover:bg-gray-100 text-[#1a365d] border border-gray-300 text-xs font-semibold no-underline"
                        >
                          Open
                        </a>

                        <a
                          href={downloadHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 sm:py-1 bg-[#2e7d32] hover:bg-[#1b5e20] text-white text-xs font-semibold no-underline"
                        >
                          Download
                        </a>

                        {paper.hasBackup && hasVerifiedBackup && (
                          <a
                            href={getPaperOpenTabUrl(paper.backupUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2.5 py-1.5 sm:py-1 bg-[#0288d1] hover:bg-[#0277bd] text-white text-xs font-semibold no-underline"
                          >
                            Backup PDF
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* BRANCH-WISE DIRECTORY ROOT */}
        {mode === "branch" && !selectedBranch && (
          <div className="w-full max-w-2xl mx-auto bg-white border border-gray-300 shadow-xs overflow-hidden">
            <div className="bg-[#1a365d] text-white px-4 py-2.5 flex items-center justify-between gap-2">
              <span className="text-[13px] sm:text-[14px] font-bold">
                ECET Question Papers &mdash; Select Branch
              </span>
              <span className="text-[11px] sm:text-xs text-blue-100 shrink-0">
                {ECET_BRANCHES.length} Branches
              </span>
            </div>

            <div className="divide-y divide-gray-200">
              {ECET_BRANCHES.filter((b) => {
                const q = search.trim().toLowerCase();
                if (!q) return true;
                return (
                  b.id.toLowerCase().includes(q) ||
                  b.name.toLowerCase().includes(q)
                );
              }).map((b) => {
                const count = (PAPERS_BY_BRANCH[b.id] || []).length;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      setSelectedBranch(b.id);
                      setSearch("");
                    }}
                    className="w-full text-left px-4 sm:px-5 py-3 sm:py-3.5 flex items-center justify-between gap-3 bg-white hover:bg-[#e8effc] transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 sm:gap-3.5 min-w-0">
                      <DocOutlineIcon />
                      <div className="min-w-0">
                        <div className="text-[14px] sm:text-[15px] font-bold text-[#1f2937] leading-snug">
                          {b.id}
                        </div>
                        <div className="text-[12px] sm:text-[12.5px] text-gray-600 mt-0.5 truncate">
                          {b.name} ({count} years)
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-[#0288d1] shrink-0">
                      Open &rarr;
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* INSIDE SELECTED BRANCH -> YEAR LIST */}
        {mode === "branch" && selectedBranch && (
          <div className="w-full max-w-3xl mx-auto bg-white border border-gray-300 shadow-xs overflow-hidden">
            <div className="bg-[#1a365d] text-white px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedBranch("");
                    setSearch("");
                  }}
                  className="bg-white/15 hover:bg-white/25 text-white text-xs font-semibold px-2.5 py-1 cursor-pointer shrink-0"
                >
                  &larr; Back
                </button>
                <span className="text-[13px] sm:text-[14px] font-bold truncate">
                  {selectedBranch} ({BRANCH_META_MAP[selectedBranch]?.name}) &mdash; Choose Year
                </span>
              </div>
              <span className="text-xs text-blue-100 shrink-0">
                {currentBranchPapers.length} Papers
              </span>
            </div>

            <div className="divide-y divide-gray-200">
              {currentBranchPapers.length === 0 ? (
                <div className="p-8 text-center text-xs text-gray-500">
                  No papers match your search.
                </div>
              ) : (
                currentBranchPapers.map((paper) => {
                  const openHref = getPaperOpenTabUrl(paper.paperUrl);
                  const downloadHref = getPaperDownloadUrl(paper.paperUrl);
                  const hasVerifiedBackup =
                    paper.note &&
                    paper.note.toLowerCase().includes("backup pdf checked");

                  return (
                    <div
                      key={paper.id}
                      className="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3 bg-white hover:bg-[#e8effc] transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => setPreviewPaper(paper)}
                        className="flex items-center gap-3 text-left cursor-pointer flex-1 min-w-0"
                      >
                        <DocOutlineIcon />
                        <div className="min-w-0">
                          <div className="text-[14px] font-bold text-[#1f2937] leading-snug">
                            ECET {paper.year} &mdash; {paper.branch}
                          </div>
                          <div className="text-[12px] text-gray-600 truncate">
                            {paper.linkType}
                            {paper.hasBackup ? " • Backup link available" : ""}
                          </div>
                        </div>
                      </button>

                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0 pl-8 sm:pl-0">
                        <button
                          type="button"
                          onClick={() => setPreviewPaper(paper)}
                          className="px-3 py-1.5 sm:py-1 bg-[#2196f3] hover:bg-[#1976d2] text-white text-xs font-semibold cursor-pointer"
                        >
                          View
                        </button>

                        <a
                          href={openHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 sm:py-1 bg-white hover:bg-gray-100 text-[#1a365d] border border-gray-300 text-xs font-semibold no-underline"
                        >
                          Open
                        </a>

                        <a
                          href={downloadHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 sm:py-1 bg-[#2e7d32] hover:bg-[#1b5e20] text-white text-xs font-semibold no-underline"
                        >
                          Download
                        </a>

                        {paper.hasBackup && hasVerifiedBackup && (
                          <a
                            href={getPaperOpenTabUrl(paper.backupUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2.5 py-1.5 sm:py-1 bg-[#0288d1] hover:bg-[#0277bd] text-white text-xs font-semibold no-underline"
                          >
                            Backup PDF
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* ALL PAPERS RESPONSIVE TABLE */}
        {mode === "all" && (
          <div className="bg-white border border-gray-400 rounded-none shadow-xs overflow-hidden">
            <div className="overflow-x-auto md:overflow-y-auto md:max-h-[560px]">
              <table className="w-full min-w-[740px] border-collapse border border-gray-400 text-left text-[13px]">
                <thead className="sticky top-0 bg-white z-10 shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
                  <tr className="bg-white text-[#0288d1]">
                    <th className="bg-white border border-gray-400 py-2.5 px-3 w-[60px] font-semibold">
                      S.No
                    </th>
                    <th className="bg-white border border-gray-400 py-2.5 px-3 w-[85px] font-semibold">
                      Year
                    </th>
                    <th className="bg-white border border-gray-400 py-2.5 px-3 w-[150px] font-semibold">
                      Branch
                    </th>
                    <th className="bg-white border border-gray-400 py-2.5 px-3 font-semibold">
                      Question Paper
                    </th>
                    <th className="bg-white border border-gray-400 py-2.5 px-3 w-[110px] font-semibold">
                      Format
                    </th>
                    <th className="bg-white border border-gray-400 py-2.5 px-3 w-[230px] font-semibold text-center">
                      Download / View
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTablePapers.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="border border-gray-400 p-8 text-center text-gray-500"
                      >
                        No question papers match your search.
                      </td>
                    </tr>
                  ) : (
                    filteredTablePapers.map((paper, idx) => (
                      <tr
                        key={paper.id}
                        className="bg-white hover:bg-[#f0f7ff] transition-colors"
                      >
                        <td className="border border-gray-400 py-2 px-3 text-gray-700">
                          {idx + 1}
                        </td>
                        <td className="border border-gray-400 py-2 px-3 font-bold text-[#1a365d]">
                          {paper.year}
                        </td>
                        <td className="border border-gray-400 py-2 px-3 font-semibold text-[#0288d1]">
                          {paper.branch}
                        </td>
                        <td className="border border-gray-400 py-2 px-3 text-gray-800">
                          {paper.title}
                          {paper.hasBackup && (
                            <span className="text-[11px] text-gray-500 ml-2">
                              (Backup link available)
                            </span>
                          )}
                        </td>
                        <td className="border border-gray-400 py-2 px-3 text-gray-700">
                          {paper.linkType}
                        </td>
                        <td className="border border-gray-400 py-2 px-3 text-center">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setPreviewPaper(paper)}
                              className="px-2.5 py-1 bg-[#2196f3] hover:bg-[#1976d2] text-white text-xs font-semibold cursor-pointer"
                            >
                              View
                            </button>
                            <a
                              href={getPaperOpenTabUrl(paper.paperUrl)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2.5 py-1 bg-white hover:bg-gray-100 text-[#1a365d] border border-gray-300 text-xs font-semibold no-underline"
                            >
                              Open
                            </a>
                            <a
                              href={getPaperDownloadUrl(paper.paperUrl)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2.5 py-1 bg-[#2e7d32] hover:bg-[#1b5e20] text-white text-xs font-semibold no-underline"
                            >
                              Download
                            </a>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Clean Government Viewer Modal */}
      <EcetPaperModal
        paper={previewPaper}
        onClose={() => setPreviewPaper(null)}
      />
    </div>
  );
}
