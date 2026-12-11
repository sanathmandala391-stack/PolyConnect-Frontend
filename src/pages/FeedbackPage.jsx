import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { apiErrorMessage } from "../api/client";

export default function FeedbackPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    mobileNumber: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null); // { ok: boolean, text: string }

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    document.title = "Feedback | State Board of Technical Education and Training Telangana";
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.mobileNumber.trim() || !form.message.trim()) {
      return;
    }
    setSubmitting(true);
    setStatusMessage(null);
    try {
      const res = await api.post("/feedback", {
        name: form.name.trim(),
        email: form.email.trim(),
        mobileNumber: form.mobileNumber.trim(),
        message: form.message.trim(),
      });
      setStatusMessage({
        ok: true,
        text: res.data?.message || "Thank you. Your feedback has been saved.",
      });
      setForm({ name: "", email: "", mobileNumber: "", message: "" });
    } catch (err) {
      setStatusMessage({
        ok: false,
        text: apiErrorMessage(err, "Unable to save feedback right now. Please try again."),
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full bg-white min-h-[72vh] pb-16" style={{ fontFamily: "'Mulish', Arial, sans-serif" }}>
      {/* Full-Width Grey Breadcrumb Bar */}
      <div className="w-full bg-[#d8dadc] border-b border-[#cbd5e1] h-[34px] sm:h-[36px] flex items-center">
        <div className="max-w-[1350px] w-full mx-auto px-4 sm:px-6 md:px-10 lg:px-14 flex items-center gap-2 text-[13px] font-semibold text-[#003366]">
          <Link to="/" className="text-[#003366] hover:underline">
            Home
          </Link>
          <span className="text-gray-500 font-normal">/</span>
          <span className="text-[#003366] font-bold">Feedback</span>
        </div>
      </div>

      {/* Centered Beige Feedback Container */}
      <div className="w-full px-4 sm:px-6 pt-8">
        <div className="max-w-[920px] mx-auto bg-[#eeebe2] px-6 sm:px-10 pt-6 pb-7">
          <h1 className="text-[18px] text-[#333333] font-normal text-center mb-6">
            Give me your feedback
          </h1>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-5 items-start">
              <div>
                <input
                  type="text"
                  required
                  maxLength={150}
                  placeholder="Name"
                  aria-label="Name"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full h-[32px] bg-white border border-[#d6d6d6] rounded-[3px] px-2.5 text-[13px] text-[#333333] placeholder-[#767676] focus:outline-none focus:border-[#999999]"
                />
              </div>

              <div>
                <input
                  type="email"
                  required
                  maxLength={180}
                  placeholder="E-mail"
                  aria-label="E-mail"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  className="w-full h-[32px] bg-white border border-[#d6d6d6] rounded-[3px] px-2.5 text-[13px] text-[#333333] placeholder-[#767676] focus:outline-none focus:border-[#999999]"
                />
              </div>

              <div>
                <input
                  type="tel"
                  required
                  maxLength={30}
                  placeholder="Mobile Number"
                  aria-label="Mobile Number"
                  value={form.mobileNumber}
                  onChange={(e) => setForm((f) => ({ ...f, mobileNumber: e.target.value }))}
                  className="w-full h-[32px] bg-white border border-[#d6d6d6] rounded-[3px] px-2.5 text-[13px] text-[#333333] placeholder-[#767676] focus:outline-none focus:border-[#999999]"
                />
              </div>

              <div className="flex flex-col items-end">
                <textarea
                  required
                  rows={4}
                  placeholder="Message"
                  aria-label="Message"
                  value={form.message}
                  onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                  className="w-full h-[82px] bg-white border border-[#9e9e9e] rounded-[1px] px-2 py-1 text-[13px] text-[#333333] placeholder-[#555555] focus:outline-none focus:border-[#555555]"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-2.5 w-[104px] h-[34px] bg-[#5a5a5a] hover:bg-[#444444] text-white text-[13px] font-normal rounded-none cursor-pointer disabled:opacity-60 active:!transform-none"
                >
                  {submitting ? "Saving..." : "Submit"}
                </button>
              </div>
            </div>

            {statusMessage && (
              <p
                className={`mt-3 text-center text-[13px] font-semibold ${
                  statusMessage.ok ? "text-[#1b5e20]" : "text-[#b71c1c]"
                }`}
              >
                {statusMessage.text}
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
