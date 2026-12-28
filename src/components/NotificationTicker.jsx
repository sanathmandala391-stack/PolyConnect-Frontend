import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { parseNotificationDate } from "../utils/notificationUtils";

const DEFAULT_PAUSE_MS = 2200;
const DEFAULT_SLIDE_MS = 1200;

function formatNotificationDate(item) {
  const rawDate = item?.NotificationDate || item?.date || item?.timeStamp;
  const parsed = parseNotificationDate(rawDate);
  if (parsed && !Number.isNaN(parsed.getTime())) {
    return parsed
      .toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
      .replace(/\//g, "-");
  }
  return item?.date || "";
}

function buildKeyedItems(items) {
  return items.slice(0, 5).map((item, index) => ({
    item,
    key: `${item?.ID ?? item?.Title ?? item?.title ?? "notice"}-${index}`,
  }));
}

/**
 * Classic government-portal vertical ticker (EasyTicker style):
 * displays only the 5 notifications, pauses on each state, slowly slides
 * the top notification upward out of view while the rest glide up one row,
 * and smoothly cycles the exited notification back into the 5th slot.
 */
export default function NotificationTicker({
  items = [],
  rowIcon,
  newGif,
  newGifUrl,
  isRecentNotification,
  pauseMs = DEFAULT_PAUSE_MS,
  slideMs = DEFAULT_SLIDE_MS,
}) {
  const topFive = useMemo(() => items.slice(0, 5), [items]);
  const itemsSignature = useMemo(
    () => topFive.map((n, idx) => n?.ID || n?.Title || n?.title || idx).join("|"),
    [topFive]
  );

  const [queue, setQueue] = useState(() => buildKeyedItems(topFive));
  const [slideOffset, setSlideOffset] = useState(0);
  const [isMoving, setIsMoving] = useState(false);
  const [isTransitionEnabled, setIsTransitionEnabled] = useState(true);
  const [enteringKey, setEnteringKey] = useState(null);
  const [isPaused, setIsPaused] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(() =>
    typeof document !== "undefined" ? document.hidden : false
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );

  const listRef = useRef(null);
  const firstItemRef = useRef(null);
  const prevSignatureRef = useRef(itemsSignature);
  const stepInFlightRef = useRef(false);

  const canScroll = queue.length > 1;

  // Rebuild queue only when the underlying 5 notifications actually change
  useEffect(() => {
    if (prevSignatureRef.current === itemsSignature) return;
    prevSignatureRef.current = itemsSignature;
    stepInFlightRef.current = false;
    setIsTransitionEnabled(false);
    setIsMoving(false);
    setSlideOffset(0);
    setEnteringKey(null);
    setQueue(buildKeyedItems(topFive));
  }, [itemsSignature, topFive]);

  // Re-enable CSS transform transition on the frame after an instant snap reset
  useEffect(() => {
    if (isTransitionEnabled || isMoving || slideOffset !== 0) return undefined;
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        setIsTransitionEnabled(true);
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
    };
  }, [isTransitionEnabled, isMoving, slideOffset]);

  useEffect(() => {
    const onVisibility = () => setIsTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);

    let mq;
    const onMotionChange = (e) => setPrefersReducedMotion(e.matches);
    if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
      mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener?.("change", onMotionChange);
    }

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      mq?.removeEventListener?.("change", onMotionChange);
    };
  }, []);

  const completeSlide = useCallback(() => {
    if (!stepInFlightRef.current) return;
    stepInFlightRef.current = false;

    const exited = queue[0];
    setIsTransitionEnabled(false);
    setIsMoving(false);
    setSlideOffset(0);
    setEnteringKey(exited ? exited.key : null);
    setQueue((prev) => (prev.length > 1 ? [...prev.slice(1), prev[0]] : prev));
  }, [queue]);

  // Stop -> Move timer
  useEffect(() => {
    if (!canScroll || isPaused || isTabHidden || prefersReducedMotion || isMoving || !isTransitionEnabled) {
      return undefined;
    }

    const timer = setTimeout(() => {
      const firstEl = firstItemRef.current;
      const height = firstEl ? firstEl.getBoundingClientRect().height : 0;
      if (height <= 0) return;

      stepInFlightRef.current = true;
      setEnteringKey(null);
      setIsMoving(true);
      setSlideOffset(height);
    }, pauseMs);

    return () => clearTimeout(timer);
  }, [canScroll, isPaused, isTabHidden, prefersReducedMotion, isMoving, isTransitionEnabled, pauseMs]);

  // Safety net if browser skips transitionend (e.g. minimized window)
  useEffect(() => {
    if (!isMoving) return undefined;
    const fallback = setTimeout(() => {
      completeSlide();
    }, slideMs + 180);
    return () => clearTimeout(fallback);
  }, [isMoving, slideMs, completeSlide]);

  const handleTransitionEnd = (e) => {
    if (e.target !== listRef.current || e.propertyName !== "transform") return;
    completeSlide();
  };

  return (
    <div
      className="h-full overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setIsPaused(false);
        }
      }}
    >
      <ul
        ref={listRef}
        className="list-none m-0 p-0 relative"
        onTransitionEnd={handleTransitionEnd}
        style={{
          transform: `translate3d(0, -${slideOffset}px, 0)`,
          transition: isTransitionEnabled ? `transform ${slideMs}ms ease-in-out` : "none",
          willChange: "transform",
        }}
      >
        {queue.map(({ item: n, key }, idx) => {
          const isExitingTop = isMoving && idx === 0;
          const isEnteringBottom = !isMoving && key === enteringKey;

          return (
            <li
              key={key}
              ref={idx === 0 ? firstItemRef : null}
              className={`py-[4px] ${isEnteringBottom ? "gov-ticker-enter" : ""}`}
              style={{
                opacity: isExitingTop ? 0 : 1,
                transition: isExitingTop ? `opacity ${Math.round(slideMs * 0.85)}ms ease-out` : undefined,
              }}
            >
              <a
                href={n.Url || n.link || "/circulars"}
                target={n.Url ? "_blank" : "_self"}
                rel={n.Url ? "noopener noreferrer" : undefined}
                className="flex items-start gap-2 no-underline group"
              >
                <span className="mt-[2px] shrink-0 inline-flex items-center justify-center">
                  <img
                    src={rowIcon}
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
                    {formatNotificationDate(n)}
                  </span>
                  <span className="text-[#2196f3] group-hover:underline font-normal">
                    {n.Title || n.title}
                    {isRecentNotification(n) && (
                      <img
                        src={newGif || newGifUrl}
                        alt="New"
                        className="inline-block h-[13px] w-auto align-middle ml-1.5 select-none"
                        onError={(e) => {
                          if (!e.currentTarget.dataset.retried) {
                            e.currentTarget.dataset.retried = "true";
                            e.currentTarget.src = newGifUrl;
                          } else {
                            e.currentTarget.style.display = "none";
                          }
                        }}
                      />
                    )}
                  </span>
                </div>
              </a>

              {idx < queue.length - 1 && (
                <div className="mt-[5px] border-b border-dotted border-[#222222]" />
              )}
            </li>
          );
        })}
      </ul>

      <style>{`
        @keyframes govTickerEnter {
          from {
            opacity: 0;
            transform: translateY(6px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .gov-ticker-enter {
          animation: govTickerEnter 450ms ease-out;
        }
      `}</style>
    </div>
  );
}
