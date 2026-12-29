import axios from "axios";
import {
  parseSbtetCircularsPayload,
  pickFresherCirculars,
  sortCircularsNewestFirst,
} from "../utils/notificationUtils";

// PolyConnect's own backend only. This app never calls SBTET's site directly —
// every SBTET-derived value (results, attendance, circulars) comes through /api/sbtet/* and
// /api/student/attendance*, which the Spring Boot backend proxies server-side.
const BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://polyconnect-backend.onrender.com/api";

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
    "Cache-Control": "no-cache, no-store, must-revalidate",
    Pragma: "no-cache",
    Expires: "0",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("pc_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  // Ensure GET requests always bypass browser/proxy cache
  if (config.method === "get") {
    config.params = {
      ...config.params,
      _t: Date.now(),
    };
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err?.response?.status === 401) {
      localStorage.removeItem("pc_token");
      localStorage.removeItem("pc_user");
      if (!window.location.pathname.startsWith("/login")) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(err);
  }
);

export function apiErrorMessage(err, fallback = "Something went wrong. Please try again.") {
  return err?.response?.data?.message || err?.response?.data?.error || err?.message || fallback;
}

/**
 * Fetch Consolidated Results for a given PIN.
 * Endpoint: GET /api/sbtet/consolidated-results?pin={pin}
 */
export const getConsolidatedResults = async (pin) => {
  const response = await api.get("/sbtet/consolidated-results", {
    params: { pin },
  });
  return response.data;
};

/**
 * Fetch Exam Month/Year list based on Fee Type ("Regular" or "Backlog").
 * Endpoint: GET /api/sbtet/fee/exam-month-year?feeType={feeType}
 */
export const getExamMonthYear = async (feeType = "Regular") => {
  const response = await api.get("/sbtet/fee/exam-month-year", {
    params: { feeType },
  });
  return response.data;
};

/**
 * Fetch Challan Numbers for a given ExamMonthYearID and PIN.
 * Endpoint: GET /api/sbtet/fee/challan-numbers?examMonthYearId={id}&pin={pin}
 */
export const getChallanNumbers = async (examMonthYearId, pin) => {
  const response = await api.get("/sbtet/fee/challan-numbers", {
    params: { examMonthYearId, pin },
  });
  return response.data;
};

/**
 * Fetch Challan Details by Challan Number.
 * Endpoint: GET /api/sbtet/fee/challan-details?chalanaNo={chalanaNo}
 */
export const getChallanDetails = async (chalanaNo) => {
  const response = await api.get("/sbtet/fee/challan-details", {
    params: { chalanaNo },
  });
  return response.data;
};




export const getAllCourses = async () => {
  const res = await api.get("/courses");
  return res.data; // [{courseId, branchCode, branchName, courseName, active}, ...]
};

export const getCurrentAcademicYear = async () => {
  const res = await api.get("/courses/academic-year");
  return res.data.academicYear; // "2026-27"
};

export const getCollegesForBranch = async (branchCode) => {
  const res = await api.get(`/courses/${branchCode}/colleges`);
  return res.data; // [{collegeCode, collegeName, courseName, branchCode, intake, academicYear}, ...]
};

export const getCoursesForCollege = async (collegeCode) => {
  const res = await api.get(`/courses/colleges/${collegeCode}`);
  return res.data;
};


export const getCollegeSummary = async () => {
  const res = await api.get("/courses/college-summary");
  return res.data; // [{typeName, collegeCount, totalIntake}, ..., {typeName: "Total", ...}]
};

const CIRCULARS_CACHE_KEY = "pc_cache_circulars";

