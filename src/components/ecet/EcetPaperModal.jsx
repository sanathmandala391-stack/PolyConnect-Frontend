import { useEffect, useState } from "react";
import {
  getPaperPreviewUrl,
  getPaperOpenTabUrl,
  getPaperDownloadUrl,
} from "../../data/ecet";

/**
 * Plain, fast Government-style Document Viewer Modal.
 * Supports smooth scrolling & native full-screen fallback on mobile viewports.
 */
export default function EcetPaperModal({ paper, onClose }) {
  const [useBackup, setUseBackup] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);

  useEffect(() => {
    setUseBackup(false);
    setIframeLoaded(false);
  }, [paper?.id]);

  // Lock background page scroll cleanly while modal is open
  useEffect(() => {
    if (!paper) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [paper, onClose]);

  if (!paper) return null;

  const activeUrl =
    useBackup && paper.backupUrl ? paper.backupUrl : paper.paperUrl;
  const previewSrc = getPaperPreviewUrl(activeUrl);
  const openTabHref = getPaperOpenTabUrl(activeUrl);
  const downloadHref = getPaperDownloadUrl(activeUrl);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-1.5 sm:p-4 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={paper.title}
    >
      <div
        className="bg-white w-full max-w-6xl h-[94dvh] sm:h-[92vh] flex flex-col border border-gray-400 shadow-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        style={{ fontFamily: "'Open Sans', 'Mulish', Arial, sans-serif" }}
      >
        {/* Top Navy Header Bar */}
        <div className="bg-[#1a365d] text-white px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="text-[13px] sm:text-[15px] font-bold truncate max-w-full">
            ECET {paper.year} &mdash; {paper.branch} Question Paper
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
            {paper.hasBackup && (
              <button
                type="button"
                onClick={() => {
                  setIframeLoaded(false);
                  setUseBackup((prev) => !prev);
                }}
                className="px-2.5 sm:px-3 py-1 bg-[#2196f3] hover:bg-[#1976d2] text-white text-[11px] sm:text-xs font-semibold border border-white/20 cursor-pointer"
              >
                {useBackup ? "Main Link" : "Backup Link"}
              </button>
            )}

            <a
              href={openTabHref}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 sm:px-3 py-1 bg-white text-[#1a365d] hover:bg-gray-100 text-[11px] sm:text-xs font-bold no-underline"
            >
              Open Full Screen
            </a>

            <a
              href={downloadHref}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 sm:px-3 py-1 bg-[#2e7d32] hover:bg-[#1b5e20] text-white text-[11px] sm:text-xs font-bold no-underline"
            >
              Download PDF
            </a>

            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1 bg-[#e53935] hover:bg-[#c62828] text-white text-[11px] sm:text-xs font-bold rounded-full cursor-pointer"
            >
              Close &times;
            </button>
          </div>
        </div>

        {/* Mobile Native Scroll Helper Strip (Mobile browsers often restrict touch scrolling inside embedded Drive/PDF iframes) */}
        <div className="sm:hidden bg-[#eaf6ff] border-b border-[#bcdffb] px-3 py-1.5 flex items-center justify-between gap-2 text-[11px] text-[#1a365d] shrink-0">
          <span>For smooth mobile scroll &amp; zoom:</span>
          <a
            href={openTabHref}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#2196f3] text-white font-bold px-2.5 py-1 no-underline shrink-0"
          >
            Open in Viewer &rarr;
          </a>
        </div>

        {/* Scrollable Viewer Surface */}
        <div
          className="relative flex-1 min-h-0 bg-gray-100 overflow-auto"
          style={{
            WebkitOverflowScrolling: "touch",
            touchAction: "pan-x pan-y pinch-zoom",
          }}
        >
          {!iframeLoaded && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-white z-10 p-6 text-center">
              <div className="w-7 h-7 border-2 border-[#2196f3] border-t-transparent rounded-full animate-spin mb-2.5" />
              <p className="text-xs sm:text-sm text-gray-700 font-semibold">
                Loading ECET {paper.year} ({paper.branch}) Question Paper...
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Taking too long?{" "}
                <a
                  href={openTabHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#2196f3] font-bold underline"
                >
                  Open directly in browser tab
                </a>
              </p>
            </div>
          )}

          <iframe
            key={previewSrc}
            src={previewSrc}
            title={paper.title}
            scrolling="yes"
            className="w-full h-full min-h-[75dvh] border-0 block"
            allow="autoplay"
            onLoad={() => setIframeLoaded(true)}
          />
        </div>
      </div>
    </div>
  );
}
