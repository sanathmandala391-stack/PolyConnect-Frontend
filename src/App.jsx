import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { PresenceProvider } from "./context/PresenceContext";
import { TextSizeProvider } from "./context/TextSizeContext";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import WebsiteLoader from "./components/WebsiteLoader";
import ErrorBoundary from "./components/ErrorBoundary";

function lazyWithRetry(importer) {
  return lazy(() =>
    importer().catch((err) => {
      const msg = String(err?.message || err || "");
      const isChunkError =
        msg.includes("Failed to fetch dynamically imported module") ||
        msg.includes("Importing a module script failed") ||
        msg.includes("MIME type") ||
        msg.includes("Loading chunk");
      if (isChunkError && typeof window !== "undefined") {
        const lastReload = Number(sessionStorage.getItem("pc_chunk_reload_at") || 0);
        if (Date.now() - lastReload > 10_000) {
          sessionStorage.setItem("pc_chunk_reload_at", String(Date.now()));
          window.location.reload();
          return new Promise(() => {});
        }
      }
      throw err;
    })
  );
}

// Public Pages (Lazy Loaded)
const HomePage = lazyWithRetry(() => import("./pages/HomePage"));
const LoginPage = lazyWithRetry(() => import("./pages/LoginPage"));
const ForgotPasswordPage = lazyWithRetry(() => import("./pages/ForgotPasswordPage"));
const RegisterStudentPage = lazyWithRetry(() => import("./pages/RegisterStudentPage"));
const RegisterHodPage = lazyWithRetry(() => import("./pages/RegisterHodPage"));
const CircularsPage = lazyWithRetry(() => import("./pages/CircularsPage"));
const HallTicketPage = lazyWithRetry(() => import("./pages/HallTicketPage"));
const ConsolidatedResults = lazyWithRetry(() => import("./pages/ConsolidatedResults"));
const FeeReceipt = lazyWithRetry(() => import("./components/FeeReceipt"));
const CoursesPage = lazyWithRetry(() => import("./pages/CoursesPage"));
const BranchCollegesPage = lazyWithRetry(() => import("./pages/BranchCollegesPage"));
const ContactUsPage = lazyWithRetry(() => import("./pages/ContactUsPage"));
const SitemapPage = lazyWithRetry(() => import("./pages/SitemapPage"));
const RtiDetailsPage = lazyWithRetry(() => import("./pages/RtiDetailsPage"));
const RtiAboutPage = lazyWithRetry(() => import("./pages/RtiAboutPage"));
const RtiObligationsPage = lazyWithRetry(() => import("./pages/RtiObligationsPage"));
const RtiHowToRequestPage = lazyWithRetry(() => import("./pages/RtiHowToRequestPage"));
const RtiGovRolePage = lazyWithRetry(() => import("./pages/RtiGovRolePage"));
const AboutUsPage = lazyWithRetry(() => import("./pages/AboutUsPage"));
const PrivacyPolicyPage = lazyWithRetry(() => import("./pages/PrivacyPolicyPage"));
const DisclaimerPage = lazyWithRetry(() => import("./pages/DisclaimerPage"));
const HierarchyPage = lazyWithRetry(() => import("./pages/HierarchyPage"));
const TendersPage = lazyWithRetry(() => import("./pages/TendersPage"));
const EcetPapersPage = lazyWithRetry(() => import("./pages/ecet/EcetPapersPage"));
const FeedbackPage = lazyWithRetry(() => import("./pages/FeedbackPage"));
const PolyConnectFeaturesPage = lazyWithRetry(() => import("./pages/PolyConnectFeaturesPage"));
const FeatureComingSoonPage = lazyWithRetry(() => import("./pages/FeatureComingSoonPage"));
// Student Pages (Lazy Loaded)
const StudentDashboardPage = lazyWithRetry(() => import("./pages/student/StudentDashboardPage"));
const AttendancePage = lazyWithRetry(() => import("./pages/student/AttendancePage"));
const ResultsPage = lazyWithRetry(() => import("./pages/student/ResultsPage"));
const CommunityPage = lazyWithRetry(() => import("./pages/student/CommunityPage"));
const DoubtsPage = lazyWithRetry(() => import("./pages/student/DoubtsPage"));
const SeniorsPage = lazyWithRetry(() => import("./pages/student/SeniorsPage"));
const ChatPage = lazyWithRetry(() => import("./pages/student/ChatPage"));
const CertificatesPage = lazyWithRetry(() => import("./pages/student/CertificatesPage"));
const SupportTicketsPage = lazyWithRetry(() => import("./pages/student/SupportTicketsPage"));

