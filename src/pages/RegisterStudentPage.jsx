import { useEffect, useMemo, useState, useRef } from "react";
import { Link } from "react-router-dom";
import api, { apiErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import GovLoader from "../components/GovLoader";
import {
  CheckCircle2,
  RefreshCw,
  AlertCircle
} from "lucide-react";

// In-memory cache for ultra-fast (0ms) instant auto-completion across repeated inputs
const studentPinCache = new Map();

// Helper to safely parse double-encoded or standard JSON from SBTET
function parseSbtetRow(data) {
  if (!data) return null;
  let parsed = data;
  if (typeof parsed === "string") {
    try {
      parsed = JSON.parse(parsed);
    } catch {
      // ignore
    }
  }
  if (typeof parsed === "string") {
    try {
      parsed = JSON.parse(parsed);
    } catch {
      // ignore
    }
  }

  const row =
    parsed?.Table?.[0] ||
    parsed?.summary ||
    (Array.isArray(parsed) ? parsed[0] : null) ||
    parsed;

  if (row && (row.Name || row.name || row.Pin || row.pin)) {
    return row;
  }
  return null;
}

// Multi-route high-speed fetching (sub-second fraction of time)
async function fetchSbtetStudentRecord(pin) {
  const cleanPin = pin.trim().toUpperCase();
  if (studentPinCache.has(cleanPin)) {
    return studentPinCache.get(cleanPin);
  }

  // Concurrent racing: Vite Proxy, Backend Controller Proxy, and Direct URL
  const fetchPromises = [
    // Route 1: Vite proxy (/sbtet-api -> https://www.sbtet.telangana.gov.in/api/api)
    fetch(`/sbtet-api/PreExamination/getAttendanceReport?Pin=${encodeURIComponent(cleanPin)}`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("Vite proxy failed"))))
      .then((data) => parseSbtetRow(data))
      .then((row) => (row && (row.Name || row.name) ? row : Promise.reject(new Error("No Name in row")))),

    // Route 2: Backend Spring Boot proxy (/api/sbtet/student-details)
    api
      .get(`/sbtet/student-details`, { params: { pin: cleanPin } })
      .then((res) => parseSbtetRow(res.data))
      .then((row) => (row && (row.Name || row.name) ? row : Promise.reject(new Error("No Name in backend")))),

    // Route 3: Direct SBTET URL
    fetch(`https://www.sbtet.telangana.gov.in/api/api/PreExamination/getAttendanceReport?Pin=${encodeURIComponent(cleanPin)}`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("Direct fetch failed"))))
      .then((data) => parseSbtetRow(data))
      .then((row) => (row && (row.Name || row.name) ? row : Promise.reject(new Error("No Name in direct")))),
  ];

  try {
    const row = await Promise.any(fetchPromises);
    if (row && (row.Name || row.name)) {
      studentPinCache.set(cleanPin, row);
      return row;
    }
    throw new Error("No student record found");
  } catch {
    // Fallback: Check sequentially if Promise.any rejected
    for (const p of fetchPromises) {
      try {
        const row = await p;
        if (row && (row.Name || row.name)) {
          studentPinCache.set(cleanPin, row);
          return row;
        }
      } catch {
        // continue
      }
    }
    return null;
  }
}

