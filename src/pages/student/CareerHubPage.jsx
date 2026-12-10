import { useEffect, useState, useMemo, useCallback } from "react";
import { Link } from "react-router-dom";
import api, { apiErrorMessage } from "../../api/client";
import GovLoader from "../../components/GovLoader";

const TYPE_FILTERS = ["ALL", "JOB", "INTERNSHIP", "APPRENTICESHIP"];

export default function CareerHubPage() {
  const [hub, setHub] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const loadHub = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/student/career-hub");
      setHub(res.data);
    } catch (err) {
      setError(apiErrorMessage(err, "Could not load Final-Year Career Hub."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    document.title = "Career Hub (Final Year) | TG SBTET PolyConnect";
    loadHub();
  }, [loadHub]);

  async function handleRefreshLiveFeed() {
    setRefreshing(true);
    setError("");
    try {
      const res = await api.post("/student/career-hub/refresh");
      setHub(res.data);
    } catch (err) {
      setError(apiErrorMessage(err, "Could not refresh live Career Hub feed."));
    } finally {
      setRefreshing(false);
    }
  }

  const filteredOpportunities = useMemo(() => {
    const list = Array.isArray(hub?.opportunities) ? hub.opportunities : [];
    const q = search.trim().toLowerCase();
    return list.filter((op) => {
      const matchType = typeFilter === "ALL" || op.opportunityType === typeFilter;
      const matchQuery =
        !q ||
        op.title?.toLowerCase().includes(q) ||
        op.organization?.toLowerCase().includes(q) ||
        op.summaryMatter?.toLowerCase().includes(q);
      return matchType && matchQuery;
    });
  }, [hub, typeFilter, search]);

  if (loading && !hub) {
    return <GovLoader label="Checking Final-Year Eligibility & fetching live Career Hub openings…" />;
  }

  return (
    <div className="w-full bg-white min-h-[75vh] font-sans text-[#1f2933] pb-12">
      {/* Official TG SBTET Breadcrumb Strip */}
      <div className="w-full bg-[#e9ecef] py-2.5 px-4 sm:px-6 md:px-10 border-b border-gray-300">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#333333]">
          <div>
            <Link to="/" className="font-bold text-[#003366] hover:underline">Home</Link>
            <span className="mx-1.5 text-gray-500">/</span>
            <Link to="/student/dashboard" className="text-[#003366] hover:underline">Student Dashboard</Link>
            <span className="mx-1.5 text-gray-500">/</span>
            <span className="text-gray-600">Career Hub (5th &amp; 6th Sem)</span>
          </div>
          <Link to="/student/dashboard" className="text-[#1C75BC] font-semibold hover:underline">
            &larr; Back to Dashboard
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 pt-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 pb-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="inline-block w-[3px] h-5 bg-[#28a745]" aria-hidden="true" />
              <h1 className="text-[19px] sm:text-[22px] font-bold text-[#003366] tracking-tight">
                Polytechnic Career Hub &mdash; Jobs, Internships &amp; Apprenticeships
              </h1>
            </div>
            <p className="text-[12px] text-gray-600 mt-1">
              5th &amp; 6th Semester Final-Year Branch Exclusive &bull; Branch: <strong>{hub?.branchName || hub?.branchCode || "N/A"}</strong> &bull; Semester:{" "}
              <strong className="font-mono">{hub?.currentSemester || "N/A"}</strong>
            </p>
          </div>

          {hub?.eligible && (
            <button
              type="button"
              onClick={handleRefreshLiveFeed}
              disabled={refreshing}
              className="bg-[#1C75BC] hover:bg-[#155a93] text-white font-semibold text-xs px-4 py-2 rounded-sm cursor-pointer disabled:opacity-60"
            >
              {refreshing ? "Fetching Live Openings…" : "Refresh Live Career Feed"}
            </button>
          )}
        </div>

      {error && (
        <div className="bg-rose-50 border-l-4 border-rose-700 text-rose-900 text-xs px-4 py-3 rounded-sm">
          {error}
        </div>
      )}

      {!hub?.eligible ? (
        <div className="bg-white border border-slate-300 border-l-4 border-l-[#1b75bb] rounded-sm p-6 shadow-gov space-y-3">
          <h2 className="font-display text-lg font-bold text-[#0b3d63]">
            Final-Year Eligibility Notice (5th &amp; 6th Semester Only)
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed">
            {hub?.message ||
              "Career Hub (Branch Jobs, Internships & Apprenticeships) is unlocked exclusively for Final-Year 5th & 6th Semester Diploma students."}
          </p>
          <p className="text-xs text-slate-500">
            Your registered semester is currently <strong className="font-mono">{hub?.currentSemester || "N/A"}</strong>. Once your SBTET record advances to 5th or 6th semester, branch-specific placements, live tech jobs, and NATS/AICTE internships with official posters will automatically unlock here.
          </p>
          <div className="pt-2">
            <Link
              to="/student/progress-tracker"
              className="inline-block bg-[#0b3d63] text-white font-bold text-xs px-4 py-2 rounded-sm"
            >
              Open Diploma Progress Tracker &rarr;
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Filter Strip */}
          <div className="bg-white border border-slate-300 rounded-sm p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {TYPE_FILTERS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTypeFilter(t)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-sm cursor-pointer transition-colors ${
                    typeFilter === t
                      ? "bg-[#0b3d63] text-white"
                      : "bg-[#f4f8fc] text-[#0f2a4a] border border-slate-200 hover:bg-[#eaf3fa]"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <input
              type="text"
              placeholder="Filter jobs, companies, skills…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="gov-input text-xs py-1.5 sm:w-72"
            />
          </div>

          {/* Opportunities Grid with Posters & Detailed Matter */}
          {filteredOpportunities.length === 0 ? (
            <div className="bg-white border border-slate-300 rounded-sm p-8 text-center text-xs text-slate-500">
              No Career Hub openings match your current filter. Click &ldquo;Refresh Live Career Feed&rdquo; above to fetch the latest listings.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredOpportunities.map((op) => (
                <article
                  key={op.id || op.externalId}
                  className="bg-white border border-slate-300 rounded-sm shadow-gov overflow-hidden flex flex-col"
                >
                  {/* Official Bulletin Poster */}
                  <div className="bg-[#092240] border-b border-slate-200">
                    <img
                      src={op.posterUrl || "/posters/poster-live-tech.svg"}
                      alt={op.title}
                      className="w-full h-40 object-cover"
                    />
                  </div>

                  {/* Matter & Application Metadata */}
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]">
                        <span className="font-mono font-bold px-2 py-0.5 rounded-sm bg-[#eaf3fa] text-[#0b3d63] border border-sky-200">
                          {op.opportunityType} • BRANCH: {op.branchTags}
                        </span>
                        <span className="font-bold text-[#2e7d32]">{op.sourceName}</span>
                      </div>

                      <h2 className="font-display font-bold text-base text-[#092240] leading-snug">
                        {op.title}
                      </h2>
                      <p className="text-xs font-semibold text-[#1b75bb]">
                        {op.organization} &bull; {op.location}
                      </p>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        {op.summaryMatter}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="text-[11px] text-slate-600">
                        <span className="block font-semibold text-[#0f2a4a]">
                          {op.stipendOrSalary || "Standard Norms"}
                        </span>
                        <span>Deadline: {op.deadlineDate || "Open"}</span>
                      </div>
                      <a
                        href={op.applyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-[#0b3d63] hover:bg-[#1b75bb] text-white font-bold text-xs px-3.5 py-2 rounded-sm transition-colors"
                      >
                        Apply / View Official Notice &rarr;
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}
      </div>
    </div>
  );
}
