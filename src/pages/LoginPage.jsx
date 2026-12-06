// import { useState, useEffect } from "react";
// import { useNavigate, Link } from "react-router-dom";
// import { useAuth, apiErrorMessage } from "../context/AuthContext";

// export default function LoginPage() {
//   const { login, user } = useAuth();
//   const navigate = useNavigate();
//   const [identifier, setIdentifier] = useState("");
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);

//   useEffect(() => {
//     if (user) {
//       const dest =
//         user.role === "STUDENT"
//           ? "/student/dashboard"
//           : user.role === "HOD"
//           ? "/hod/dashboard"
//           : "/admin/dashboard";
//       navigate(dest, { replace: true });
//     }
//   }, [user, navigate]);

//   async function handleSubmit(e) {
//     e.preventDefault();
//     setError("");
//     setLoading(true);
//     try {
//       const loggedInUser = await login(identifier.trim(), password);
//       const dest =
//         loggedInUser.role === "STUDENT"
//           ? "/student/dashboard"
//           : loggedInUser.role === "HOD"
//           ? "/hod/dashboard"
//           : "/admin/dashboard";
//       navigate(dest, { replace: true });
//     } catch (err) {
//       setError(
//         apiErrorMessage(
//           err,
//           "Sign in failed. Please verify your credentials, or ensure your account has been approved by your HOD / Admin."
//         )
//       );
//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <div className="max-w-md mx-auto my-8">
//       <div className="gov-card overflow-hidden border-2 border-gov-navy/20">
//         {/* Title bar */}
//         <div className="gov-title-bar">
//           <span className="flex items-center gap-2">
//             <svg className="w-5 h-5 text-gov-saffron" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
//             </svg>
//             PolyConnect Single Sign-In
//           </span>
//           <span className="text-[10px] uppercase font-bold bg-white/20 px-2 py-0.5 rounded">
//             Portal Access
//           </span>
//         </div>

//         <form onSubmit={handleSubmit} className="gov-form-box space-y-4">
//           {error && (
//             <div className="bg-red-50 border border-red-200 text-red-800 text-xs px-3.5 py-2.5 rounded-sm flex items-start gap-2">
//               <svg className="w-4 h-4 text-red-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
//               </svg>
//               <span>{error}</span>
//             </div>
//           )}

//           <div>
//             <label className="gov-label">Student PIN / Employee ID / Email</label>
//             <input
//               className="gov-input"
//               value={identifier}
//               onChange={(e) => setIdentifier(e.target.value)}
//               placeholder="e.g. 24047-CS-023 or email@example.com"
//               required
//               autoFocus
//             />
//             <p className="text-[11px] text-gov-slate mt-1">
//               Students enter their official PIN. HODs enter their registered Email or Employee ID.
//             </p>
//           </div>

//           <div>
//             <label className="gov-label">Password</label>
//             <input
//               type="password"
//               className="gov-input"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//               placeholder="••••••••"
//               required
//             />
//           </div>

//           <button className="gov-btn-primary w-full py-2.5" disabled={loading}>
//             {loading ? "Authenticating session…" : "Sign In to Portal"}
//           </button>

//           <div className="text-[11px] text-gov-slate text-center bg-white p-2.5 rounded border border-gov-border">
//             <strong>Note on Pending Accounts:</strong> Newly registered students and HODs must be approved by their respective department authority before signing in.
//           </div>

//           <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-3 border-t border-gov-border text-xs">
//             <Link to="/register/student" className="text-gov-blue font-bold hover:underline">
//               New Student? Register here &rarr;
//             </Link>
//             <Link to="/register/hod" className="text-gov-navy font-semibold hover:underline">
//               HOD Registration &rarr;
//             </Link>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// }

















import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth, apiErrorMessage } from "../context/AuthContext";

function LoginCaptchaCanvas({ code }) {
  return (
    <svg
      viewBox="0 0 112 32"
      className="w-[112px] h-[32px] block select-none overflow-visible"
      aria-label="Security Captcha"
    >
      {/* Subtle 0.8px offset shadow layer */}
      <text
        x="1"
        y="17"
        textAnchor="start"
        dominantBaseline="central"
        fontFamily="'Times New Roman', Times, serif"
        fontWeight="700"
        fontSize="27"
        fill="#9a9a9a"
        stroke="#9a9a9a"
        strokeWidth="0.9"
        strokeLinejoin="miter"
      >
        {code}
      </text>
      {/* White-filled hollow serif characters with crisp dark outline */}
      <text
        x="0"
        y="16"
        textAnchor="start"
        dominantBaseline="central"
        fontFamily="'Times New Roman', Times, serif"
        fontWeight="700"
        fontSize="27"
        fill="#ffffff"
        stroke="#222222"
        strokeWidth="1.05"
        strokeLinejoin="miter"
        paintOrder="fill"
      >
        {code}
      </text>
    </svg>
  );
}