export default function RegisterStudentPage() {
  const { registerStudent } = useAuth();
  const [colleges, setColleges] = useState([]);
  const [branches, setBranches] = useState([]);
  const [schemes, setSchemes] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [loadingRefs, setLoadingRefs] = useState(true);
  const [refError, setRefError] = useState("");

  const [form, setForm] = useState({
    pin: "",
    fullName: "",
    email: "",
    phoneNumber: "",
    rawPassword: "",
    collegeCode: "",
    branchCode: "",
    schemeCode: "",
    currentSemester: "",
    admissionYear: new Date().getFullYear(),
  });

  // Auto-fetch state from SBTET
  const [fetchingPinData, setFetchingPinData] = useState(false);
  const [pinVerifiedRecord, setPinVerifiedRecord] = useState(null);
  const [fetchPinError, setFetchPinError] = useState("");
  const fetchTimeoutRef = useRef(null);
  const activePinRef = useRef("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    let isMounted = true;
    async function loadRefs() {
      try {
        const [collegesRes, branchesRes, schemesRes, semestersRes] =
          await Promise.all([
            api.get("/colleges/public"),
            api.get("/branches/public"),
            api.get("/sbtet/discovery/schemes"),
            api.get("/sbtet/discovery/semesters"),
          ]);
        if (!isMounted) return;
        setColleges(Array.isArray(collegesRes.data) ? collegesRes.data : []);
        setBranches(Array.isArray(branchesRes.data) ? branchesRes.data : []);
        setSchemes(Array.isArray(schemesRes.data) ? schemesRes.data : []);
        setSemesters(
          Array.isArray(semestersRes.data) ? semestersRes.data : []
        );
      } catch (err) {
        if (isMounted) {
          setRefError(
            apiErrorMessage(
              err,
              "Could not load registration reference data from backend."
            )
          );
        }
      } finally {
        if (isMounted) setLoadingRefs(false);
      }
    }
    loadRefs();
    return () => {
      isMounted = false;
    };
  }, []);

  const selectedCollege = useMemo(
    () => colleges.find((c) => c.code === form.collegeCode),
    [colleges, form.collegeCode]
  );

  // Only branches offered by the selected college are displayed
  const offeredBranches = useMemo(() => {
    if (!selectedCollege) return [];
    const codes = new Set(selectedCollege.branchCodes || []);
    return branches.filter((b) => codes.has(b.code));
  }, [selectedCollege, branches]);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  // Helper: extract 3-digit college code and branch code from SBTET PIN (e.g. 24047-CS-023 -> 047, CS)
  const extractPinParts = (pinVal) => {
    const match = String(pinVal || "")
      .trim()
      .toUpperCase()
      .match(/^(\d{2})(\d{3})-([A-Z]{2,4})-(\d{3,4})$/);
    if (!match) return null;
    return {
      yearPrefix: match[1],
      collegeCode: match[2],
      branchCode: match[3],
      rollNumber: match[4],
    };
  };

  // Validate whether the typed PIN's college/branch code exists in registered colleges and matches selections (even before full PIN finish)
  const getPinCollegeValidationError = (pinVal, selectedCollegeCode, selectedBranchCode) => {
    const clean = String(pinVal || "").trim().toUpperCase();
    const collegePrefixMatch = clean.match(/^\d{2}(\d{3})/);
    if (collegePrefixMatch) {
      const pinCollegeCode = collegePrefixMatch[1];
      if (colleges.length > 0 && !colleges.some((c) => c.code === pinCollegeCode)) {
        return `Student Not Found — College code '${pinCollegeCode}' in PIN is not available on this portal.`;
      }
      if (selectedCollegeCode && pinCollegeCode !== selectedCollegeCode) {
        return `Student Not Found — College code '${selectedCollegeCode}' and Student PIN college code '${pinCollegeCode}' do not match.`;
      }
    }
    const branchMatch = clean.match(/^\d{2}\d{3}-([A-Z]{2,4})(?:-|$)/);
    if (branchMatch && selectedBranchCode && branchMatch[1] !== selectedBranchCode.toUpperCase()) {
      return `Student Not Found — Selected branch '${selectedBranchCode}' and Student PIN branch '${branchMatch[1]}' do not match.`;
    }
    return "";
  };

  // Handle PIN input with instant debounce & automated SBTET fetch
  const handlePinChange = (inputVal) => {
    const upper = inputVal.toUpperCase().trim();
    update("pin", upper);
    activePinRef.current = upper;

    if (fetchTimeoutRef.current) {
      clearTimeout(fetchTimeoutRef.current);
    }

    if (pinVerifiedRecord && pinVerifiedRecord.Pin !== upper) {
      setPinVerifiedRecord(null);
    }
    setFetchingPinData(false);
    setFetchPinError("");

    const mismatchErr = getPinCollegeValidationError(upper, form.collegeCode, form.branchCode);
    if (mismatchErr) {
      setFetchPinError(mismatchErr);
      return;
    }

    // SBTET PIN format: e.g. 24047-CS-023 or 24047-CS-008
    const parts = upper.split("-");
    const isPotentialPin = parts.length === 3 && parts[0].length >= 4 && parts[1].length >= 1 && parts[2].length >= 2;
    if (!isPotentialPin) return;

    // Fast 250ms debounce for instantaneous auto-completion
    fetchTimeoutRef.current = setTimeout(async () => {
      if (activePinRef.current !== upper) return;

      setFetchingPinData(true);
      setFetchPinError("");
      try {
        const row = await fetchSbtetStudentRecord(upper);
        if (activePinRef.current !== upper) return;

        if (row && (row.Name || row.name)) {
          const studentName = row.Name || row.name;
          const scheme = row.Scheme || row.scheme || "";
          const sem = row.Semester || (row.semid ? `${row.semid}SEM` : "");
          const college = row.CollegeCode || extractPinParts(upper)?.collegeCode || "";
          const branch = row.BranchCode || extractPinParts(upper)?.branchCode || "";

          const postFetchErr = getPinCollegeValidationError(upper, form.collegeCode, form.branchCode);
          if (postFetchErr) {
            setPinVerifiedRecord(null);
            setFetchPinError(postFetchErr);
            return;
          }

          // Derive admission year from first 2 digits of PIN: e.g. 24 -> 2024
          const matchYear = upper.match(/^(\d{2})/);
          const admYear = matchYear
            ? 2000 + parseInt(matchYear[1], 10)
            : new Date().getFullYear();

          setForm((prev) => ({
            ...prev,
            fullName: studentName,
            schemeCode: scheme || prev.schemeCode,
            currentSemester: sem || prev.currentSemester,
            admissionYear: admYear || prev.admissionYear,
            collegeCode: prev.collegeCode || college,
            branchCode: prev.branchCode || branch,
          }));

          setPinVerifiedRecord({
            name: studentName,
            scheme: scheme,
            semester: sem,
            collegeCode: college,
            branchCode: branch,
            Pin: upper,
          });
          setFetchPinError("");
        } else {
          setFetchPinError("Student Not Found — no official SBTET record matching this PIN.");
        }
      } catch {
        if (activePinRef.current === upper) {
          setFetchPinError("Student Not Found in SBTET auto-fetch. Check PIN or verify details.");
        }
      } finally {
        if (activePinRef.current === upper) {
          setFetchingPinData(false);
        }
      }
    }, 250);
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const cleanPin = form.pin.trim().toUpperCase();
    const parsedPin = extractPinParts(cleanPin);
    if (!parsedPin) {
      setError("Invalid Student PIN format. Required format: YYCCC-BB-NNN (e.g. 24047-CS-023).");
      return;
    }
    const pinCollegeErr = getPinCollegeValidationError(cleanPin, form.collegeCode, form.branchCode);
    if (pinCollegeErr) {
      setError(pinCollegeErr);
      return;
    }
    if (form.branchCode && parsedPin.branchCode !== form.branchCode.toUpperCase()) {
      setError(`Student Not Found — PIN branch code '${parsedPin.branchCode}' does not match selected branch '${form.branchCode}'.`);
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        pin: cleanPin,
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phoneNumber: form.phoneNumber.trim(),
        rawPassword: form.rawPassword,
        schemeCode: form.schemeCode,
        currentSemester: form.currentSemester,
        admissionYear: Number(form.admissionYear),
      };
      const res = await registerStudent(
        payload,
        form.collegeCode,
        form.branchCode
      );
      setSuccess(res);
    } catch (err) {
      setError(
        apiErrorMessage(
          err,
          "Student registration failed. Please verify your details."
        )
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingRefs) {
    return (
      <GovLoader label="Loading official institutions and academic branches…" />
    );
  }

  if (success) {
    return (
      <div className="max-w-xl mx-auto bg-white border border-gray-300 rounded-none shadow-xs my-8 overflow-hidden font-sans">
        <div className="bg-[#0b3c5d] text-white px-5 py-3 flex items-center justify-between">
          <span className="font-serif font-bold text-sm tracking-wide flex items-center gap-2">
            Registration Submitted Successfully
          </span>
        </div>

        <div className="p-6 text-center space-y-4 bg-white">
          <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7 text-emerald-600" />
          </div>

          <p className="text-xs md:text-sm text-gray-700">
            {success.message ||
              "Your student account registration has been submitted to your department HOD for verification."}
          </p>

          <div className="bg-[#f0f4f8] border border-gray-300 p-4 rounded-none text-left text-xs space-y-2 font-mono">
            <div>
              <span className="text-gray-500 font-bold uppercase" style={{ fontFamily: "Mulish" }}>
                Student PIN:
              </span>{" "}
              <strong className="text-gray-900" style={{ fontFamily: "Mulish, sans-serif" }}>
                {success.pin || form.pin}
              </strong>
            </div>
            <div>
              <span className="text-gray-500 font-bold uppercase" style={{ fontFamily: "Mulish" }}>
                Full Name:
              </span>{" "}
              <strong className="text-gray-900" style={{ fontFamily: "Mulish, sans-serif" }}>
                {form.fullName}
              </strong>
            </div>
            <div>
              <span className="text-gray-500 font-bold uppercase" style={{ fontFamily: "Mulish" }}>
                Status:
              </span>{" "}
              <strong className="text-amber-700 uppercase" style={{ fontFamily: "Mulish, sans-serif" }}>
                {success.status || "PENDING HOD APPROVAL"}
              </strong>
            </div>
          </div>

          <p className="text-xs text-gray-500">
            Once your department HOD verifies and approves your account, you will
            be able to log in using your PIN and password.
          </p>

          <div className="pt-2" style={{ fontFamily: "Mulish, sans-serif" }}>
            <Link
              style={{ fontFamily: "Mulish, sans-serif", fontSize: "12px" }}
              to="/login"
              className="inline-block w-full bg-[#2895f1] hover:bg-[#1d82d9] text-white text-xs font-bold py-2.5 uppercase tracking-wider transition-colors rounded-none text-center"
            >
              Proceed to Sign In
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto my-8 p-2 font-sans">
      <div className="bg-white border border-gray-300 shadow-xs rounded-none overflow-hidden">
        {/* Government Portal Header Bar */}
        <div className="bg-[#2196f3] text-white px-5 py-3 flex items-center justify-between">
          <span
            className="text-base md:text-lg tracking-wide flex items-center gap-2"
            style={{
              fontFamily: "'Mulish', sans-serif",
              fontWeight: 700,
            }}
          >
            Student Account Registration
          </span>
          <span 
            className="text-[10px] uppercase font-bold bg-white/20 px-2 py-0.5 rounded-none tracking-wider"
            style={{ fontFamily: "'Mulish', sans-serif" }}
          >
            SBTET Telangana
          </span>
        </div>

        {/* Form Container */}
        <form onSubmit={handleSubmit} className="bg-[#f0f4f8] p-6 space-y-5">
          {refError && (
            <div className="bg-red-50 border border-red-300 text-red-800 text-xs p-3 rounded-none flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{refError}</span>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-300 text-red-800 text-xs p-3 rounded-none flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* College and Branch Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5"
                style={{
                  fontFamily: "'Mulish', sans-serif",
                  fontWeight: 700,
                }}
              >
                COLLEGE
              </label>
              <select
                className="w-full bg-white border border-gray-300 p-2.5 text-xs text-gray-800 rounded-none focus:outline-none focus:border-[#2196f3]"
                style={{ fontFamily: "'Mulish', sans-serif" }}
                required
                value={form.collegeCode}
                onChange={(e) => {
                  const nextCollege = e.target.value;
                  update("collegeCode", nextCollege);
                  update("branchCode", "");
                  if (fetchTimeoutRef.current) clearTimeout(fetchTimeoutRef.current);
                  setFetchingPinData(false);
                  if (form.pin) {
                    const errMsg = getPinCollegeValidationError(form.pin, nextCollege, "");
                    setFetchPinError(errMsg);
                    if (errMsg) setPinVerifiedRecord(null);
                  }
                }}
              >
                <option value="">Select Polytechnic College</option>
                {colleges.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name} ({c.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5"
                style={{
                  fontFamily: "'Mulish', sans-serif",
                  fontWeight: 700,
                }}
              >
                BRANCH
              </label>
              <select
                className="w-full bg-white border border-gray-300 p-2.5 text-xs text-gray-800 rounded-none focus:outline-none focus:border-[#2196f3] disabled:bg-gray-100 disabled:text-gray-400"
                style={{ fontFamily: "'Mulish', sans-serif" }}
                required
                disabled={!selectedCollege}
                value={form.branchCode}
                onChange={(e) => {
                  const nextBranch = e.target.value;
                  update("branchCode", nextBranch);
                  if (fetchTimeoutRef.current) clearTimeout(fetchTimeoutRef.current);
                  setFetchingPinData(false);
                  if (form.pin) {
                    const errMsg = getPinCollegeValidationError(form.pin, form.collegeCode, nextBranch);
                    setFetchPinError(errMsg);
                    if (errMsg) setPinVerifiedRecord(null);
                  }
                }}
              >
                <option value="">
                  {selectedCollege
                    ? "Select Offered Branch"
                    : "Select a college first"}
                </option>
                {offeredBranches.map((b) => (
                  <option key={b.code} value={b.code}>
                    {b.name} ({b.code})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* PIN & Name (With Instant SBTET Auto-Fetch) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  className="block text-xs font-bold text-gray-700 uppercase tracking-wide"
                  style={{
                    fontFamily: "'Mulish', sans-serif",
                    fontWeight: 700,
                  }}
                >
                  STUDENT PIN <span className="text-red-600 font-bold" aria-hidden="true">*</span>
                </label>
                {fetchingPinData && (
                  <span
                    className="text-[11px] text-[#2196f3] font-semibold flex items-center gap-1"
                    style={{ fontFamily: "'Mulish', sans-serif" }}
                  >
                    <RefreshCw className="w-3 h-3 animate-spin" />
                    <span>Fetching details…</span>
                  </span>
                )}
              </div>
              <input
                className="w-full bg-white border border-gray-300 p-2.5 text-xs font-mono uppercase text-gray-800 placeholder-gray-400 rounded-none focus:outline-none focus:border-[#2196f3]"
                style={{ fontFamily: "'Mulish', sans-serif" }}
                placeholder="E.G. 24047-CS-023"
                required
                value={form.pin}
                onChange={(e) => handlePinChange(e.target.value)}
              />
              <p className="text-[11px] text-gray-500 mt-1" style={{ fontFamily: "'Mulish', sans-serif" }}>
                Must match your 3-digit college code and 2-letter branch code.
              </p>
              {fetchPinError && (
                <p className="text-[11px] font-semibold text-red-600 mt-1" style={{ fontFamily: "'Mulish', sans-serif" }}>
                  {fetchPinError}
                </p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  className="block text-xs font-bold text-gray-700 uppercase tracking-wide"
                  style={{
                    fontFamily: "'Mulish', sans-serif",
                    fontWeight: 700,
                  }}
                >
                  STUDENT NAME
                </label>
                {pinVerifiedRecord?.name && (
                  <span
                    className="text-[11px] text-[#2196f3] font-semibold"
                    style={{ fontFamily: "'Mulish', sans-serif" }}
                  >
                    (As per SBTET Records)
                  </span>
                )}
              </div>
              <input
                className="w-full bg-white border border-gray-300 p-2.5 text-xs text-gray-800 placeholder-gray-400 rounded-none focus:outline-none focus:border-[#2196f3]"
                style={{ fontFamily: "'Mulish', sans-serif" }}
                required
                placeholder="Full Name"
                value={form.fullName}
                onChange={(e) => update("fullName", e.target.value)}
              />
            </div>
          </div>

          {/* Contact Details (Given by Student) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5"
                style={{
                  fontFamily: "'Mulish', sans-serif",
                  fontWeight: 700,
                }}
              >
                EMAIL ADDRESS
              </label>
              <input
                type="email"
                className="w-full bg-white border border-gray-300 p-2.5 text-xs text-gray-800 placeholder-gray-400 rounded-none focus:outline-none focus:border-[#2196f3]"
                style={{ fontFamily: "'Mulish', sans-serif" }}
                required
                placeholder="student@example.com"
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
              />
            </div>

            <div>
              <label
                className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5"
                style={{
                  fontFamily: "'Mulish', sans-serif",
                  fontWeight: 700,
                }}
              >
                MOBILE NUMBER
              </label>
              <input
                type="tel"
                className="w-full bg-white border border-gray-300 p-2.5 text-xs text-gray-800 placeholder-gray-400 rounded-none focus:outline-none focus:border-[#2196f3]"
                style={{ fontFamily: "'Mulish', sans-serif" }}
                required
                placeholder="9876543210"
                value={form.phoneNumber}
                onChange={(e) => update("phoneNumber", e.target.value)}
              />
            </div>
          </div>

          {/* Account Password (Given by Student) */}
          <div>
            <label
              className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5"
              style={{
                fontFamily: "'Mulish', sans-serif",
                fontWeight: 700,
              }}
            >
              ACCOUNT PASSWORD
            </label>
            <input
              type="password"
              className="w-full bg-white border border-gray-300 p-2.5 text-xs text-gray-800 placeholder-gray-400 rounded-none focus:outline-none focus:border-[#2196f3]"
              style={{ fontFamily: "'Mulish', sans-serif" }}
              required
              minLength={6}
              placeholder="Minimum 6 characters"
              value={form.rawPassword}
              onChange={(e) => update("rawPassword", e.target.value)}
            />
          </div>

          {/* Academic Info: Scheme, Semester, Admission Year (Auto-populated from SBTET) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5"
                style={{
                  fontFamily: "'Mulish', sans-serif",
                  fontWeight: 700,
                }}
              >
                CURRICULUM SCHEME
              </label>
              <select
                className="w-full bg-white border border-gray-300 p-2.5 text-xs text-gray-800 rounded-none focus:outline-none focus:border-[#2196f3]"
                style={{ fontFamily: "'Mulish', sans-serif" }}
                required
                value={form.schemeCode}
                onChange={(e) => update("schemeCode", e.target.value)}
              >
                <option value="">Select Scheme</option>
                {schemes.map((s) => (
                  <option key={s.schemeCode || s.id} value={s.schemeCode}>
                    {s.schemeCode}
                  </option>
                ))}
                {form.schemeCode && !schemes.some((s) => s.schemeCode === form.schemeCode) && (
                  <option value={form.schemeCode}>{form.schemeCode}</option>
                )}
              </select>
            </div>

            <div>
              <label
                className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5"
                style={{
                  fontFamily: "'Mulish', sans-serif",
                  fontWeight: 700,
                }}
              >
                CURRENT SEMESTER
              </label>
              <select
                className="w-full bg-white border border-gray-300 p-2.5 text-xs text-gray-800 rounded-none focus:outline-none focus:border-[#2196f3]"
                style={{ fontFamily: "'Mulish', sans-serif" }}
                required
                value={form.currentSemester}
                onChange={(e) => update("currentSemester", e.target.value)}
              >
                <option value="">Select Sem</option>
                {semesters.map((s) => (
                  <option key={s.semId || s.id} value={s.semId}>
                    {s.semId}
                  </option>
                ))}
                {form.currentSemester &&
                  !semesters.some((s) => s.semId === form.currentSemester) && (
                    <option value={form.currentSemester}>{form.currentSemester}</option>
                  )}
              </select>
            </div>

            <div>
              <label
                className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5"
                style={{
                  fontFamily: "'Mulish', sans-serif",
                  fontWeight: 700,
                }}
              >
                ADMISSION YEAR
              </label>
              <input
                type="number"
                className="w-full bg-white border border-gray-300 p-2.5 text-xs text-gray-800 rounded-none focus:outline-none focus:border-[#2196f3]"
                style={{ fontFamily: "'Mulish', sans-serif" }}
                required
                min={2018}
                max={2030}
                value={form.admissionYear}
                onChange={(e) => update("admissionYear", e.target.value)}
              />
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting || colleges.length === 0}
              className="w-full bg-[#2895f1] hover:bg-[#1d82d9] text-white text-xs md:text-sm font-bold py-3 transition-colors rounded-none disabled:bg-gray-400 cursor-pointer shadow-xs uppercase tracking-wide"
              style={{
                fontFamily: "'Mulish', sans-serif",
                fontWeight: 700,
              }}
            >
              {submitting
                ? "Submitting Registration…"
                : "Submit Registration for HOD Approval"}
            </button>
          </div>

          {/* Footer Link */}
          <p className="text-xs text-gray-600 text-center pt-2" style={{ fontFamily: "'Mulish', sans-serif" }}>
            Already have an approved student account?{" "}
            <Link to="/login" className="text-[#2196f3] font-bold hover:underline">
              Sign In here
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