async function fetchCircularsViaUrl(url, timeoutMs) {
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const res = await fetch(url, {
      cache: "no-store",
      referrerPolicy: "no-referrer",
      headers: { Accept: "application/json" },
      signal: controller ? controller.signal : undefined,
    });
    if (!res.ok) {
      throw new Error(`SBTET proxy returned HTTP ${res.status}`);
    }
    const rawText = await res.text();
    const list = sortCircularsNewestFirst(parseSbtetCircularsPayload(rawText));
    if (list.length === 0) {
      throw new Error("SBTET proxy returned empty circulars payload");
    }
    return list;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function fetchCircularsViaSbtetProxy(timeoutMs = 10000) {
  try {
    return await fetchCircularsViaUrl(`/sbtet-api/AdminService/getCircularsActive?_t=${Date.now()}`, timeoutMs);
  } catch {
    return fetchCircularsViaUrl(`/api/sbtet-relay/AdminService/getCircularsActive?_t=${Date.now()}`, timeoutMs);
  }
}

function parseSbtetObjectPayload(rawText) {
  if (!rawText || typeof rawText !== "string") return null;
  const trimmed = rawText.trim();
  if (!trimmed || trimmed.startsWith("<")) return null;
  let parsed = JSON.parse(trimmed);
  if (typeof parsed === "string") {
    parsed = JSON.parse(parsed);
  }
  return parsed && typeof parsed === "object" ? parsed : null;
}

export const fetchSbtetAttendanceLive = async (pin, timeoutMs = 12000) => {
  const cleanPin = String(pin || "").trim();
  if (!cleanPin) return null;

  const urls = [
    `/sbtet-api/PreExamination/getAttendanceReport?Pin=${encodeURIComponent(cleanPin)}&_t=${Date.now()}`,
    `/api/sbtet-relay/PreExamination/getAttendanceReport?Pin=${encodeURIComponent(cleanPin)}&_t=${Date.now()}`,
  ];

  for (const url of urls) {
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
      const res = await fetch(url, {
        cache: "no-store",
        referrerPolicy: "no-referrer",
        headers: { Accept: "application/json" },
        signal: controller ? controller.signal : undefined,
      });
      if (!res.ok) continue;
      const parsed = parseSbtetObjectPayload(await res.text());
      if (parsed && Array.isArray(parsed.Table) && parsed.Table.length > 0) {
        return parsed;
      }
    } catch {
      // try next relay route
    } finally {
      if (timer) clearTimeout(timer);
    }
  }
  return null;
};

function parseAttendanceSummaryTimestamp(source) {
  if (!source) return 0;
  if (Array.isArray(source.Table) && source.Table[0]?.UpdatedDate) {
    return Date.parse(source.Table[0].UpdatedDate) || 0;
  }
  if (source.rawSummaryJson) {
    try {
      const parsed = typeof source.rawSummaryJson === "string"
        ? JSON.parse(source.rawSummaryJson)
        : source.rawSummaryJson;
      if (parsed?.UpdatedDate) {
        return Date.parse(parsed.UpdatedDate) || 0;
      }
    } catch {
      // ignore invalid JSON
    }
  }
  return source.lastSyncedAt ? Date.parse(source.lastSyncedAt) || 0 : 0;
}

export const pickFresherAttendanceReport = (directData, backendLive, backendFallback = null) => {
  const hasDirectRow = Array.isArray(directData?.Table) && directData.Table.length > 0;
  if (!hasDirectRow) {
    return backendLive || directData || null;
  }
  if (!backendLive) {
    return directData;
  }
  const directTs = parseAttendanceSummaryTimestamp(directData);
  const backendTs = Math.max(
    parseAttendanceSummaryTimestamp(backendLive),
    parseAttendanceSummaryTimestamp(backendFallback)
  );
  return directTs >= backendTs ? directData : backendLive;
};

async function fetchCircularsFromBackend() {
  const res = await api.get("/sbtet/circulars", { timeout: 45000 });
  const list = sortCircularsNewestFirst(parseSbtetCircularsPayload(res.data));
  if (list.length === 0) {
    throw new Error("Backend returned empty circulars list");
  }
  return list;
}

/**
 * Queries both the PolyConnect backend snapshot service and the same-origin
 * /sbtet-api proxy (Vercel Edge / Vite proxy) in parallel, keeping whichever
 * feed has newer circulars so live SBTET updates surface immediately while
 * preserved DB snapshots continue working during SBTET outages.
 */
export const fetchSbtetCirculars = async ({ onUpdate } = {}) => {
  let best = [];
  let firstError = null;

  const acceptCandidate = (candidate) => {
    const chosen = pickFresherCirculars(best, candidate);
    if (chosen !== best) {
      best = chosen;
      try {
        localStorage.setItem(CIRCULARS_CACHE_KEY, JSON.stringify(best));
      } catch {
        // Ignore storage quota errors
      }
      if (typeof onUpdate === "function") {
        onUpdate(best);
      }
    }
  };

  await Promise.allSettled([
    fetchCircularsViaSbtetProxy()
      .then(acceptCandidate)
      .catch((err) => {
        if (!firstError) firstError = err;
      }),
    fetchCircularsFromBackend()
      .then(acceptCandidate)
      .catch((err) => {
        if (!firstError) firstError = err;
      }),
  ]);

  if (best.length > 0) {
    return best;
  }
  throw firstError || new Error("SBTET circulars service is temporarily unavailable.");
};

export default api;