export default function LoginPage() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");
  const [captchaCode, setCaptchaCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const generateCaptcha = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789@#$%^&*!";
    let code = "";
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptchaCode(code);
  };

  useEffect(() => {
    generateCaptcha();
  }, []);

  useEffect(() => {
    if (user) {
      const dest =
        user.role === "STUDENT"
          ? "/student/dashboard"
          : user.role === "HOD"
            ? "/hod/dashboard"
            : "/admin/dashboard";
      navigate(dest, { replace: true });
    }
  }, [user, navigate]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (captchaInput.trim() !== captchaCode) {
      setError("Invalid Captcha code. Please try again.");
      generateCaptcha();
      setCaptchaInput("");
      return;
    }

    setLoading(true);
    try {
      const loggedInUser = await login(identifier.trim(), password);
      const dest =
        loggedInUser.role === "STUDENT"
          ? "/student/dashboard"
          : loggedInUser.role === "HOD"
            ? "/hod/dashboard"
            : "/admin/dashboard";
      navigate(dest, { replace: true });
    } catch (err) {
      setError(
        apiErrorMessage(
          err,
          "Sign in failed. Please verify your credentials, or ensure your account has been approved by your HOD / Admin."
        )
      );
      generateCaptcha();
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {/* Font import — Poppins */}
      <link
        href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />

      {/* Page wrapper — card is horizontally centered, sits near the top */}
      <div
        className="w-full min-h-screen bg-gray-10 flex justify-center pt-10 pb-10 px-4"
        style={{ fontFamily: "'Poppins', sans-serif" }}
      >
        {/* Glow wrapper — exact box size */}
        {/* <div
          style={{
            width: "480px",
            // maxWidth: "100%",
            height:"620px",
            borderRadius: "26px",
            // boxShadow: "0 0 45px 12px rgba(108, 92, 231, 0.45)",
            boxShadow: `
  0 0 6px rgba(108, 92, 231, 0.75),
  0 0 14px rgba(108, 92, 231, 0.85),
  0 0 25px rgba(108, 92, 231, 0.98),
  0 0 40px rgba(108, 92, 231, 0.18
  )
`,
          }}
        > */}
        <div
          className="w-full max-w-[480px]"
          style={{
            borderRadius: "26px",
            boxShadow: `
0 0 6px rgba(108, 92, 231, 0.75),
0 0 14px rgba(108, 92, 231, 0.85),
0 0 25px rgba(108, 92, 231, 0.98),
0 0 40px rgba(108, 92, 231, 0.18)
`,
          }}
        >
          {/* White Card */}
          <div
            className="w-full bg-white flex flex-col items-center px-6 sm:px-10 pt-8 sm:pt-10 pb-6 sm:pb-8"
            style={{ borderRadius: "26px" }}
          >
            {/* Lock Icon */}
            <div className="mb-14">
              <svg
                width="72"
                height="88"
                viewBox="0 0 100 120"
                fill="none"
                stroke="#000000"
                strokeWidth="4.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {/* Shackle */}
                <path d="M27 48 V33 A23 23 0 0 1 73 33 V48" />
                {/* Body */}
                <rect x="16" y="48" width="68" height="52" rx="12" />
                {/* Inner keyhole */}
                <ellipse cx="50" cy="73" rx="6.2" ry="9.5" strokeWidth="4.4" />
              </svg>
            </div>

            {/* Titles */}
            <h2
              className="text-gray-900 font-normal uppercase mb-3 text-center"
              style={{
                fontFamily: "'Poppins', sans-serif",
                fontSize: "20px",
                letterSpacing: "0.4px",
              }}
            >
              SOFTWARE SUITE
            </h2>
            <h1
              className="text-[#5b41de] font-normal text-[22px] text-center leading-[1.3] mb-4"
              style={{ fontFamily: "'Poppins', sans-serif" }}
            >
              Board / College<br />Login
            </h1>

            {/* Form */}
            <form onSubmit={handleSubmit} className="w-full space-y-6 flex flex-col items-center">
              {error && (
                <div className="w-full max-w-[184px] bg-red-50 border border-red-200 text-red-600 text-xs p-2.5 rounded text-center">
                  {error}
                </div>
              )}

              {/* Username Input */}
              <div className="w-full max-w-[160px]">
                <input
                  type="text"
                  className="w-full px-2 pb-1.5 pt-1 text-[13.5px] text-gray-800 border-b border-[#b8bcc0] rounded-b-[6px] focus:border-[#5b41de] focus:outline-none placeholder-[#6c757d]"
                  placeholder="Username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required
                />
              </div>

              {/* Password Input */}
              <div className="w-full max-w-[160px]">
                <input
                  type="password"
                  className="w-full px-2 pb-1.5 pt-1 text-[13.5px] text-gray-800 border-b border-[#b8bcc0] rounded-b-[6px] focus:border-[#5b41de] focus:outline-none placeholder-[#6c757d]"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              {/* Captcha Display */}
              <div className="w-full max-w-[184px] flex items-center justify-between pl-6 pr-2 pt-1">
                <div
                  className="cursor-pointer select-none"
                  onClick={generateCaptcha}
                  title="Click to refresh Captcha"
                >
                  <LoginCaptchaCanvas code={captchaCode} />
                </div>
                <button
                  type="button"
                  onClick={generateCaptcha}
                  className="text-[#1f2937] hover:text-black transition-colors cursor-pointer p-0.5 active:!transform-none shrink-0"
                  title="Refresh Captcha"
                  aria-label="Refresh Captcha"
                >
                  <svg className="w-[14px] h-[14px]" viewBox="0 0 512 512" fill="currentColor" aria-hidden="true">
                    <path d="M142.9 142.9c-17.5 17.5-30.1 38-37.8 59.8c-5.9 16.7-24.2 25.4-40.8 19.5s-25.4-24.2-19.5-40.8C55.6 150.7 73.2 122 97.6 97.6c87.2-87.2 228.3-87.5 315.8-1L455 55c6.9-6.9 17.2-8.9 26.2-5.2s14.8 12.5 14.8 22.2l0 128c0 13.3-10.7 24-24 24l-8.4 0c0 0 0 0 0 0L344 224c-9.7 0-18.5-5.8-22.2-14.8s-1.7-19.3 5.2-26.2l41.1-41.1c-62.6-61.5-163.1-61.2-225.3 1zM16 312c0-13.3 10.7-24 24-24l7.6 0 .7 0L168 288c9.7 0 18.5 5.8 22.2 14.8s1.7 19.3-5.2 26.2l-41.1 41.1c62.6 61.5 163.1 61.2 225.3-1c17.5-17.5 30.1-38 37.8-59.8c5.9-16.7 24.2-25.4 40.8-19.5s25.4 24.2 19.5 40.8c-10.8 30.6-28.4 59.3-52.9 83.8c-87.2 87.2-228.3 87.5-315.8 1L57 457c-6.9 6.9-17.2 8.9-26.2 5.2S16 449.7 16 440l0-119.6 0-.7 0-7.6z" />
                  </svg>
                </button>
              </div>

              {/* Captcha Input */}
              <div className="w-full max-w-[184px]">
                <input
                  type="text"
                  className="w-full h-[44px] px-4 text-left text-[13.5px] text-gray-800 border border-[#ced4da] rounded-[4px] focus:border-[#5b41de] focus:outline-none placeholder-[#6c757d]"
                  placeholder="Enter Captcha"
                  value={captchaInput}
                  onChange={(e) => setCaptchaInput(e.target.value)}
                  required
                />
              </div>

              {/* Submit Button */}
              <div className="w-full max-w-[150px] pt-0.5">
                <button
                  type="submit"
                  disabled={loading}
                  style={{ boxShadow: "0 4px 10px rgba(0, 0, 0, 0.16)" }}
                  className="w-full py-[6px] bg-[#153bc7] border border-[#007bff] hover:bg-[#102fa3] text-white font-bold text-[13.5px] tracking-wide rounded-full transition-colors disabled:opacity-50 active:!transform-none"
                >
                  {loading ? "LOGGING IN..." : "LOGIN"}
                </button>
              </div>

              {/* Bottom Links */}
              <div className="text-center text-sm space-y-2 pt-0.5">
                <div>
                  <Link to="/forgot-password" className="text-[#607f8f] hover:underline text-[13.5px]">
                    Forgot Password?
                  </Link>
                </div>
                <div className="flex items-center justify-center gap-3 text-gray-500 text-xs pt-1">
                  <Link to="/register/student" className="hover:text-[#5b41de] hover:underline">
                    New Student?
                  </Link>
                  <span>|</span>
                  <Link to="/register/hod" className="hover:text-[#5b41de] hover:underline">
                    HOD Registration
                  </Link>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}