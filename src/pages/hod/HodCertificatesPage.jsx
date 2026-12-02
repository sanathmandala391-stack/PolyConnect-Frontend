import { useEffect, useState, useMemo, useCallback } from "react";
import { Link } from "react-router-dom";
import api, { apiErrorMessage } from "../../api/client";
import GovLoader from "../../components/GovLoader";
import CertificateStatusStepper from "../../components/CertificateStatusStepper";
import usePolling from "../../hooks/usePolling";

const STATUS_TABS = [
  { id: "ACTION_NEEDED", label: "Pending / Action Needed" },
  { id: "READY_FOR_COLLECTION", label: "Ready for Collection" },
  { id: "COLLECTED", label: "Collected" },
  { id: "REJECTED", label: "Rejected" },
  { id: "ALL", label: "All Applications" },
];

export default function HodCertificatesPage() {
  const [applications, setApplications] = useState(null);
  const [filterTab, setFilterTab] = useState("ACTION_NEEDED");
  const [search, setSearch] = useState("");
  const [remarksMap, setRemarksMap] = useState({});
  const [locationMap, setLocationMap] = useState({});
  const [processingId, setProcessingId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    document.title =
      "Bonafide & Certificate Requests | HOD Portal - SBTET PolyConnect";
  }, []);

  const load = useCallback(async (isBackground = false) => {
    try {
      const res = await api.get("/hod/certificates");
      setApplications(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      if (!isBackground) {
        setError(
          apiErrorMessage(err, "Could not load department certificate requests.")
        );
        setApplications([]);
      }
    }
  }, []);

  useEffect(() => {
    load(false);
  }, [load]);

  usePolling(
    () => {
      if (!document.hidden) {
        load(true);
      }
    },
    6000,
    [load]
  );

  const counts = useMemo(() => {
    const list = applications || [];
    return {
      ACTION_NEEDED: list.filter((a) =>
        ["SUBMITTED", "UNDER_REVIEW", "APPROVED"].includes(a.status)
      ).length,
      READY_FOR_COLLECTION: list.filter(
        (a) => a.status === "READY_FOR_COLLECTION"
      ).length,
      COLLECTED: list.filter((a) => a.status === "COLLECTED").length,
      REJECTED: list.filter((a) => a.status === "REJECTED").length,
      ALL: list.length,
    };
  }, [applications]);

  const filtered = useMemo(() => {
    const list = applications || [];
    const q = search.trim().toLowerCase();
    return list.filter((item) => {
      const tabMatch =
        filterTab === "ALL"
          ? true
          : filterTab === "ACTION_NEEDED"
            ? ["SUBMITTED", "UNDER_REVIEW", "APPROVED"].includes(item.status)
            : item.status === filterTab;
      if (!tabMatch) return false;
      if (!q) return true;
      return (
        (item.studentName || "").toLowerCase().includes(q) ||
        (item.studentPin || "").toLowerCase().includes(q) ||
        (item.applicationNumber || "").toLowerCase().includes(q) ||
        (item.purpose || "").toLowerCase().includes(q) ||
        (item.certificateType || "").toLowerCase().includes(q)
      );
    });
  }, [applications, filterTab, search]);

  async function updateStatus(id, nextStatus) {
    setError("");
    setNotice("");
    setProcessingId(id);

    try {
      const res = await api.post(`/hod/certificates/${id}/status`, {
        status: nextStatus,
        hodRemarks: (remarksMap[id] || "").trim(),
        collectionLocation: (locationMap[id] || "").trim(),
      });
      const updated = res.data;
      setApplications((prev) =>
        (prev || []).map((a) => (a.id === id ? updated : a))
      );

      if (nextStatus === "READY_FOR_COLLECTION") {
        setNotice(
          `Marked ${updated.applicationNumber} READY FOR COLLECTION and queued collection email to ${updated.studentName} (${updated.studentPin}).`
        );
      } else {
        setNotice(
          `Updated ${updated.applicationNumber} status to ${nextStatus.replace(/_/g, " ")}.`
        );
      }
    } catch (err) {
      setError(
        apiErrorMessage(err, "Failed to update certificate request status.")
      );
    } finally {
      setProcessingId(null);
    }
  }

  return (
    <div
      style={{ fontFamily: "'Open Sans', 'Mulish', Arial, sans-serif" }}
      className="w-full min-h-[calc(100vh-250px)] bg-[#f8fafc] text-gray-800 pb-12"
    >
      {/* Government Breadcrumb */}
      <div className="w-full bg-[#e9ecef] border-b border-[#dee2e6] min-h-[36px] flex items-center py-1.5">
        <div className="max-w-7xl w-full mx-auto px-3 sm:px-4 md:px-6 flex flex-wrap items-center gap-1.5 text-[12.5px] sm:text-[13.5px]">
          <Link to="/" className="text-[#212529] font-medium hover:underline">
            Home
          </Link>
          <span className="text-gray-500 select-none">/</span>
          <Link
            to="/hod/dashboard"
            className="text-[#212529] font-medium hover:underline"
          >
            College Services
          </Link>
          <span className="text-gray-500 select-none">/</span>
          <span className="text-[#444444] font-semibold">
            Bonafide &amp; Certificate Requests (HOD)
          </span>
        </div>
      </div>

      <div className="max-w-7xl w-full mx-auto px-3 sm:px-4 md:px-6 pt-4 sm:pt-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-1.5 h-6 bg-[#2e7d32] rounded-xs shrink-0" />
            <div>
              <h1 className="text-lg sm:text-2xl font-bold text-[#1a365d] tracking-tight m-0">
                Department Bonafide &amp; Certificate Requests
              </h1>
              <p className="text-xs text-gray-600 mt-0.5">
                Review department student applications, approve, and mark ready to automatically email collection instructions.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => load(false)}
            className="self-start sm:self-auto px-3 py-1.5 text-xs bg-white border border-gray-300 text-[#1a365d] hover:bg-gray-50 font-semibold cursor-pointer"
          >
            Refresh Queue
          </button>
        </div>

        {/* Filter Tabs + Search */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5 bg-white p-3 border border-gray-300 shadow-2xs">
          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setFilterTab(t.id)}
                className={`px-3 py-1.5 text-xs border transition-colors cursor-pointer ${
                  filterTab === t.id
                    ? "bg-[#2196f3] text-white border-[#2196f3] font-bold"
                    : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50 font-medium"
                }`}
              >
                {t.label} ({counts[t.id] ?? 0})
              </button>
            ))}
          </div>

          <div className="w-full lg:w-72">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search PIN, student name, ref no..."
              className="w-full border border-gray-300 px-3 py-1.5 text-xs text-gray-800 bg-white focus:outline-none focus:border-[#2196f3]"
            />
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-600 px-4 py-3 text-xs text-red-900">
            {error}
          </div>
        )}

        {notice && (
          <div className="bg-[#edf7ed] border-l-4 border-[#2e7d32] px-4 py-3 text-xs text-[#1e4620]">
            {notice}
          </div>
        )}

        {applications === null ? (
          <GovLoader label="Loading department certificate applications…" />
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-gray-300 p-8 text-center text-xs text-gray-500">
            No certificate applications found under this filter.
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((app) => {
              const busy = processingId === app.id;
              return (
                <div
                  key={app.id}
                  className="bg-white border border-gray-300 shadow-xs overflow-hidden"
                >
                  <div className="bg-[#1a365d] text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-[13px]">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold">
                        {app.studentName} ({app.studentPin})
                      </span>
                      <span className="text-blue-200">|</span>
                      <span>{app.certificateType}</span>
                      <span className="text-blue-200">|</span>
                      <span className="font-mono text-blue-100">
                        {app.applicationNumber}
                      </span>
                    </div>

                    <span className="px-2.5 py-0.5 text-[11px] font-bold uppercase bg-white/15 text-white">
                      {app.status.replace(/_/g, " ")}
                    </span>
                  </div>

                  <div className="p-4 space-y-3 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-[#f8fafc] border border-gray-200 p-3">
                      <div>
                        <span className="text-gray-500 block text-[11px]">Purpose</span>
                        <span className="font-semibold text-gray-900">{app.purpose}</span>
                      </div>
                      <div>
                        <span className="text-gray-500 block text-[11px]">Semester / Academic Year</span>
                        <span className="font-semibold text-gray-900">
                          {app.semester || "—"} &bull; {app.academicYear || "—"}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500 block text-[11px]">Student Email</span>
                        <span className="font-semibold text-gray-800 break-all">
                          {app.studentEmail || "—"}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500 block text-[11px]">Student Remarks</span>
                        <span className="text-gray-700">
                          {app.additionalRemarks || "None"}
                        </span>
                      </div>
                    </div>

                    <CertificateStatusStepper application={app} />

                    {/* HOD Action Inputs & Controls */}
                    {app.status !== "COLLECTED" && app.status !== "REJECTED" && (
                      <div className="border-t border-gray-200 pt-3 grid grid-cols-1 lg:grid-cols-12 gap-3 items-end">
                        <div className="lg:col-span-4">
                          <label className="block text-[11px] font-bold text-gray-700 mb-1">
                            Collection Counter / Office Location (for Ready notification)
                          </label>
                          <input
                            type="text"
                            value={locationMap[app.id] ?? app.collectionLocation ?? ""}
                            onChange={(e) =>
                              setLocationMap((m) => ({ ...m, [app.id]: e.target.value }))
                            }
                            placeholder={`Default: ${app.branchName} HOD Office / Academic Section`}
                            className="w-full border border-gray-300 px-2.5 py-1.5 text-xs bg-white focus:outline-none focus:border-[#2196f3]"
                          />
                        </div>

                        <div className="lg:col-span-4">
                          <label className="block text-[11px] font-bold text-gray-700 mb-1">
                            HOD Remarks / Rejection Reason (Optional)
                          </label>
                          <input
                            type="text"
                            value={remarksMap[app.id] ?? app.hodRemarks ?? ""}
                            onChange={(e) =>
                              setRemarksMap((m) => ({ ...m, [app.id]: e.target.value }))
                            }
                            placeholder="e.g. Bring ID card / Signed by Principal"
                            className="w-full border border-gray-300 px-2.5 py-1.5 text-xs bg-white focus:outline-none focus:border-[#2196f3]"
                          />
                        </div>

                        <div className="lg:col-span-4 flex flex-wrap gap-1.5 justify-start lg:justify-end">
                          {app.status === "SUBMITTED" && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => updateStatus(app.id, "UNDER_REVIEW")}
                              className="px-2.5 py-1.5 text-xs font-semibold bg-white border border-[#1a365d] text-[#1a365d] hover:bg-slate-50 cursor-pointer disabled:opacity-50"
                            >
                              Verify / Review
                            </button>
                          )}

                          {["SUBMITTED", "UNDER_REVIEW"].includes(app.status) && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => updateStatus(app.id, "APPROVED")}
                              className="px-2.5 py-1.5 text-xs font-semibold bg-[#0288d1] hover:bg-[#0277bd] text-white cursor-pointer disabled:opacity-50"
                            >
                              Approve
                            </button>
                          )}

                          {["SUBMITTED", "UNDER_REVIEW", "APPROVED"].includes(
                            app.status
                          ) && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                updateStatus(app.id, "READY_FOR_COLLECTION")
                              }
                              className="px-3 py-1.5 text-xs font-bold bg-[#2e7d32] hover:bg-[#1b5e20] text-white cursor-pointer disabled:opacity-50"
                            >
                              {busy
                                ? "Updating..."
                                : "Done — Ready & Email Student"}
                            </button>
                          )}

                          {app.status === "READY_FOR_COLLECTION" && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => updateStatus(app.id, "COLLECTED")}
                              className="px-3 py-1.5 text-xs font-bold bg-[#1a365d] hover:bg-[#13294b] text-white cursor-pointer disabled:opacity-50"
                            >
                              Mark Certificate Collected
                            </button>
                          )}

                          {app.status !== "READY_FOR_COLLECTION" && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => updateStatus(app.id, "REJECTED")}
                              className="px-2.5 py-1.5 text-xs font-semibold bg-white border border-red-600 text-red-700 hover:bg-red-50 cursor-pointer disabled:opacity-50"
                            >
                              Reject
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
