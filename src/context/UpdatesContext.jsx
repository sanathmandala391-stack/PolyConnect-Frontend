import { createContext, useContext, useState, useCallback, useEffect, useRef } from "react";
import api from "../api/client";

const UpdatesContext = createContext(null);
const SYNC_POLL_INTERVAL_MS = 5 * 60 * 1000;

export function UpdatesProvider({ children }) {
  const [lastSyncTime, setLastSyncTime] = useState(null);
  const lastSyncRef = useRef(null);

  // Low-frequency background sync check without blocking startup or waking sleeping dynos every few seconds
  useEffect(() => {
    let active = true;
    const checkSync = async () => {
      if (!active || document.hidden) return;
      try {
        const res = await api.get("/sbtet/last-sync");
        const newTime = res.data?.timestamp;
        if (!active || !newTime) return;
        if (lastSyncRef.current && newTime !== lastSyncRef.current) {
          window.dispatchEvent(new CustomEvent("polyconnect:force-refresh"));
          window.dispatchEvent(
            new CustomEvent("polyconnect:live-update", { detail: res.data })
          );
        }
        lastSyncRef.current = newTime;
        setLastSyncTime(newTime);
      } catch {
        // silent fail, retries on next tick
      }
    };

    const initialTimer = window.setTimeout(checkSync, 30_000);
    const intervalId = window.setInterval(checkSync, SYNC_POLL_INTERVAL_MS);
    return () => {
      active = false;
      window.clearTimeout(initialTimer);
      window.clearInterval(intervalId);
    };
  }, []);

  const clearUpdate = useCallback(() => {}, []);

  const triggerLiveSync = useCallback(() => {
    window.dispatchEvent(new CustomEvent("polyconnect:force-refresh"));
  }, []);

  return (
    <UpdatesContext.Provider
      value={{
        hasNewUpdate: false,
        clearUpdate,
        triggerLiveSync,
        lastSyncTime,
      }}
    >
      {children}
    </UpdatesContext.Provider>
  );
}

export const useUpdates = () => useContext(UpdatesContext);
