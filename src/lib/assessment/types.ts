// Types from the A6 contract (docs/a6-api-contract.md §2–§3).

export type Status =
  | "pending"
  | "crawling"
  | "analysing"
  | "writing"
  | "ready"
  | "insufficient"
  | "failed";

export type FailureCode = "unreachable" | "blocked" | "robots_disallowed" | "internal";
export type PackageId = "assistant" | "email_agent" | "reporting" | "custom";
export type ReportLanguage = "fi" | "en";

export interface Opportunity {
  process_name: string;
  why_time_consuming: string;
  how_ai_helps: string;
  hours_per_week_min: number;
  hours_per_week_max: number;
  package: PackageId;
  package_name: string;
  builds_on_existing: string;
}

export interface Preview {
  title: string;
  company_summary: string;
  first_opportunity: Opportunity;
  other_titles: string[];
}

export interface NextStep {
  text: string;
  audit_url: string;
}

export interface Report {
  kind: "report";
  language: ReportLanguage;
  title: string;
  company_name: string;
  company_summary: string;
  opportunities: Opportunity[];
  pain_point_note: string;
  where_to_start: { process_name: string; reason: string };
  next_step: NextStep;
  honest_note: string;
}

export interface NotEnoughInformation {
  kind: "insufficient";
  language: ReportLanguage;
  message: string;
  next_step: NextStep;
}

export interface AssessmentView {
  assessment_id: string;
  status: Status;
  language: ReportLanguage;
  error_code: FailureCode | null;
  unlocked: boolean;
  preview: Preview | null;
  report: Report | null;
  insufficient: NotEnoughInformation | null;
}

export interface Created {
  assessment_id: string;
  token: string;
}

export const IN_PROGRESS: readonly Status[] = ["pending", "crawling", "analysing", "writing"];

export function isInProgress(status: Status): boolean {
  return IN_PROGRESS.includes(status);
}

// §3.1 – §3.3 form ids. Labels live in the message files.
export const INDUSTRY_IDS = [
  "accounting",
  "legal",
  "property",
  "construction",
  "retail",
  "health",
  "hospitality",
  "it",
  "logistics",
  "manufacturing",
  "consulting",
  "education",
  "association_public",
  "other",
] as const;
export type IndustryId = (typeof INDUSTRY_IDS)[number];

export const COMPANY_SIZE_IDS = ["1-4", "5-19", "20-49", "50-249", "250+"] as const;
export type CompanySizeId = (typeof COMPANY_SIZE_IDS)[number];

export const VISITOR_HAS_IDS = ["chat", "booking", "client_portal", "newsletter"] as const;
export type VisitorHasId = (typeof VISITOR_HAS_IDS)[number];

export const PAIN_POINT_MAX = 500;

export interface CreateBody {
  url: string;
  industry: IndustryId;
  company_size: CompanySizeId;
  pain_point: string | null;
  visitor_has: VisitorHasId[];
  language: ReportLanguage;
  fax: string;
}

export interface UnlockBody {
  name: string;
  email: string;
  contact_consent: boolean;
  reminder_consent: boolean;
  fax: string;
}

/** Error codes the API documents (errors.json). Anything else maps to "unavailable". */
export const API_ERROR_CODES = [
  "forbidden",
  "not_found",
  "not_ready",
  "invalid_url",
  "invalid_request",
  "rate_limited",
  "daily_cap",
  "unavailable",
] as const;
export type ApiErrorCode = (typeof API_ERROR_CODES)[number];
