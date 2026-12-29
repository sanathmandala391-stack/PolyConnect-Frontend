import { lazy, Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import GovHeader from "./GovHeader";
import GovFooter from "./GovFooter";

const StudentAIAssistant = lazy(() => import("./StudentAIAssistant"));

export default function Layout() {
  const { user } = useAuth();
  const location = useLocation();
  const path = location.pathname.toLowerCase();
  const isFullWidthPage =
    path.startsWith("/contact-us") ||
    path.startsWith("/contactus") ||
    path.startsWith("/feedback") ||
    path.startsWith("/sitemap") ||
    path.startsWith("/site-map") ||
    path.startsWith("/tenders") ||
    path.startsWith("/tender") ||
    path.startsWith("/rti") ||
    path.startsWith("/full-details-of-right-to-information-act") ||
    path.startsWith("/about-right-to-information") ||
    path.startsWith("/obligations-of-public-authority") ||
    path.startsWith("/how-to-request-for-information") ||
    path.startsWith("/what-is-the-role-of-central-state-government") ||
    path.startsWith("/about-us") ||
    path.startsWith("/privacy-policy") ||
    path.startsWith("/disclaimer") ||
    path.startsWith("/hierarchy") ||
    path.startsWith("/ecet") ||
    path.startsWith("/student/dashboard") ||
    path.startsWith("/student/support") ||
    path.startsWith("/student/certificates") ||
    path.startsWith("/hod/dashboard") ||
    path.startsWith("/hod/certificates") ||
    path.startsWith("/coming-soon") ||
    path.startsWith("/ccic") ||
    path.startsWith("/skilling") ||
    path.startsWith("/staff") ||
    path.startsWith("/polycet") ||
    path.startsWith("/institutions") ||
    path.startsWith("/events") ||
    path.startsWith("/faqs") ||
    path.startsWith("/sample-page");

  const isStudent = Boolean(user && user.role === "STUDENT");

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] w-full max-w-full overflow-x-clip relative">
      <GovHeader />
      <main className={isFullWidthPage ? "flex-1 w-full" : "flex-1 max-w-7xl w-full mx-auto px-3 sm:px-4 md:px-6 pt-2 pb-6"}>
        <Outlet />
      </main>
      <GovFooter />
      {/* Universal AI Student Assistant (STUDENT role only, lazy-loaded so public pages stay small) */}
      {isStudent && (
        <Suspense fallback={null}>
          <StudentAIAssistant />
        </Suspense>
      )}
    </div>
  );
}