import React from "react";

function formatDateIndia(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

function GreenCheckIcon() {
  return (
    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.5 12.3l2.4 2.4 4.8-5.1" />
    </svg>
  );
}

function GreyPendingIcon() {
  return (
    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.5 9.5l5 5m0-5l-5 5" />
    </svg>
  );
}

function RejectedIcon() {
  return (
    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.1" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.5 9.5l5 5m0-5l-5 5" />
    </svg>
  );
}

/**
 * Government-portal horizontal status tracker (NVSP / SBTET style)
 * displaying green completed nodes, grey pending nodes, dates, and reference numbers.
 */
export default function CertificateStatusStepper({ application }) {
  if (!application) return null;

  const {
    status,
    submittedAt,
    forwardedToHodAt,
    reviewedAt,
    approvedAt,
    readyAt,
    collectedAt,
    rejectedAt,
    applicationNumber,
    branchName,
    assignedHodName,
    hodEmailNotified,
  } = application;

  const isRejected = status === "REJECTED";
  const isCollected = status === "COLLECTED";
  const isUnderReview = ["UNDER_REVIEW", "APPROVED", "READY_FOR_COLLECTION", "COLLECTED"].includes(status);
  const isApproved = ["APPROVED", "READY_FOR_COLLECTION", "COLLECTED"].includes(status);
  const isReady = ["READY_FOR_COLLECTION", "COLLECTED"].includes(status);
  const completedNodeState = isCollected ? "ash" : "done";

  const steps = isRejected
    ? [
        {
          key: "submitted",
          title: "Submitted",
          subtitle: formatDateIndia(submittedAt) || "Completed",
          state: "done",
        },
        {
          key: "forwarded",
          title: "Forwarded to HOD",
          subtitle: formatDateIndia(forwardedToHodAt || submittedAt) || (branchName ? `${branchName} Dept` : "Routed"),
          state: "done",
        },
        {
          key: "review",
          title: "HOD Verified",
          subtitle: formatDateIndia(reviewedAt || rejectedAt) || "Checked",
          state: "done",
        },
        {
          key: "rejected",
          title: "Application Returned",
          subtitle: formatDateIndia(rejectedAt) || "Rejected by HOD",
          state: "rejected",
        },
      ]
    : [
        {
          key: "submitted",
          title: "Submitted",
          subtitle: formatDateIndia(submittedAt) || "Completed",
          state: completedNodeState,
        },
        {
          key: "forwarded",
          title: hodEmailNotified ? "Emailed to HOD" : "Forwarded to HOD",
          subtitle:
            formatDateIndia(forwardedToHodAt || submittedAt) ||
            assignedHodName ||
            `${branchName || "Dept"} HOD`,
          state: completedNodeState,
        },
        {
          key: "review",
          title: isUnderReview ? "HOD Verified" : "Pending HOD Review",
          subtitle: isUnderReview
            ? formatDateIndia(reviewedAt || approvedAt || readyAt) || "Verified"
            : assignedHodName
              ? `With ${assignedHodName}`
              : "Awaiting HOD Action",
          state: isUnderReview ? completedNodeState : "pending",
        },
        {
          key: "approved",
          title: isApproved ? "Approved" : "Approval Pending",
          subtitle: isApproved
            ? formatDateIndia(approvedAt || readyAt) || "Approved"
            : "Under Verification",
          state: isApproved ? completedNodeState : "pending",
        },
        {
          key: "ready",
          title: isCollected
            ? "Certificate Collected"
            : isReady
              ? "Ready for Collection"
              : "Not Ready, Under Processing",
          subtitle: isCollected
            ? formatDateIndia(collectedAt || readyAt) || applicationNumber
            : isReady
              ? formatDateIndia(readyAt) || applicationNumber
              : "Pending HOD Completion",
          state: isReady ? completedNodeState : "pending",
        },
      ];

  return (
    <div className="w-full overflow-x-auto py-3 px-1">
      <div className="min-w-[640px] relative flex items-start justify-between">
        {/* Horizontal connecting baseline centered on circle icons */}
        <div
          className={`absolute top-[19px] left-[8%] right-[8%] h-[2px] z-0 ${
            isCollected ? "bg-[#b0b5ba]" : "bg-[#bdbdbd]"
          }`}
          aria-hidden="true"
        />

        {steps.map((step) => {
          const circleClass =
            step.state === "done"
              ? "bg-[#00b020]"
              : step.state === "ash"
                ? "bg-[#7d848b]"
                : step.state === "rejected"
                  ? "bg-[#dc2626]"
                  : "bg-[#9e9e9e]";

          const labelColor =
            step.state === "rejected"
              ? "text-[#b91c1c]"
              : step.state === "ash"
                ? "text-[#555b61]"
                : step.state === "done"
                  ? "text-[#1f2937]"
                  : "text-[#4b5563]";

          return (
            <div
              key={step.key}
              className="relative z-10 flex-1 flex flex-col items-center text-center px-2"
            >
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center shadow-2xs ring-4 ring-white ${circleClass}`}
              >
                {(step.state === "done" || step.state === "ash") && <GreenCheckIcon />}
                {step.state === "rejected" && <RejectedIcon />}
                {step.state === "pending" && <GreyPendingIcon />}
              </div>

              <div className={`mt-2 text-[12.5px] font-semibold leading-snug ${labelColor}`}>
                {step.title}
              </div>
              <div className="mt-0.5 text-[11.5px] text-[#4b5563] leading-tight">
                {step.subtitle}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
