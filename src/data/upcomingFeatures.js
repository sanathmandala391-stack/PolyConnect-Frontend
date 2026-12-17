export const UPCOMING_FEATURES = [
  { path: "/staff/digital-evaluation", title: "Digital Evaluation", category: "Others Services" },
  { path: "/polycet/apply", title: "Apply for Polycet", category: "POLYCET" },
  { path: "/ccic/results", title: "CCIC Results", category: "CCIC" },
  { path: "/ccic/revaluation", title: "Photo Copy & Revaluation", category: "CCIC" },
  { path: "/skilling/student-enrolment", title: "Student Enrolment", category: "Student Services" },
  { path: "/ccic/exams-portal", title: "CCIC Exams Portal", category: "College Services" },
  { path: "/ccic/affiliation-portal", title: "CCIC Affiliation Portal", category: "College Services" },
  { path: "/institutions/typewriting-shorthand", title: "Typewriting & Shorthand Institutions", category: "Affiliated Colleges" },
  { path: "/ccic/portal", title: "CCIC Portal", category: "Affiliated Colleges" },
  { path: "/ccic/affiliated-colleges", title: "CCIC Affiliated Colleges", category: "Affiliated Colleges" },
  { path: "/rti/apio-pio-ciet", title: "APIO / PIO / AA of CIET", category: "RTI" },
  { path: "/events", title: "Events", category: "Portal" },
  { path: "/faqs", title: "FAQ's", category: "Portal" },
  { path: "/sample-page", title: "Sample Page", category: "Portal" },
  { path: "/coming-soon", title: "Coming Soon", category: "Portal" },
];

export function findUpcomingFeature(pathname, searchParams) {
  const normalized = (pathname || "").toLowerCase().replace(/\/+$/, "") || "/";
  const matched = UPCOMING_FEATURES.find((f) => f.path.toLowerCase() === normalized);
  if (matched) return matched;

  const customName = searchParams?.get("feature")?.trim();
  const customCategory = searchParams?.get("category")?.trim();
  if (customName) {
    return {
      path: normalized,
      title: customName,
      category: customCategory || "Portal",
    };
  }

  return null;
}
