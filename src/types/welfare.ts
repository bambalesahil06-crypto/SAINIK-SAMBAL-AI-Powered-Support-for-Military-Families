export type LanguageCode = "en" | "hi" | "pa" | "mr" | "ta" | "te" | "bn";

export type FamilyRole =
  | "all"
  | "serving_spouse"
  | "veteran"
  | "veer_nari"
  | "dependent_child"
  | "dependent_parent";

export type ServiceBranch =
  | "tri_service"
  | "army"
  | "navy"
  | "air_force"
  | "coast_guard";

export type WelfareCategory =
  | "all"
  | "education"
  | "healthcare"
  | "financial"
  | "widow_nok"
  | "housing_csd"
  | "resettlement";

export type RankBracket = "havildar_or_below" | "jco_or_equivalent" | "officer";

export type PensionStatus = "pensioner" | "non_pensioner" | "serving";

export type NeedFocus =
  | "professional_degree"
  | "school_admission"
  | "medical_care"
  | "pension_dlc"
  | "marriage_penury"
  | "housing_canteen"
  | "resettlement_job";

export interface EligibilityCheckInput {
  role: Exclude<FamilyRole, "all">;
  rankBracket: RankBracket;
  pensionStatus: PensionStatus;
  needFocus: NeedFocus;
  meqMarksPercent?: number;
}

export interface EligibilityVerdict {
  schemeId: string;
  title: string;
  authority: string;
  status: "likely_eligible" | "threshold_caveat" | "alternative_recommended";
  statusLabel: string;
  reason: string;
  portalUrl: string;
  keyDocs: string[];
}

export interface WelfareScheme {
  id: string;
  title: string;
  titleHi: string;
  category: Exclude<WelfareCategory, "all">;
  authority: string;
  portalName: string;
  portalUrl: string;
  helpline: string;
  roles: Exclude<FamilyRole, "all">[];
  branches: ServiceBranch[];
  shortSummary: string;
  benefitSummary: string;
  eligibilityCriteria: string[];
  requiredDocuments: string[];
  stepByStepProcess: string[];
  importantNotes: string;
  keywords: string[];
}

export interface TrustedPortal {
  id: string;
  name: string;
  acronym: string;
  department: string;
  url: string;
  helpline: string;
  email?: string;
  purpose: string;
  category: Exclude<WelfareCategory, "all"> | "general";
}

export interface RetrievedSchemeMatch {
  scheme: WelfareScheme;
  score: number;
  matchedReasons: string[];
}

export interface RecommendedSchemeCard {
  schemeId: string;
  title: string;
  authority: string;
  whyRelevant: string;
  keyEligibility: string[];
  requiredDocuments: string[];
  nextSteps: string[];
  officialUrl: string;
  helpline: string;
}

export type SafetyStatus =
  | "allowed"
  | "blocked_opsec"
  | "urgent_wellbeing_support";

export interface ActionStepItem {
  step: string;
  owner: string;
  portalOrDesk: string;
}

export interface ToolCallTraceItem {
  name: string;
  argumentsSummary: string;
  resultSummary: string;
}

export interface PromptEngineeringTrace {
  retrievalScores: {
    schemeId: string;
    title: string;
    score: number;
    matchedReasons: string[];
  }[];
  promptPillars: string[];
  schemaEnforced: boolean;
  urlVerificationPassed: boolean;
  multimodalAttachmentUsed: boolean;
  piiScrubbed: boolean;
  opsecCheck: string;
  toolsCalled?: ToolCallTraceItem[];
}

export interface AssistantAttachmentPayload {
  fileName: string;
  mimeType: string;
  base64Data: string;
}

export interface AssistantResponse {
  answerSummary: string;
  detailedGuidance: string;
  safetyStatus: SafetyStatus;
  safetyNotice?: string;
  piiRedacted?: boolean;
  piiNotice?: string;
  eligibleSchemes: RecommendedSchemeCard[];
  actionChecklist?: ActionStepItem[];
  documentChecklistSummary: string[];
  sourcesCited: { label: string; url: string }[];
  followUpSuggestions: string[];
  disclaimer: string;
  engineMode: "gemini-live" | "local-rag-fallback" | "safety-guard";
  modelUsed?: string;
  interactionId?: string;
  language: LanguageCode;
  retrievedCount: number;
  attachmentAnalyzed?: string;
  promptTrace?: PromptEngineeringTrace;
}

export interface LifeEventJourney {
  id: string;
  title: string;
  subtitle: string;
  role: FamilyRole;
  category: WelfareCategory;
  branch: ServiceBranch;
  promptQuery: string;
  highlightTags: string[];
}

export interface SampleCircularPreset {
  id: string;
  label: string;
  portal: string;
  sampleText: string;
}
