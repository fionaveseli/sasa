import { AppRole } from "@/types/enums/AppRole";

// Sasa runs on sample data kept in the visitor's browser, so it works without
// a server. To use a real backend, set NEXT_PUBLIC_DEMO_MODE=false and
// NEXT_PUBLIC_API_URL.
export const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE !== "false";

export const DEMO_ACCOUNTS = [
  {
    role: AppRole.Student,
    email: "era@northgate.example",
    label: "Student",
    description: "Play for a team and follow your matches",
  },
  {
    role: AppRole.UniversityManager,
    email: "arben@northgate.example",
    label: "University manager",
    description: "Run tournaments and settle results",
  },
  {
    role: AppRole.Admin,
    email: "lina@sasa.example",
    label: "Admin",
    description: "See every university and user",
  },
];