// HOD Pages (Lazy Loaded)
const HodDashboardPage = lazyWithRetry(() => import("./pages/hod/HodDashboardPage"));
const HodApprovalsPage = lazyWithRetry(() => import("./pages/hod/HodApprovalsPage"));
const HodStudentsPage = lazyWithRetry(() => import("./pages/hod/HodStudentsPage"));
const HodAttendancePage = lazyWithRetry(() => import("./pages/hod/HodAttendancePage"));
const HodCertificatesPage = lazyWithRetry(() => import("./pages/hod/HodCertificatesPage"));

// Admin Pages (Lazy Loaded)
const AdminDashboardPage = lazyWithRetry(() => import("./pages/admin/AdminDashboardPage"));
const AdminCollegesPage = lazyWithRetry(() => import("./pages/admin/AdminCollegesPage"));
const AdminHodApprovalsPage = lazyWithRetry(() => import("./pages/admin/AdminHodApprovalsPage"));

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api"
).replace(/\/+$/, "");

function AppRoutes() {
  useEffect(() => {
    const pingBackend = () => {
      try {
        if (document.hidden) return;
        if (typeof navigator !== "undefined" && navigator.onLine === false) {
          return;
        }
        fetch(`${API_BASE_URL}/ping`, {
          method: "GET",
          cache: "no-store",
          keepalive: true,
        }).catch(() => {});
      } catch {
        // Ignore keep-alive network errors silently
      }
    };

    // Initial ping runs once in main.jsx; keep alive in background only while tab is visible
    const intervalId = window.setInterval(pingBackend, 4 * 60_000);
    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <PresenceProvider>
      <Suspense fallback={<WebsiteLoader />}>
        <Routes>
          <Route element={<Layout />}>
            {/* Public Routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register/student" element={<RegisterStudentPage />} />
            <Route path="/register/hod" element={<RegisterHodPage />} />
            <Route path="/circulars" element={<CircularsPage />} />
            <Route path="/halltickets" element={<HallTicketPage />} />
            <Route path="/Results/consolidatedResults" element={<ConsolidatedResults />} />
            <Route path="/Fee/exam" element={<FeeReceipt />} />
            <Route path="/courses" element={<CoursesPage />} />
            <Route path="/courses/:branchCode" element={<BranchCollegesPage />} />
            <Route path="/ecet-papers" element={<EcetPapersPage />} />
            <Route path="/ecet" element={<Navigate to="/ecet-papers" replace />} />
            <Route path="/student/ecet-papers" element={<Navigate to="/ecet-papers" replace />} />
            <Route path="/features" element={<PolyConnectFeaturesPage />} />
            <Route path="/new-features" element={<PolyConnectFeaturesPage />} />
            <Route path="/why-polyconnect" element={<PolyConnectFeaturesPage />} />
            <Route path="/contact-us" element={<ContactUsPage />} />
            <Route path="/Contact-Us" element={<Navigate to="/contact-us" replace />} />
            <Route path="/feedback" element={<FeedbackPage />} />
            <Route path="/Feedback" element={<FeedbackPage />} />
            <Route path="/sitemap" element={<SitemapPage />} />
            <Route path="/Sitemap" element={<SitemapPage />} />
            <Route path="/site-map" element={<SitemapPage />} />
            <Route path="/SiteMap" element={<SitemapPage />} />
            <Route path="/tenders" element={<TendersPage />} />
            <Route path="/Tenders" element={<TendersPage />} />
            <Route path="/tender" element={<TendersPage />} />
            <Route path="/Tender" element={<TendersPage />} />
            <Route path="/rti" element={<RtiDetailsPage />} />
            <Route path="/Rti" element={<RtiDetailsPage />} />
            <Route path="/rti/full-details" element={<RtiDetailsPage />} />
            <Route path="/full-details-of-right-to-information-act" element={<RtiDetailsPage />} />
            <Route path="/rti/about" element={<RtiAboutPage />} />
            <Route path="/rti/about-right-to-information" element={<RtiAboutPage />} />
            <Route path="/about-right-to-information" element={<RtiAboutPage />} />
            <Route path="/rti/obligations" element={<RtiObligationsPage />} />
            <Route path="/rti/obligations-of-public-authority" element={<RtiObligationsPage />} />
            <Route path="/obligations-of-public-authority" element={<RtiObligationsPage />} />
            <Route path="/rti/how-to-request" element={<RtiHowToRequestPage />} />
            <Route path="/rti/how-to-request-for-information" element={<RtiHowToRequestPage />} />
            <Route path="/how-to-request-for-information" element={<RtiHowToRequestPage />} />
            <Route path="/rti/role-of-government" element={<RtiGovRolePage />} />
            <Route path="/rti/role-of-central-state-government" element={<RtiGovRolePage />} />
            <Route path="/what-is-the-role-of-central-state-government" element={<RtiGovRolePage />} />
            <Route path="/about-us" element={<AboutUsPage />} />
            <Route path="/About-Us" element={<AboutUsPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/Privacy-Policy" element={<PrivacyPolicyPage />} />
            <Route path="/disclaimer" element={<DisclaimerPage />} />
            <Route path="/Disclaimer" element={<DisclaimerPage />} />
            <Route path="/hierarchy" element={<HierarchyPage />} />
            <Route path="/Hierarchy" element={<HierarchyPage />} />

            {/* Upcoming / In-Development Feature Routes */}
            <Route path="/coming-soon" element={<FeatureComingSoonPage />} />
            <Route path="/ccic/results" element={<FeatureComingSoonPage />} />
            <Route path="/ccic/revaluation" element={<FeatureComingSoonPage />} />
            <Route path="/ccic/exams-portal" element={<FeatureComingSoonPage />} />
            <Route path="/ccic/affiliation-portal" element={<FeatureComingSoonPage />} />
            <Route path="/ccic/portal" element={<FeatureComingSoonPage />} />
            <Route path="/ccic/affiliated-colleges" element={<FeatureComingSoonPage />} />
            <Route path="/skilling/student-enrolment" element={<FeatureComingSoonPage />} />
            <Route path="/staff/digital-evaluation" element={<FeatureComingSoonPage />} />
            <Route path="/polycet/apply" element={<FeatureComingSoonPage />} />
            <Route path="/institutions/typewriting-shorthand" element={<FeatureComingSoonPage />} />
            <Route path="/rti/apio-pio-ciet" element={<FeatureComingSoonPage />} />
            <Route path="/events" element={<FeatureComingSoonPage />} />
            <Route path="/faqs" element={<FeatureComingSoonPage />} />
            <Route path="/sample-page" element={<FeatureComingSoonPage />} />

            {/* Student Protected Routes */}
            <Route
              path="/student/dashboard"
              element={
                <ProtectedRoute role="STUDENT">
                  <StudentDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/attendance"
              element={
                <ProtectedRoute role="STUDENT">
                  <AttendancePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/results"
              element={
                <ProtectedRoute role="STUDENT">
                  <ResultsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/community"
              element={
                <ProtectedRoute role="STUDENT">
                  <CommunityPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/doubts"
              element={
                <ProtectedRoute role="STUDENT">
                  <DoubtsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/seniors"
              element={
                <ProtectedRoute role="STUDENT">
                  <SeniorsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/seniors/chat/:roomId"
              element={
                <ProtectedRoute role="STUDENT">
                  <ChatPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/certificates"
              element={
                <ProtectedRoute role="STUDENT">
                  <CertificatesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/support"
              element={
                <ProtectedRoute role="STUDENT">
                  <SupportTicketsPage />
                </ProtectedRoute>
              }
            />

            {/* HOD Protected Routes */}
            <Route
              path="/hod/dashboard"
              element={
                <ProtectedRoute role="HOD">
                  <HodDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/hod/approvals"
              element={
                <ProtectedRoute role="HOD">
                  <HodApprovalsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/hod/students"
              element={
                <ProtectedRoute role="HOD">
                  <HodStudentsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/hod/attendance"
              element={
                <ProtectedRoute role="HOD">
                  <HodAttendancePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/hod/certificates"
              element={
                <ProtectedRoute role="HOD">
                  <HodCertificatesPage />
                </ProtectedRoute>
              }
            />

            {/* Admin Protected Routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute role="ADMIN">
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/colleges"
              element={
                <ProtectedRoute role="ADMIN">
                  <AdminCollegesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/hod-approvals"
              element={
                <ProtectedRoute role="ADMIN">
                  <AdminHodApprovalsPage />
                </ProtectedRoute>
              }
            />

            {/* Fallback for any unbuilt route */}
            <Route path="*" element={<FeatureComingSoonPage />} />
          </Route>

          {/* Standalone Split-Screen Forgot Password Page */}
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        </Routes>
      </Suspense>
    </PresenceProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <TextSizeProvider>
          <AuthProvider>
            <AppRoutes />
          </AuthProvider>
        </TextSizeProvider>
      </ErrorBoundary>
    </BrowserRouter>
  );
}
