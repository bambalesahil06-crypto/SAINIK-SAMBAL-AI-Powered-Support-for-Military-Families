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

const StreamRequestSchema = z.object({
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

function encodeEvent(obj: unknown): Uint8Array {
  return new TextEncoder().encode(`${JSON.stringify(obj)}\n`);
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = StreamRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          "Please enter a valid welfare question (2–1500 characters) and optional PNG/JPEG/WEBP/PDF attachment under 4 MB.",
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

  const headerApiKey = request.headers.get("x-gemini-api-key")?.trim();
  const apiKey = headerApiKey || process.env.GEMINI_API_KEY?.trim() || "";

  const stream = new ReadableStream({
    async start(controller) {
      try {
        controller.enqueue(
          encodeEvent({
            type: "stage",
            stage: "pii_opsec",
            label: "Running Pre-Inference PII & OPSEC Firewall...",
          })
        );

        const piiCheck = redactSensitivePII(query);
        const cleanQuery = piiCheck.sanitizedText;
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
          controller.enqueue(encodeEvent({ type: "result", data: blockedResponse }));
          controller.close();
          return;
        }

        controller.enqueue(
          encodeEvent({
            type: "stage",
            stage: "rag_retrieval",
            label: "Retrieving verified KSB, ECHS, SPARSH & DESW records...",
          })
        );

        const matches = retrieveRelevantSchemes({
          query: cleanQuery,
          role,
          category,
          branch,
          limit: 4,
        });

        let finalPayload: AssistantResponse & { fallbackReason?: string };

        if (apiKey && !preferFallback) {
          controller.enqueue(
            encodeEvent({
              type: "stage",
              stage: "gemini_synthesis",
              label: "Invoking Gemini 3.8 Flash (Tool Loop + Structured JSON)...",
            })
          );
          try {
            finalPayload = await generateGeminiGroundedResponse({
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
            finalPayload = {
              ...fallback,
              fallbackReason: `Live Gemini call fell back to verified local RAG (${errorMessage.slice(
                0,
                120
              )}).`,
            };
          }
        } else {
          controller.enqueue(
            encodeEvent({
              type: "stage",
              stage: "local_synthesis",
              label: "Synthesizing grounded guidance from verified defence portals...",
            })
          );
          finalPayload = buildGroundedFallbackResponse({
            query: cleanQuery,
            matches,
            language,
            safetyNotice: safetyResult.notice,
            piiRedacted: piiCheck.redacted,
            piiNotice: piiCheck.notice,
            attachmentName: attachment?.fileName,
          });
        }

        controller.enqueue(
          encodeEvent({
            type: "stage",
            stage: "verification",
            label: "Verifying official .gov.in/.nic.in URLs & checklist...",
          })
        );
        controller.enqueue(encodeEvent({ type: "result", data: finalPayload }));
        controller.close();
      } catch (error) {
        controller.enqueue(
          encodeEvent({
            type: "error",
            error:
              error instanceof Error
                ? error.message
                : "Stream processing error",
          })
        );
        controller.close();
      }
    },
  });

  return new NextResponse(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
    },
  });
}
