/**
 * Canonical branch directory metadata for TS/TG ECET Question Papers (2017–2026).
 * Maps both ECET CSV branch names and PolyConnect portal branch codes (e.g., CS -> CSE).
 */
export const ECET_BRANCHES = [
  {
    id: "CSE",
    code: "CSE",
    name: "Computer Science & Engineering",
    shortLabel: "CSE",
    portalCodes: ["CS", "CSE", "CM", "CME", "AI", "AIML", "CCN"],
    description: "C, Data Structures, OS, DBMS, Computer Networks, Java & Web Tech",
  },
  {
    id: "ECE",
    code: "ECE",
    name: "Electronics & Communication Engineering",
    shortLabel: "ECE",
    portalCodes: ["EC", "ECE", "ES"],
    description: "Analog & Digital Electronics, Microcontrollers, Signals & Communication",
  },
  {
    id: "EEE",
    code: "EEE",
    name: "Electrical & Electronics Engineering",
    shortLabel: "EEE",
    portalCodes: ["EE", "EEE"],
    description: "Circuits, Electrical Machines, Power Systems, Power Electronics & Control",
  },
  {
    id: "EIE",
    code: "EIE",
    name: "Electronics & Instrumentation Engineering",
    shortLabel: "EIE",
    portalCodes: ["EI", "EIE", "AEI"],
    description: "Transducers, Process Control, Industrial Electronics & Measurements",
  },
  {
    id: "Mechanical",
    code: "MECH",
    name: "Mechanical Engineering",
    shortLabel: "Mechanical",
    portalCodes: ["ME", "MECH", "AE", "AUT"],
    description: "Thermodynamics, Strength of Materials, Fluid Mechanics, CAD/CAM & TOM",
  },
  {
    id: "Civil",
    code: "CIVIL",
    name: "Civil Engineering",
    shortLabel: "Civil",
    portalCodes: ["CE", "CIVIL"],
    description: "Surveying, Structural Analysis, Concrete Tech, Hydraulics & Geotechnical",
  },
  {
    id: "Chemical",
    code: "CHEM",
    name: "Chemical Engineering",
    shortLabel: "Chemical",
    portalCodes: ["CH", "CHEM", "CHE"],
    description: "Mass & Heat Transfer, Reaction Engineering, Process Calculations",
  },
  {
    id: "Mining",
    code: "MIN",
    name: "Mining Engineering",
    shortLabel: "Mining",
    portalCodes: ["MN", "MIN", "MING"],
    description: "Mining Geology, Mine Ventilation, Surveying & Underground Methods",
  },
  {
    id: "Metallurgy",
    code: "MET",
    name: "Metallurgical Engineering",
    shortLabel: "Metallurgy",
    portalCodes: ["MT", "MET", "METT"],
    description: "Physical & Extractive Metallurgy, Heat Treatment & Materials Testing",
  },
  {
    id: "B.Sc Maths",
    code: "MATHS",
    name: "B.Sc (Mathematics)",
    shortLabel: "B.Sc Maths",
    portalCodes: ["BSC", "MATHS", "MAT"],
    description: "Engineering Mathematics, Differential Equations, Matrices & Calculus",
  },
  {
    id: "Pharmacy",
    code: "PHARM",
    name: "Pharmacy",
    shortLabel: "Pharmacy",
    portalCodes: ["PH", "PHARM", "PHM", "DPH"],
    description: "Pharmaceutics, Pharmaceutical Chemistry, Pharmacology & Pharmacognosy",
  },
  {
    id: "Biotechnology",
    code: "BIO",
    name: "Biotechnology",
    shortLabel: "Biotechnology",
    portalCodes: ["BT", "BIO", "BIOT"],
    description: "Biochemistry, Microbiology, Genetics & Bioprocess Engineering",
  },
];

export const BRANCH_META_MAP = Object.fromEntries(
  ECET_BRANCHES.map((b) => [b.id, b])
);

export function resolveStudentEcetBranch(portalBranchCode) {
  if (!portalBranchCode) return null;
  const normalized = String(portalBranchCode).trim().toUpperCase();
  const match = ECET_BRANCHES.find(
    (b) => b.id.toUpperCase() === normalized || b.portalCodes.includes(normalized)
  );
  return match ? match.id : null;
}
