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
  },
});

const MEMORY_CACHE = new Map();
const IN_FLIGHT_REQUESTS = new Map();

/**
 * Deduplicates concurrent identical fetches and caches results in memory for ttlMs
 * so switching tabs or routes renders immediately without redundant network hops.
 */
export async function cachedFetch(key, ttlMs, fetcher, { force = false } = {}) {
  const now = Date.now();
  if (!force) {
    const entry = MEMORY_CACHE.get(key);
    if (entry && entry.expiresAt > now) {
      return entry.value;
    }
  }
  if (IN_FLIGHT_REQUESTS.has(key)) {
    return IN_FLIGHT_REQUESTS.get(key);
  }
  const promise = Promise.resolve()
    .then(fetcher)
    .then((result) => {
      MEMORY_CACHE.set(key, { value: result, expiresAt: Date.now() + ttlMs });
      return result;
    })
    .finally(() => {
      IN_FLIGHT_REQUESTS.delete(key);
    });
  IN_FLIGHT_REQUESTS.set(key, promise);
  return promise;
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("pc_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  // Only append cache-buster when explicitly requested, keeping URLs deduplicable
  if (config.method === "get" && config.fresh) {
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

const REFERENCE_CACHE_TTL_MS = 5 * 60 * 1000;
const CIRCULARS_MEMORY_TTL_MS = 60 * 1000;
const SBTET_COUNTS_TTL_MS = 3 * 60 * 1000;

/**
 * Fetch Exam Month/Year list based on Fee Type ("Regular" or "Backlog").
 * Endpoint: GET /api/sbtet/fee/exam-month-year?feeType={feeType}
 */
export const getExamMonthYear = async (feeType = "Regular") => {
  return cachedFetch(`exam-month-year:${feeType}`, REFERENCE_CACHE_TTL_MS, async () => {
    const response = await api.get("/sbtet/fee/exam-month-year", {
      params: { feeType },
    });
    return response.data;
  });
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
  return cachedFetch("courses:all", REFERENCE_CACHE_TTL_MS, async () => {
    const res = await api.get("/courses");
    return res.data;
  });
};

export const getCurrentAcademicYear = async () => {
  return cachedFetch("courses:academic-year", REFERENCE_CACHE_TTL_MS, async () => {
    const res = await api.get("/courses/academic-year");
    return res.data.academicYear;
  });
};

export const getCollegesForBranch = async (branchCode) => {
  return cachedFetch(`courses:branch:${branchCode}`, REFERENCE_CACHE_TTL_MS, async () => {
    const res = await api.get(`/courses/${branchCode}/colleges`);
    return res.data;
  });
};

export const getCoursesForCollege = async (collegeCode) => {
  return cachedFetch(`courses:college:${collegeCode}`, REFERENCE_CACHE_TTL_MS, async () => {
    const res = await api.get(`/courses/colleges/${collegeCode}`);
    return res.data;
  });
};

export const getCollegeSummary = async () => {
  return cachedFetch("courses:college-summary", REFERENCE_CACHE_TTL_MS, async () => {
    const res = await api.get("/courses/college-summary");
    return res.data;
  });
};

const CIRCULARS_CACHE_KEY = "pc_cache_circulars";

async function fetchJsonViaUrls(urls, timeoutMs = 8000) {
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
      return await res.text();
    } catch {
      // try next URL
    } finally {
      if (timer) clearTimeout(timer);
    }
  }
  return null;
}

export const fetchSbtetServiceCounts = async () => {
  return cachedFetch("sbtet:service-counts", SBTET_COUNTS_TTL_MS, async () => {
    const raw = await fetchJsonViaUrls(
      [
        "/api/sbtet-relay/PreExamination/GetStudentServicesCounts",
        "/sbtet-api/PreExamination/GetStudentServicesCounts",
      ],
      6000
    );
    if (raw) {
      try {
        const parsed = parseSbtetObjectPayload(raw);
        if (parsed) return parsed;
      } catch {
        // fall through to backend
      }
    }
    const res = await api.get("/sbtet/service-counts", { timeout: 15000 });
    return res.data;
  });
};

export const fetchSbtetVisitorCount = async () => {
  return cachedFetch("sbtet:visitor-count", SBTET_COUNTS_TTL_MS, async () => {
    const raw = await fetchJsonViaUrls(
      [
        "/api/sbtet-relay/PreExamination/GetWebSiteVisiterCount",
        "/sbtet-api/PreExamination/GetWebSiteVisiterCount",
      ],
      6000
    );
    if (raw) {
      try {
        const parsed = parseSbtetObjectPayload(raw);
        if (parsed) return parsed;
      } catch {
        // fall through to backend
      }
    }
    const res = await api.get("/sbtet/visitor-count", { timeout: 15000 });
    return res.data;
  });
};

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

async function fetchCircularsViaSbtetProxy(timeoutMs = 8000) {
  try {
    return await fetchCircularsViaUrl(`/api/sbtet-relay/AdminService/getCircularsActive?_t=${Date.now()}`, timeoutMs);
  } catch {
    return fetchCircularsViaUrl(`/sbtet-api/AdminService/getCircularsActive?_t=${Date.now()}`, timeoutMs);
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
    `/api/sbtet-relay/PreExamination/getAttendanceReport?Pin=${encodeURIComponent(cleanPin)}&_t=${Date.now()}`,
    `/sbtet-api/PreExamination/getAttendanceReport?Pin=${encodeURIComponent(cleanPin)}&_t=${Date.now()}`,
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
  const res = await api.get("/sbtet/circulars", { timeout: 25000 });
  const list = sortCircularsNewestFirst(parseSbtetCircularsPayload(res.data));
  if (list.length === 0) {
    throw new Error("Backend returned empty circulars list");
  }
  return list;
}

const circularUpdateSubscribers = new Set();

/**
 * Resolves immediately with the fastest valid SBTET/backend feed while deduping
 * concurrent calls and keeping an in-memory cache so page switches are instant.
 * Any slower source that finishes later with fresher items notifies subscribers.
 */
export const fetchSbtetCirculars = async ({ onUpdate, force = false } = {}) => {
  if (typeof onUpdate === "function") {
    circularUpdateSubscribers.add(onUpdate);
  }

  return cachedFetch(
    "sbtet:circulars",
    CIRCULARS_MEMORY_TTL_MS,
    () =>
      new Promise((resolve, reject) => {
        let best = [];
        let settledCount = 0;
        let resolved = false;
        let firstError = null;
        const totalSources = 2;

        const acceptCandidate = (candidate) => {
          const chosen = pickFresherCirculars(best, candidate);
          if (chosen !== best) {
            best = chosen;
            try {
              localStorage.setItem(CIRCULARS_CACHE_KEY, JSON.stringify(best));
            } catch {
              // Ignore storage quota errors
            }
            MEMORY_CACHE.set("sbtet:circulars", {
              value: best,
              expiresAt: Date.now() + CIRCULARS_MEMORY_TTL_MS,
            });
            circularUpdateSubscribers.forEach((cb) => {
              try {
                cb(best);
              } catch {
                // ignore subscriber errors
              }
            });
          }
          if (!resolved && best.length > 0) {
            resolved = true;
            resolve(best);
          }
        };

        const handleFailure = (err) => {
          if (!firstError) firstError = err;
        };

        const handleSourceDone = () => {
          settledCount += 1;
          if (settledCount >= totalSources) {
            if (!resolved) {
              if (best.length > 0) {
                resolved = true;
                resolve(best);
              } else {
                reject(firstError || new Error("SBTET circulars service is temporarily unavailable."));
              }
            }
            circularUpdateSubscribers.clear();
          }
        };

        fetchCircularsViaSbtetProxy()
          .then(acceptCandidate)
          .catch(handleFailure)
          .finally(handleSourceDone);

        fetchCircularsFromBackend()
          .then(acceptCandidate)
          .catch(handleFailure)
          .finally(handleSourceDone);
      }),
    { force }
  );
};

export default api;
