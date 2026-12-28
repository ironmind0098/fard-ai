import { MonthlyProfitRange } from "./assessment";

export type LeadStatus =
  | "new"
  | "contacted"
  | "negotiating"
  | "converted"
  | "archived";

export interface StoredLead {
  id: string;
  createdAt: string;
  status: LeadStatus;
  notes?: string;

  // Contact info
  fullName: string;
  mobile: string;
  socialOrWhatsapp?: string;

  // Business info
  businessName: string;
  industry: string;
  city: string;
  yearsLabel: string;
  teamLabel: string;
  monthlyProfit?: MonthlyProfitRange;
  websiteLabel: string;
  websiteUrl?: string;
  instagramHandle?: string;

  // Report summary
  score: number;
  scoreBadge: string;
  archetypeTitle: string;
  analysisSource: "gemini" | "local_fallback";
  phase1Headline: string;
  topChallenges?: string[];
  topGoals?: string[];
}

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  new: "لید جدید",
  contacted: "تماس گرفته شد",
  negotiating: "در حال مذاکره",
  converted: "تبدیل به مشتری",
  archived: "بایگانی",
};

export const PROFIT_RANGE_LABELS: Record<MonthlyProfitRange, string> = {
  under200: "زیر ۲۰۰ میلیون",
  "200to500": "۲۰۰ تا ۵۰۰ میلیون",
  "500to1b": "۵۰۰ میلیون تا ۱ میلیارد",
  above1b: "بالای ۱ میلیارد",
};
