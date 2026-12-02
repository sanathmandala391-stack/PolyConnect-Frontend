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
    <div className="sbtet-hod-cert min-h-screen bg-[#f8f9fa] text-[#333333] w-full pb-12">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Muli:wght@400;600;700&family=Mulish:wght@400;600;700&family=Open+Sans:wght@400;600;700&display=swap');
        .sbtet-hod-cert {
          font-family: 'Muli', 'Mulish', 'Open Sans', sans-serif;
          -webkit-font-smoothing: antialiased;
        }
        .sbtet-hod-tab {
          display: inline-block;
          padding: 7px 13px;
          font-size: 12.5px;
          font-weight: 700;
          border-radius: 4px;
          cursor: pointer;
          border: 1px solid #bce8f1;
          transition: all 0.15s ease-in-out;
        }
        .sbtet-hod-tab-active {
          background-color: #35A5F1;
          color: #ffffff;
          border-color: #35A5F1;
        }
        .sbtet-hod-tab-inactive {
          background-color: #ffffff;
          color: #35A5F1;
        }
        .sbtet-hod-tab-inactive:hover {
          background-color: #f0f8ff;
        }
        .sbtet-hod-panel {
          border: 1px solid #bce8f1;
          border-radius: 4px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
          background-color: #ffffff;
          overflow: hidden;
        }
        .sbtet-hod-panel-header {
          color: #ffffff;
          font-size: 13.5px;
          font-family: 'Open Sans', 'Mulish', sans-serif;
          font-weight: 600;
          background-color: #5ca0d3;
          padding: 8px 14px;
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .sbtet-hod-table {
          width: 100%;
          border-collapse: collapse;
          border: 1px solid #dddddd;
          background-color: #ffffff;
        }
        .sbtet-hod-table th {
          background-color: #f5f7f9;
          text-align: left;
          padding: 6px 10px;
          border: 1px solid #dddddd;
          color: #333333;
          font-size: 12.5px;
          font-weight: 700;
        }
        .sbtet-hod-table td {
          padding: 6px 10px;
          border: 1px solid #dddddd;
          font-size: 12.5px;
          color: #333333;
          background-color: #ffffff;
        }
      `}</style>

      {/* Top Gray Government Sub-Header Bar */}
      <div className="w-full bg-[#d8dadc] border-b border-[#c6c9cc] py-2 mb-4">
        <div className="max-w-[1240px] w-full mx-auto px-3 sm:px-6 flex flex-wrap items-center justify-between gap-2 text-[13px] sm:text-[13.5px] text-[#212529]">
          <div className="flex flex-wrap items-center gap-1.5 font-bold">
            <Link to="/" className="text-[#212529] hover:underline font-semibold">
              Home
            </Link>
            <span className="text-[#555555]">/</span>
            <Link to="/hod/dashboard" className="text-[#212529] hover:underline font-semibold">
              College Services
            </Link>
            <span className="text-[#555555]">/</span>
            <span>Bonafide &amp; Certificate Requests (HOD)</span>
          </div>

          <button
            type="button"
            onClick={() => load(false)}
            className="bg-white border border-[#cccccc] text-[#333333] hover:bg-[#f0f0f0] text-[12px] font-semibold px-3 py-1 rounded-[2px] cursor-pointer"
          >
            Refresh Queue
          </button>
        </div>
      </div>

      <div className="w-full max-w-[1240px] mx-auto px-3 sm:px-6 space-y-4">
        {/* SBTET Cyan Filter Strip (Exact ConsolidatedResults style) */}
        <div className="w-full bg-[#d7eff5] border border-[#bfe4ee] rounded-[2px] p-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setFilterTab(t.id)}
                className={`sbtet-hod-tab ${
                  filterTab === t.id ? "sbtet-hod-tab-active" : "sbtet-hod-tab-inactive"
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
              className="w-full h-[34px] border border-[#b5c7cf] px-3 text-[13px] text-[#333333] bg-white rounded-[3px] focus:outline-none focus:border-[#007b99]"
            />
          </div>
        </div>

        {error && (
          <div className="bg-[#f2dede] border border-[#ebccd1] text-[#a94442] px-4 py-2.5 rounded-[4px] text-[13px]">
            <strong>Alert :</strong> {error}
          </div>
        )}

        {notice && (
          <div className="bg-[#dff0d8] border border-[#d6e9c6] text-[#3c763d] px-4 py-2.5 rounded-[4px] text-[13px]">
            <strong>Success :</strong> {notice}
          </div>
        )}

        {applications === null ? (
          <GovLoader label="Loading department certificate applications…" />
        ) : filtered.length === 0 ? (
          <div className="sbtet-hod-panel">
            <div className="sbtet-hod-panel-header">Department Certificate Queue</div>
            <div className="p-8 text-center text-[13px] text-[#555555]">
              No certificate applications found under this filter.
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((app) => {
              const busy = processingId === app.id;
              const isCollected = app.status === "COLLECTED";
              return (
                <div
                  key={app.id}
                  className={`sbtet-hod-panel ${
                    isCollected ? "!border-[#b5bac0] opacity-95" : ""
                  }`}
                >
                  <div
                    className={`sbtet-hod-panel-header ${
                      isCollected ? "!bg-[#7a8188]" : ""
                    }`}
                  >
                    <span>
                      {app.studentName} ({app.studentPin}) &mdash; {app.certificateType} &mdash; Ref: {app.applicationNumber}
                    </span>
                    <span className="px-2 py-0.5 text-[11px] font-bold uppercase bg-white/20 text-white rounded-[2px]">
                      {app.status.replace(/_/g, " ")}
                    </span>
                  </div>

                  <div className={`p-4 space-y-3 ${isCollected ? "bg-[#f2f3f5]" : "bg-[#fcfcfc]"}`}>
                    <div className="overflow-x-auto">
                      <table className="sbtet-hod-table">
                        <tbody>
                          <tr>
                            <th className="w-[16%]">Purpose :</th>
                            <td className="w-[34%]">{app.purpose}</td>
                            <th className="w-[16%]">Sem / Academic Year :</th>
                            <td className="w-[34%]">
                              {app.semester || "—"} / {app.academicYear || "—"}
                            </td>
                          </tr>
                          <tr>
                            <th>Student Email :</th>
                            <td>{app.studentEmail || "—"}</td>
                            <th>Student Note :</th>
                            <td>{app.additionalRemarks || "None"}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    <div className="bg-white border border-[#dddddd] rounded-[2px] px-3 py-2">
                      <CertificateStatusStepper application={app} />
                    </div>

                    {app.status !== "COLLECTED" && app.status !== "REJECTED" && (
                      <div className="pt-2 border-t border-[#dddddd] grid grid-cols-1 lg:grid-cols-12 gap-3 items-end">
                        <div className="lg:col-span-4">
                          <label className="block text-[12px] font-bold text-[#333333] mb-1">
                            Collection Counter / Office Location :
                          </label>
                          <input
                            type="text"
                            value={locationMap[app.id] ?? app.collectionLocation ?? ""}
                            onChange={(e) =>
                              setLocationMap((m) => ({ ...m, [app.id]: e.target.value }))
                            }
                            placeholder={`Default: ${app.branchName} HOD Office / Academic Section`}
                            className="w-full h-[34px] border border-[#cccccc] rounded-[3px] px-2.5 text-[12.5px] bg-white focus:outline-none focus:border-[#5ca0d3]"
                          />
                        </div>

                        <div className="lg:col-span-4">
                          <label className="block text-[12px] font-bold text-[#333333] mb-1">
                            HOD Remarks / Rejection Reason :
                          </label>
                          <input
                            type="text"
                            value={remarksMap[app.id] ?? app.hodRemarks ?? ""}
                            onChange={(e) =>
                              setRemarksMap((m) => ({ ...m, [app.id]: e.target.value }))
                            }
                            placeholder="Optional note or instructions"
                            className="w-full h-[34px] border border-[#cccccc] rounded-[3px] px-2.5 text-[12.5px] bg-white focus:outline-none focus:border-[#5ca0d3]"
                          />
                        </div>

                        <div className="lg:col-span-4 flex flex-wrap gap-1.5 justify-start lg:justify-end">
                          {app.status === "SUBMITTED" && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => updateStatus(app.id, "UNDER_REVIEW")}
                              className="h-[34px] px-3 text-[12px] font-bold bg-white border border-[#5ca0d3] text-[#31708f] hover:bg-[#f0f8ff] rounded-[2px] cursor-pointer disabled:opacity-50"
                            >
                              Verify / Review
                            </button>
                          )}

                          {["SUBMITTED", "UNDER_REVIEW"].includes(app.status) && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => updateStatus(app.id, "APPROVED")}
                              className="h-[34px] px-3 text-[12px] font-bold bg-[#35A5F1] hover:bg-[#1e90db] text-white rounded-[2px] cursor-pointer disabled:opacity-50"
                            >
                              Approve
                            </button>
                          )}

                          {["SUBMITTED", "UNDER_REVIEW", "APPROVED"].includes(app.status) && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => updateStatus(app.id, "READY_FOR_COLLECTION")}
                              className="h-[34px] px-3.5 text-[12.5px] font-bold bg-[#7cb342] hover:bg-[#6ea528] text-white rounded-[2px] cursor-pointer disabled:opacity-50"
                            >
                              {busy ? "Updating..." : "Done — Ready & Email Student"}
                            </button>
                          )}

                          {app.status === "READY_FOR_COLLECTION" && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => updateStatus(app.id, "COLLECTED")}
                              className="h-[34px] px-3.5 text-[12.5px] font-bold bg-[#5ca0d3] hover:bg-[#488cc0] text-white rounded-[2px] cursor-pointer disabled:opacity-50"
                            >
                              Mark Certificate Collected
                            </button>
                          )}

                          {app.status !== "READY_FOR_COLLECTION" && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => updateStatus(app.id, "REJECTED")}
                              className="h-[34px] px-3 text-[12px] font-bold bg-white border border-[#d9534f] text-[#d9534f] hover:bg-[#f2dede] rounded-[2px] cursor-pointer disabled:opacity-50"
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
