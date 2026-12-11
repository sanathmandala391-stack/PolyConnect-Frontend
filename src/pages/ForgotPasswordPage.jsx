import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Phone, Mail, CheckCircle2 } from "lucide-react";
import api, { apiErrorMessage } from "../api/client";
import sbLogo from "../images/sb.png";

export default function ForgotPasswordPage() {
  const navigate = useNavigate();

  const [step, setStep] = useState("request"); // 'request' | 'verify' | 'done'
  const [identifier, setIdentifier] = useState("");
  const [email, setEmail] = useState("");
  const [maskedEmail, setMaskedEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [verifyUnlocked, setVerifyUnlocked] = useState(false);

  useEffect(() => {
    document.title = "Forgot Password | BUSINESS SOFTWARE SUITE — SBTET Telangana";
  }, []);

  useEffect(() => {
    if (step !== "verify") {
      setVerifyUnlocked(false);
      return;
    }
    const timer = setTimeout(() => setVerifyUnlocked(true), 120);
    return () => clearTimeout(timer);
  }, [step]);

  async function handleSendOtp(e) {
    e.preventDefault();
    setError("");
    setNotice("");

    const trimmedId = identifier.trim();
    const trimmedEmail = email.trim();
    if (!trimmedId || !trimmedEmail) {
      setError("Please enter both User Pin Number and Registered Email.");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/auth/forgot-password", {
        identifier: trimmedId,
        email: trimmedEmail,
      });
      setMaskedEmail(res.data?.maskedEmail || trimmedEmail);
      setNotice(res.data?.message || `OTP sent to ${trimmedEmail}`);
      setOtp("");
      setNewPassword("");
      setConfirmPassword("");
      setStep("verify");
    } catch (err) {
      setError(apiErrorMessage(err, "Unable to send OTP email. Please verify your details."));
    } finally {
      setLoading(false);
    }
  }

  async function handleResendOtp() {
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const res = await api.post("/auth/forgot-password", {
        identifier: identifier.trim(),
        email: email.trim(),
      });
      setMaskedEmail(res.data?.maskedEmail || email.trim());
      setNotice("New OTP sent to your registered email.");
    } catch (err) {
      setError(apiErrorMessage(err, "Failed to resend OTP."));
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPassword(e) {
    e.preventDefault();
    setError("");

    if (!otp.trim()) {
      setError("OTP is Invalid");
      return;
    }
    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    setLoading(true);
    try {
      await api.post("/auth/reset-password", {
        identifier: identifier.trim(),
        email: email.trim(),
        otp: otp.trim(),
        newPassword,
      });
      setStep("done");
    } catch (err) {
      setError(apiErrorMessage(err, "OTP is Invalid"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="min-h-screen w-full bg-[#b36ed0] flex flex-col justify-between px-4 py-6 sm:px-8 sm:py-8"
      style={{ fontFamily: "'Poppins', 'Mulish', 'Segoe UI', sans-serif" }}
    >
      {/* Centered Split Card */}
      <div
        className="w-full max-w-[880px] md:min-h-[485px] m-auto rounded-[10px] overflow-hidden flex flex-col md:flex-row bg-white"
        style={{
          boxShadow: "0 0 32px 6px rgba(42, 16, 86, 0.48), 0 14px 36px rgba(0, 0, 0, 0.32)",
        }}
      >
        {/* Left Deep Indigo Branding Panel (~65%) */}
        <div className="md:w-[65%] bg-gradient-to-b from-[#3e218e] to-[#403ca9] text-white px-6 sm:px-10 py-8 sm:py-9 flex flex-col items-center justify-between text-center">
          {/* Circular SBTET Emblem */}
          <div className="pt-1">
            <img
              src={sbLogo}
              alt="SBTET Telangana Emblem"
              className="w-20 h-20 sm:w-[96px] sm:h-[96px] rounded-full object-contain bg-white p-1 shadow-md mx-auto"
            />
          </div>

          {/* Board Name */}
          <h1 className="text-[15px] sm:text-[18px] font-bold uppercase tracking-wide leading-snug text-white mt-4">
            STATE BOARD OF TECHNICAL
            <br />
            EDUCATION AND TRAINING TELANGANA
          </h1>

          {/* Business Software Suite Title */}
          <div className="text-[21px] sm:text-[27px] font-bold uppercase tracking-wider text-white my-6 sm:my-7">
            BUSINESS SOFTWARE SUITE
          </div>

          {/* Helpdesk Contact Footer */}
          <div className="w-full max-w-[390px] mx-auto space-y-1 text-[12px] sm:text-[13px] text-white/95 pb-1">
            <p>Any queries - Connect with us.</p>
            <p>In all working days : 10:30AM to 05:00PM</p>
            <div className="border-t border-white/40 my-3" />
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1.5 pt-0.5 text-[12px] sm:text-[13px]">
              <a
                href="tel:04023222192"
                className="inline-flex items-center gap-1.5 text-white hover:underline"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>040-23222192</span>
              </a>
              <a
                href="mailto:sbtet-helpdesk@telangana.gov.in"
                className="inline-flex items-center gap-1.5 text-white hover:underline"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>sbtet-helpdesk@telangana.gov.in</span>
              </a>
            </div>
          </div>
        </div>

        {/* Right White Verification / OTP Panel (~35%) */}
        <div className="md:w-[35%] bg-white px-6 sm:px-7 py-8 sm:py-9 flex flex-col items-center justify-start">
          {/* Outline Lock Icon */}
          <div className="mb-2 mt-1">
            <svg
              width="64"
              height="78"
              viewBox="0 0 100 120"
              fill="none"
              stroke="#000000"
              strokeWidth="4.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M27 48 V33 A23 23 0 0 1 73 33 V48" />
              <rect x="16" y="48" width="68" height="52" rx="12" />
              <ellipse cx="50" cy="73" rx="6.2" ry="9.5" strokeWidth="4.4" />
            </svg>
          </div>

          <h2 className="text-[#5b41de] font-normal text-[19px] sm:text-[20px] text-center leading-snug mb-5">
            Board / College
            <br />
            Login
          </h2>

          {step === "request" && (
            <form key="request-otp-form" onSubmit={handleSendOtp} autoComplete="off" className="w-full max-w-[224px] space-y-5 flex flex-col items-center">
              {error && (
                <div className="w-full bg-red-50 border border-red-200 text-red-700 text-xs px-2.5 py-1.5 rounded-[4px] text-center font-medium">
                  {error}
                </div>
              )}

              <div className="w-full max-w-[200px]">
                <input
                  key="reset-identifier-input"
                  id="forgot-pin-input"
                  name="resetIdentifier"
                  type="text"
                  autoComplete="off"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="User Pin Number"
                  className="w-full px-1.5 pb-1.5 pt-1 text-[13px] text-gray-800 border-b border-[#b8bcc0] rounded-b-[6px] focus:border-[#5b41de] focus:outline-none placeholder-[#6c757d]"
                  required
                />
              </div>

              <div className="w-full max-w-[200px]">
                <input
                  key="reset-email-input"
                  id="forgot-email-input"
                  name="resetEmail"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Registered Email"
                  className="w-full px-1.5 pb-1.5 pt-1 text-[13px] text-gray-800 border-b border-[#b8bcc0] rounded-b-[6px] focus:border-[#5b41de] focus:outline-none placeholder-[#6c757d]"
                  required
                />
              </div>

              <div className="flex items-center justify-center gap-2.5 pt-3 w-full">
                <button
                  type="submit"
                  disabled={loading}
                  style={{ boxShadow: "0 3px 10px rgba(0, 0, 0, 0.2)" }}
                  className="flex-1 bg-[#153bc7] hover:bg-[] text-white text-[12px] font-bold uppercase tracking-wider py-2 px-3 rounded-[4px] cursor-pointer disabled:opacity-60 active:!transform-none"
                >
                  {loading ? "SENDING…" : "SEND"}
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/login")}
                  style={{ boxShadow: "0 3px 10px rgba(0, 0, 0, 0.2)" }}
                  className="flex-1 bg-[#153bc7] hover:bg-[#102fa3] text-white text-[12px] font-bold uppercase tracking-wider py-2 px-3 rounded-[4px] border-2 border-[#f97316] cursor-pointer active:!transform-none"
                >
                  CANCEL
                </button>
              </div>
            </form>
          )}

          {step === "verify" && (
            <form key="verify-otp-form" onSubmit={handleResetPassword} autoComplete="off" className="w-full max-w-[224px] space-y-4 flex flex-col items-center">
              {notice && !error && (
                <div className="w-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11.5px] px-2.5 py-1.5 rounded-[4px] text-center">
                  {notice}
                </div>
              )}

              {error && (
                <div className="w-full bg-red-50 border border-red-300 text-red-700 text-[11.5px] px-2.5 py-1.5 rounded-[4px] text-center font-semibold">
                  {error}
                </div>
              )}

              <div className="w-full max-w-[200px]">
                <input
                  key="otp-code-input"
                  id="forgot-otp-code"
                  name="otpVerificationCode"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  data-lpignore="true"
                  readOnly={!verifyUnlocked}
                  onFocus={() => setVerifyUnlocked(true)}
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter 6-Digit OTP"
                  className="w-full px-1.5 pb-1.5 pt-1 text-[13px] text-gray-800 border-b border-[#b8bcc0] rounded-b-[6px] focus:border-[#5b41de] focus:outline-none placeholder-[#6c757d] tracking-widest bg-white"
                  required
                />
              </div>

              <div className="w-full max-w-[200px]">
                <input
                  key="new-password-input"
                  id="forgot-new-password"
                  name="newPortalPassword"
                  type="password"
                  autoComplete="new-password"
                  data-lpignore="true"
                  readOnly={!verifyUnlocked}
                  onFocus={() => setVerifyUnlocked(true)}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New Password"
                  className="w-full px-1.5 pb-1.5 pt-1 text-[13px] text-gray-800 border-b border-[#b8bcc0] rounded-b-[6px] focus:border-[#5b41de] focus:outline-none placeholder-[#6c757d] bg-white"
                  required
                />
              </div>

              <div className="w-full max-w-[200px]">
                <input
                  key="confirm-password-input"
                  id="forgot-confirm-password"
                  name="confirmPortalPassword"
                  type="password"
                  autoComplete="new-password"
                  data-lpignore="true"
                  readOnly={!verifyUnlocked}
                  onFocus={() => setVerifyUnlocked(true)}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm Password"
                  className="w-full px-1.5 pb-1.5 pt-1 text-[13px] text-gray-800 border-b border-[#b8bcc0] rounded-b-[6px] focus:border-[#5b41de] focus:outline-none placeholder-[#6c757d] bg-white"
                  required
                />
              </div>

              <div className="flex items-center justify-center gap-2.5 pt-2 w-full">
                <button
                  type="submit"
                  disabled={loading}
                  style={{ boxShadow: "0 3px 10px rgba(0, 0, 0, 0.2)" }}
                  className="flex-1 bg-[#153bc7] hover:bg-[#102fa3] text-white text-[12px] font-bold uppercase tracking-wider py-2 px-3 rounded-[4px] cursor-pointer disabled:opacity-60 active:!transform-none"
                >
                  {loading ? "SAVING…" : "UPDATE"}
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/login")}
                  style={{ boxShadow: "0 3px 10px rgba(0, 0, 0, 0.2)" }}
                  className="flex-1 bg-[#153bc7] hover:bg-[#102fa3] text-white text-[12px] font-bold uppercase tracking-wider py-2 px-3 rounded-[4px] border-2 border-[#f97316] cursor-pointer active:!transform-none"
                >
                  CANCEL
                </button>
              </div>

              <button
                type="button"
                onClick={handleResendOtp}
                disabled={loading}
                className="text-[11.5px] text-[#5b41de] hover:underline cursor-pointer pt-0.5 active:!transform-none"
              >
                Resend OTP to {maskedEmail || "Email"}
              </button>
            </form>
          )}

          {step === "done" && (
            <div className="w-full max-w-[210px] text-center space-y-3 py-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <p className="text-[13px] font-semibold text-gray-800">
                Password updated successfully!
              </p>
              <button
                type="button"
                onClick={() => navigate("/login")}
                style={{ boxShadow: "0 3px 10px rgba(0, 0, 0, 0.2)" }}
                className="w-full bg-[#153bc7] hover:bg-[#102fa3] text-white text-[12px] font-bold uppercase tracking-wider py-2 px-4 rounded-[4px] cursor-pointer active:!transform-none"
              >
                GO TO LOGIN
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Right Copyright Footer */}
      <div className="w-full text-right text-white text-xs sm:text-[13px] pt-4 pr-2">
        2026 &copy; State Board of Technical Education and Training, Telangana
      </div>
    </div>
  );
}
