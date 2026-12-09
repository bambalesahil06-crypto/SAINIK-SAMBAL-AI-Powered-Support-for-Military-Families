import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateGeminiGroundedResponse } from "@/lib/gemini";
import {
  buildGroundedFallbackResponse,
  buildPromptTrace,
  retrieveRelevantSchemes,
} from "@/lib/rag";
import {
  checkQuerySafety,
  OFFICIAL_AUTHORITY_DISCLAIMER,
  redactSensitivePII,
} from "@/lib/safety";
import { AssistantResponse } from "@/types/welfare";

const AttachmentSchema = z.object({
  fileName: z.string().trim().min(1).max(160),
  mimeType: z.enum([
    "image/png",
    "image/jpeg",
    "image/webp",
    "application/pdf",
  ]),
  base64Data: z.string().min(8).max(5_500_000),
});

const AssistRequestSchema = z.object({
  query: z.string().trim().min(2).max(1500),
  language: z
    .enum(["en", "hi", "pa", "mr", "ta", "te", "bn"])
    .default("en"),
  role: z
    .enum([
      "all",
      "serving_spouse",
      "veteran",
      "veer_nari",
      "dependent_child",
      "dependent_parent",
    ])
    .default("all"),
  branch: z
    .enum(["tri_service", "army", "navy", "air_force", "coast_guard"])
    .default("tri_service"),
  category: z
    .enum([
      "all",
      "education",
      "healthcare",
      "financial",
      "widow_nok",
      "housing_csd",
      "resettlement",
    ])
    .default("all"),
  previousInteractionId: z.string().optional(),
  preferFallback: z.boolean().optional(),
  attachment: AttachmentSchema.optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = AssistRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            "Please enter a valid welfare question (2–1500 characters) and optional PNG/JPEG/WEBP/PDF attachment under 4 MB.",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const {
      query,
      language,
      role,
      branch,
      category,
      previousInteractionId,
      preferFallback,
      attachment,
    } = parsed.data;

    // 1. Pre-Inference PII Redaction Firewall
    const piiCheck = redactSensitivePII(query);
    const cleanQuery = piiCheck.sanitizedText;

    // 2. Operational Security & Urgent Wellbeing Guardrail Check
    const safetyResult = checkQuerySafety(cleanQuery);
    if (safetyResult.status === "blocked_opsec") {
      const blockedResponse: AssistantResponse = {
        answerSummary:
          safetyResult.reason ??
          "This platform focuses strictly on military family welfare and civilian support.",
        detailedGuidance:
          safetyResult.notice ??
          "Please ask about welfare grants, education scholarships, ECHS healthcare, SPARSH pensions, or documentation guidance.",
        safetyStatus: "blocked_opsec",
        safetyNotice: safetyResult.notice,
        piiRedacted: piiCheck.redacted,
        piiNotice: piiCheck.notice,
        eligibleSchemes: [],
        actionChecklist: [],
        documentChecklistSummary: [],
        sourcesCited: [
          { label: "Kendriya Sainik Board (KSB)", url: "https://ksb.gov.in" },
          {
            label: "Department of Ex-Servicemen Welfare (DESW)",
            url: "https://desw.gov.in",
          },
        ],
        followUpSuggestions: [
          "What scholarships are available under KSB PMSS?",
          "How do families access ECHS medical referrals?",
          "How do I complete SPARSH Digital Life Certificate?",
        ],
        disclaimer: OFFICIAL_AUTHORITY_DISCLAIMER,
        engineMode: "safety-guard",
        language,
        retrievedCount: 0,
        promptTrace: buildPromptTrace({
          matches: [],
          schemaEnforced: false,
          urlsVerified: true,
          multimodalAttachmentUsed: false,
          piiScrubbed: piiCheck.redacted,
          opsecCheck: "BLOCKED: Operational / deployment / classified pattern detected",
        }),
      };
      return NextResponse.json(blockedResponse);
    }

    // 3. Grounded RAG Retrieval from verified Indian Armed Forces welfare corpus
    const matches = retrieveRelevantSchemes({
      query: cleanQuery,
      role,
      category,
      branch,
      limit: 4,
    });

    // 4. Determine API Key (Server env or optional evaluator header)
    const headerApiKey = request.headers.get("x-gemini-api-key")?.trim();
    const apiKey = headerApiKey || process.env.GEMINI_API_KEY?.trim() || "";

    if (apiKey && !preferFallback) {
      try {
        const geminiResult = await generateGeminiGroundedResponse({
          apiKey,
          query: cleanQuery,
          language,
          role,
          branch,
          matches,
          previousInteractionId,
          safetyNotice: safetyResult.notice,
          piiRedacted: piiCheck.redacted,
          piiNotice: piiCheck.notice,
          attachment,
        });
        return NextResponse.json(geminiResult);
      } catch (err) {
        const fallback = buildGroundedFallbackResponse({
          query: cleanQuery,
          matches,
          language,
          safetyNotice: safetyResult.notice,
          piiRedacted: piiCheck.redacted,
          piiNotice: piiCheck.notice,
          attachmentName: attachment?.fileName,
        });
        const errorMessage =
          err instanceof Error ? err.message : "Gemini request failed";
        return NextResponse.json({
          ...fallback,
          fallbackReason: `Live Gemini call fell back to verified local RAG (${errorMessage.slice(
            0,
            120
          )}).`,
        });
      }
    }

    // 5. Verified Local RAG Fallback when GEMINI_API_KEY is not configured
    const fallbackResponse = buildGroundedFallbackResponse({
      query: cleanQuery,
      matches,
      language,
      safetyNotice: safetyResult.notice,
      piiRedacted: piiCheck.redacted,
      piiNotice: piiCheck.notice,
      attachmentName: attachment?.fileName,
    });
    return NextResponse.json(fallbackResponse);
  } catch (error) {
    console.error("Error in /api/assist:", error);
    return NextResponse.json(
      { error: "Unable to process welfare assistance request." },
      { status: 500 }
    );
  }
}
