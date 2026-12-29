import { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import api from "../api/client";
import { useAuth } from "./AuthContext";

const WS_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api").replace(/\/api\/?$/, "");

const PresenceContext = createContext({
  onlineUserIds: new Set(),
  isUserOnline: () => false,
  refreshPresence: () => {},
});

export function PresenceProvider({ children }) {
  const { user } = useAuth();
  const [onlineUserIds, setOnlineUserIds] = useState(new Set());
  const clientRef = useRef(null);
  const heartbeatTimerRef = useRef(null);

  // Fetch current online users from backend
  const fetchOnlineUsers = useCallback(async () => {
    try {
      const res = await api.get("/presence/online-users");
      const list = res.data?.onlineUserIds || [];
      const idSet = new Set(list.map((id) => Number(id)));
      setOnlineUserIds(idSet);
    } catch {
      // Non-fatal if backend presence endpoint is warming up
    }
  }, []);

  // Send heartbeat to backend
  const sendHeartbeat = useCallback(async () => {
    if (!user?.id) return;
    try {
      await api.post("/presence/heartbeat");

      if (clientRef.current && clientRef.current.connected) {
        try {
          clientRef.current.publish({
            destination: "/app/presence/heartbeat",
            body: JSON.stringify({ userId: user.id }),
          });
        } catch {
          // ignore
        }
      }
    } catch {
      // ignore
    }
  }, [user?.id]);

  // Connect to STOMP WebSocket only when a user is signed in (keeps public pages fast)
  useEffect(() => {
    if (!user?.id) {
      setOnlineUserIds(new Set());
      return;
    }

    let cancelled = false;

    fetchOnlineUsers();
    sendHeartbeat();

    Promise.all([import("sockjs-client"), import("@stomp/stompjs")])
      .then(([{ default: SockJS }, { Client }]) => {
        if (cancelled) return;
        const token = localStorage.getItem("pc_token");
        const client = new Client({
          webSocketFactory: () => new SockJS(`${WS_BASE_URL}/ws`),
          connectHeaders: { Authorization: token ? `Bearer ${token}` : "" },
          reconnectDelay: 5000,
          onConnect: () => {
            client.subscribe("/topic/presence", (frame) => {
              try {
                const data = JSON.parse(frame.body);
                if (data && data.userId) {
                  const uId = Number(data.userId);
                  setOnlineUserIds((prev) => {
                    const next = new Set(prev);
                    if (data.isOnline) {
                      next.add(uId);
                    } else {
                      next.delete(uId);
                    }
                    return next;
                  });
                }
              } catch {
                // ignore malformed frame
              }
            });

            try {
              client.publish({
                destination: "/app/presence/heartbeat",
                body: JSON.stringify({ userId: user.id }),
              });
            } catch {
              // ignore
            }
          },
        });

        client.activate();
        clientRef.current = client;
      })
      .catch(() => {
        // Presence REST heartbeat continues as fallback
      });

    // Periodic heartbeat every 30s while tab is visible
    heartbeatTimerRef.current = setInterval(() => {
      if (document.visibilityState === "visible") {
        sendHeartbeat();
      }
    }, 30000);

    // Periodic sync poll every 45s while tab is visible
    const pollInterval = setInterval(() => {
      if (document.visibilityState === "visible") {
        fetchOnlineUsers();
      }
    }, 45000);

    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        sendHeartbeat();
        fetchOnlineUsers();
      }
    }
    document.addEventListener("visibilitychange", handleVisibilityChange);

    function handlePageHide() {
      try {
        const tokenStr = localStorage.getItem("pc_token");
        if (tokenStr) {
          fetch(`${WS_BASE_URL}/api/presence/offline`, {
            method: "POST",
            keepalive: true,
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${tokenStr}`,
            },
            body: "{}",
          }).catch(() => {});
        }
      } catch {
        // ignore
      }
    }
    window.addEventListener("pagehide", handlePageHide);

    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pagehide", handlePageHide);
      if (heartbeatTimerRef.current) clearInterval(heartbeatTimerRef.current);
      clearInterval(pollInterval);
      if (clientRef.current) {
        clientRef.current.deactivate();
        clientRef.current = null;
      }
    };
  }, [user?.id, fetchOnlineUsers, sendHeartbeat]);

  // Check if a specific user is currently online
  const isUserOnline = useCallback(
    (targetUserId) => {
      if (!targetUserId) return false;
      const numId = Number(targetUserId);
      // Current user is always online if logged in
      if (user?.id && Number(user.id) === numId) return true;
      return onlineUserIds.has(numId);
    },
    [onlineUserIds, user?.id]
  );

  return (
    <PresenceContext.Provider
      value={{
        onlineUserIds,
        isUserOnline,
        refreshPresence: fetchOnlineUsers,
      }}
    >
      {children}
    </PresenceContext.Provider>
  );
}

export function usePresence() {
  return useContext(PresenceContext);
}

export default PresenceContext;
