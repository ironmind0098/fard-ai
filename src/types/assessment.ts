export type YearsInBusiness = "under1" | "1to5" | "5to15" | "above15";
export type TeamSize = "1to3" | "4to10" | "above10";
export type MonthlyProfitRange = "under200" | "200to500" | "500to1b" | "above1b";
export type SalesModel = "in_person" | "online" | "hybrid";
export type CustomerType = "b2c" | "b2b" | "both";
export type TargetMarket = "local" | "nationwide";

export type WebsiteStatus = "none" | "old_no_traffic" | "active_pro";
export type AiVisibilityStatus = "yes_recommended" | "partial" | "no_or_unknown";
export type SocialChannel =
  | "instagram"
  | "whatsapp_business"
  | "telegram"
  | "linkedin_aparat"
  | "none"
  | "other";
export type SocialActivityLevel = "active" | "semi_active";
export type AdsExperience =
  | "instagram_only"
  | "google_and_seo"
  | "native_ads"
  | "local_sms"
  | "none"
  | "other";

export type DiscoveryChannel =
  | "reputation"
  | "passersby"
  | "instagram"
  | "google"
  | "other";
export type WebsiteRequestFreq = "yes_sometimes" | "yes_often" | "no";
export type PrimaryGoal =
  | "local_customers"
  | "new_markets"
  | "brand_trust"
  | "online_sales"
  | "other";

export type MainChallenge =
  | "low_leads"
  | "poor_followup"
  | "branding"
  | "product"
  | "repetitive_tasks"
  | "team_coordination"
  | "receivables"
  | "other";
export type AcquisitionVsConversion =
  | "acquisition"
  | "conversion"
  | "both"
  | "scaling";
export type CustomerFollowup = "manual" | "excel" | "crm" | "none";
export type TeamTaskManagement = "verbal_chat" | "checklist_excel" | "task_tool";
export type ReceivablesChallenge = "serious" | "sometimes" | "none";

export interface AssessmentInput {
  businessName: string;
  ownerName?: string;
  industry: string;
  city: string;
  targetMarket: TargetMarket;
  yearsInBusiness: YearsInBusiness;
  teamSize: TeamSize;
  monthlyProfit: MonthlyProfitRange;
  salesModel: SalesModel;
  customerType: CustomerType;

  websiteStatus: WebsiteStatus;
  /** Ordered by priority (max 3) */
  socialChannels: SocialChannel[];
  socialActivityLevel?: SocialActivityLevel;
  socialOther?: string;
  /** Ordered by priority (max 3) */
  adsExperiences: AdsExperience[];
  adsOther?: string;
  aiVisibility: AiVisibilityStatus;

  /** Step 3: Problem diagnosis */
  mainChallenges: MainChallenge[];
  challengeOther?: string;
  acquisitionVsConversion: AcquisitionVsConversion;
  customerFollowup: CustomerFollowup;
  teamTaskManagement?: TeamTaskManagement;
  receivablesChallenge?: ReceivablesChallenge;

  /** Ordered by priority (max 3) */
  discoveryChannels: DiscoveryChannel[];
  discoveryOther?: string;
  websiteRequestFreq: WebsiteRequestFreq;
  /** Ordered by priority (max 3) */
  primaryGoals: PrimaryGoal[];
  goalOther?: string;

  websiteUrl?: string;
  instagramHandle?: string;
  competitors?: string;
}

export type TrafficLightLevel = "green" | "yellow" | "red";

export interface TrafficLightItem {
  id: string;
  label: string;
  level: TrafficLightLevel;
  statusText: string;
  note: string;
}

export interface CompetitorCard {
  name: string;
  tag: string;
  strength: string;
  weaknessOrGap: string;
  ourOpportunity: string;
}

export interface RoadmapPhase {
  phase: string;
  timeframe: string;
  title: string;
  focus: string;
  actions: string[];
}

export interface KeywordGapItem {
  keyword: string;
  intent: "خرید فوری" | "اطلاعاتی";
  competition: "کم" | "متوسط" | "زیاد";
  competitorPresent: boolean;
}

export interface OpportunityEstimate {
  monthlySearchesMin: number;
  monthlySearchesMax: number;
  contactRateMin: number; // percent
  contactRateMax: number; // percent
  note: string;
}

export interface AutomationIdea {
  title: string;
  detail: string;
  tag: string;
}

export interface WebsiteAnalysis {
  url: string;
  reachable: boolean;
  summary: string;
  strengths: string[];
  issues: string[];
  quickWins: string[];
}

export interface AssessmentReport {
  keywordGap: KeywordGapItem[];
  opportunity: OpportunityEstimate;
  automationIdeas: AutomationIdea[];
  websiteAnalysis?: WebsiteAnalysis;
  isSampleDemo: boolean;
  archetypeTitle: string;
  businessSummary: {
    name: string;
    ownerOrManager?: string;
    industry: string;
    city: string;
    yearsLabel: string;
    teamLabel: string;
    monthlyProfit?: MonthlyProfitRange;
    hasWebsite?: boolean;
    websiteUrl?: string;
    instagramHandle?: string;
    websiteLabel: string;
  };
  score: number;
  scoreBadge: string;
  scoreSummary: string;
  trafficLights: TrafficLightItem[];
  phase1Recommendation: {
    badge: string;
    headline: string;
    rationale: string;
    whyNotHeavyStore: string;
    recommendedFunnel: string[];
  };
  strengths: string[];
  improvementAreas: string[];
  competitors: CompetitorCard[];
  roadmap: RoadmapPhase[];
  moneyKeywords: string[];
}

export interface LeadInfo {
  fullName: string;
  mobile: string;
  socialOrWhatsapp?: string;
}
