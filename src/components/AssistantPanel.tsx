"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertOctagon,
  AlertTriangle,
  Bot,
  CheckCircle2,
  ChevronDown,
  Cpu,
  Download,
  ExternalLink,
  FileText,
  Lock,
  Mic,
  MicOff,
  Paperclip,
  Printer,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  User,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { SAMPLE_CIRCULAR_PRESETS, WELFARE_SCHEMES } from "@/data/schemes";
import { LANGUAGE_OPTIONS, UIStrings } from "@/lib/i18n";
import {
  AssistantAttachmentPayload,
  AssistantResponse,
  FamilyRole,
  LanguageCode,
  ServiceBranch,
  WelfareCategory,
  WelfareScheme,
} from "@/types/welfare";

interface ChatTurn {
  id: string;
  query: string;
  attachmentName?: string;
  response: AssistantResponse & { fallbackReason?: string };
}

interface AssistantPanelProps {
  strings: UIStrings;
  language: LanguageCode;
  role: FamilyRole;
  branch: ServiceBranch;
  category: WelfareCategory;
  onRoleChange: (r: FamilyRole) => void;
  onBranchChange: (b: ServiceBranch) => void;
  onCategoryChange: (c: WelfareCategory) => void;
  sessionApiKey: string;
  serverConfigured: boolean;
  preferFallback: boolean;
  onOpenSchemeModal: (scheme: WelfareScheme) => void;
  externalQueryTrigger: { text: string; seq: number } | null;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function downloadActionPlanTxt(turn: ChatTurn) {
  const resp = turn.response;
  const lines = [
    "SAINIK SAMBAL — MILITARY FAMILY WELFARE ACTION PLAN",
    "====================================================",
    `Query: ${turn.query}`,
    `Engine: ${resp.engineMode}${resp.modelUsed ? ` (${resp.modelUsed})` : ""}`,
    `Language: ${resp.language.toUpperCase()}`,
    "",
    "SUMMARY:",
    resp.answerSummary,
    "",
    "DETAILED GUIDANCE:",
    resp.detailedGuidance,
    "",
  ];

  if (resp.actionChecklist && resp.actionChecklist.length > 0) {
    lines.push("STEP-BY-STEP ACTION CHECKLIST:");
    resp.actionChecklist.forEach((item, i) => {
      lines.push(
        `  ${i + 1}. ${item.step} [Owner: ${item.owner} | Portal/Desk: ${item.portalOrDesk}]`
      );
    });
    lines.push("");
  }

  if (resp.documentChecklistSummary.length > 0) {
    lines.push("DOCUMENTS TO PREPARE:");
    resp.documentChecklistSummary.forEach((doc) => {
      lines.push(`  [ ] ${doc}`);
    });
    lines.push("");
  }

  if (resp.sourcesCited.length > 0) {
    lines.push("OFFICIAL PORTALS:");
    resp.sourcesCited.forEach((s) => {
      lines.push(`  - ${s.label}: ${s.url}`);
    });
    lines.push("");
  }

  lines.push("DISCLAIMER:", resp.disclaimer);

  const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `sainik-sambal-action-plan-${turn.id}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function AssistantPanel({
  strings,
  language,
  role,
  branch,
  category,
  onRoleChange,
  onBranchChange,
  onCategoryChange,
  sessionApiKey,
  serverConfigured,
  preferFallback,
  onOpenSchemeModal,
  externalQueryTrigger,
}: AssistantPanelProps) {
  const [query, setQuery] = useState("");
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingStageText, setLoadingStageText] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [liveStatusAnnouncement, setLiveStatusAnnouncement] = useState("");
  const [attachment, setAttachment] = useState<AssistantAttachmentPayload | null>(
    null
  );
  const [speakingTurnId, setSpeakingTurnId] = useState<string | null>(null);
  const [listeningMic, setListeningMic] = useState(false);

  const turnCounterRef = useRef(0);
  const lastTriggeredSeqRef = useRef(0);
  const lastInteractionIdRef = useRef<string | undefined>(undefined);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const liveKeyReady = (Boolean(sessionApiKey) || serverConfigured) && !preferFallback;

  const submitQuestion = useCallback(
    async (
      textToAsk: string,
      explicitAttachment?: AssistantAttachmentPayload | null
    ) => {
      const trimmed = textToAsk.trim();
      if (trimmed.length < 2) {
        setErrorMsg("Please enter at least 2 characters describing your question.");
        return;
      }

      const activeAttachment =
        explicitAttachment !== undefined ? explicitAttachment : attachment;

      setErrorMsg(null);
      setLoading(true);
      setLoadingStageText("Initializing security & welfare check...");
      const lastInteractionId = lastInteractionIdRef.current;

      try {
        const headers: Record<string, string> = {
          "Content-Type": "application/json",
        };
        if (sessionApiKey) {
          headers["x-gemini-api-key"] = sessionApiKey;
        }

        const res = await fetch("/api/assist/stream", {
          method: "POST",
          headers,
          body: JSON.stringify({
            query: trimmed,
            language,
            role,
            branch,
            category,
            previousInteractionId: lastInteractionId,
            preferFallback,
            ...(activeAttachment ? { attachment: activeAttachment } : {}),
          }),
        });

        if (!res.ok) {
          const errBody = await res.json().catch(() => ({}));
          throw new Error(errBody.error || "Unable to fetch welfare guidance.");
        }

        let data: (AssistantResponse & { fallbackReason?: string }) | null = null;
        const reader = res.body?.getReader();
        if (reader) {
          const decoder = new TextDecoder();
          let buffer = "";
          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop() ?? "";
            for (const line of lines) {
              const cleanLine = line.trim();
              if (!cleanLine) continue;
              const event = JSON.parse(cleanLine);
              if (event.type === "stage" && typeof event.label === "string") {
                setLoadingStageText(event.label);
              } else if (event.type === "result") {
                data = event.data;
              } else if (event.type === "error") {
                throw new Error(event.error || "Streaming error.");
              }
            }
          }
        } else {
          data = await res.json();
        }

        if (!data) {
          throw new Error("No structured welfare response received.");
        }

        lastInteractionIdRef.current = data.interactionId;
        turnCounterRef.current += 1;
        const newTurn: ChatTurn = {
          id: `turn-${turnCounterRef.current}`,
          query: trimmed,
          attachmentName: activeAttachment?.fileName,
          response: data,
        };
        setTurns((prev) => [...prev, newTurn]);
        setQuery("");
        setAttachment(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
        setLiveStatusAnnouncement(
          `Response received with ${data.eligibleSchemes?.length ?? 0} matching welfare schemes.`
        );
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : "Network error while requesting guidance.";
        setErrorMsg(msg);
        setLiveStatusAnnouncement(`Error: ${msg}`);
      } finally {
        setLoading(false);
        setLoadingStageText("");
      }
    },
    [language, role, branch, category, sessionApiKey, preferFallback, attachment]
  );

  useEffect(() => {
    if (
      externalQueryTrigger &&
      externalQueryTrigger.seq !== lastTriggeredSeqRef.current
    ) {
      lastTriggeredSeqRef.current = externalQueryTrigger.seq;
      void submitQuestion(externalQueryTrigger.text, null);
    }
  }, [externalQueryTrigger, submitQuestion]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      recognitionRef.current?.stop();
    };
  }, []);

  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!loading) {
      void submitQuestion(query);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!loading) {
        void submitQuestion(query);
      }
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = [
      "image/png",
      "image/jpeg",
      "image/webp",
      "application/pdf",
    ];
    if (!allowed.includes(file.type)) {
      setErrorMsg("Supported attachments: PNG, JPEG, WEBP, or PDF only.");
      return;
    }
    if (file.size > 3.5 * 1024 * 1024) {
      setErrorMsg("Attachment must be under 3.5 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const commaIdx = result.indexOf(",");
      const base64Data = commaIdx >= 0 ? result.slice(commaIdx + 1) : result;
      setAttachment({
        fileName: file.name,
        mimeType: file.type,
        base64Data,
      });
      setErrorMsg(null);
      if (!query.trim()) {
        setQuery(
          `Please inspect this attached notice (${file.name}), identify which official scheme/portal it relates to, and list our exact next steps and missing documents.`
        );
      }
    };
    reader.readAsDataURL(file);
  }

  function toggleVoiceReadAloud(turn: ChatTurn) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setErrorMsg("Audio read-aloud is not supported in this browser.");
      return;
    }

    if (speakingTurnId === turn.id) {
      window.speechSynthesis.cancel();
      setSpeakingTurnId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const locale =
      LANGUAGE_OPTIONS.find((l) => l.code === turn.response.language)
        ?.speechLocale || "en-IN";
    const utterance = new SpeechSynthesisUtterance(
      `${turn.response.answerSummary}. ${turn.response.detailedGuidance}`
    );
    utterance.lang = locale;
    utterance.onend = () => setSpeakingTurnId(null);
    utterance.onerror = () => setSpeakingTurnId(null);
    setSpeakingTurnId(turn.id);
    window.speechSynthesis.speak(utterance);
  }

  function toggleVoiceInput() {
    if (typeof window === "undefined") return;
    if (listeningMic) {
      recognitionRef.current?.stop();
      setListeningMic(false);
      return;
    }

    const w = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) {
      setErrorMsg(
        "Browser voice dictation is unavailable in this browser; please type or click a sample prompt."
      );
      return;
    }

    const recognition = new Ctor();
    recognition.lang =
      LANGUAGE_OPTIONS.find((l) => l.code === language)?.speechLocale || "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || "";
      if (transcript) {
        setQuery((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
      setListeningMic(false);
    };
    recognition.onerror = () => setListeningMic(false);
    recognition.onend = () => setListeningMic(false);
    recognitionRef.current = recognition;
    setListeningMic(true);
    recognition.start();
  }

  function openSchemeById(schemeId: string) {
    const found = WELFARE_SCHEMES.find((s) => s.id === schemeId);
    if (found) onOpenSchemeModal(found);
  }

  return (
    <section
      id="ai-assistant"
      aria-labelledby="ai-assistant-heading"
      className="card-surface rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--color-border)] pb-5 no-print">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-primary-strong)] px-3 py-1 text-xs font-bold text-white">
              <Bot className="h-3.5 w-3.5" aria-hidden="true" />
              <span>AI Sahayak</span>
            </span>

            {liveKeyReady ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-accent-soft)] px-3 py-1 text-xs font-bold text-[var(--color-accent)]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Live Gemini 3.8 Flash Ready</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-amber-soft)] px-3 py-1 text-xs font-bold text-[var(--color-amber-ink)]">
                <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Grounded Local RAG Mode (Add API Key for Live Gemini)</span>
              </span>
            )}
          </div>
          <h2
            id="ai-assistant-heading"
            className="mt-2.5 text-2xl font-bold text-[var(--color-ink)]"
          >
            {strings.askHeading}
          </h2>
          <p className="mt-1 max-w-3xl text-sm text-[var(--color-ink-muted)]">
            {strings.askSubheading}
          </p>
        </div>

        {turns.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setTurns([]);
              setErrorMsg(null);
              lastInteractionIdRef.current = undefined;
            }}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-[var(--color-border-strong)] px-3.5 py-2 text-xs font-bold text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{strings.newConversationBtn}</span>
          </button>
        )}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4 md:grid-cols-3 no-print">
        <div>
          <label
            htmlFor="ctx-role"
            className="block text-xs font-bold uppercase tracking-wide text-[var(--color-ink)]"
          >
            {strings.profileLabel}
          </label>
          <select
            id="ctx-role"
            value={role}
            onChange={(e) => onRoleChange(e.target.value as FamilyRole)}
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 py-2 text-sm text-[var(--color-ink)]"
          >
            {(Object.keys(strings.roles) as FamilyRole[]).map((r) => (
              <option key={r} value={r}>
                {strings.roles[r]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="ctx-branch"
            className="block text-xs font-bold uppercase tracking-wide text-[var(--color-ink)]"
          >
            {strings.branchLabel}
          </label>
          <select
            id="ctx-branch"
            value={branch}
            onChange={(e) => onBranchChange(e.target.value as ServiceBranch)}
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 py-2 text-sm text-[var(--color-ink)]"
          >
            <option value="tri_service">Tri-Service / Joint Welfare</option>
            <option value="army">Indian Army</option>
            <option value="navy">Indian Navy</option>
            <option value="air_force">Indian Air Force</option>
            <option value="coast_guard">Indian Coast Guard</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="ctx-category"
            className="block text-xs font-bold uppercase tracking-wide text-[var(--color-ink)]"
          >
            {strings.categoryLabel}
          </label>
          <select
            id="ctx-category"
            value={category}
            onChange={(e) => onCategoryChange(e.target.value as WelfareCategory)}
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 py-2 text-sm text-[var(--color-ink)]"
          >
            {(Object.keys(strings.categories) as WelfareCategory[]).map((c) => (
              <option key={c} value={c}>
                {strings.categories[c]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div aria-live="polite" className="visually-hidden">
        {liveStatusAnnouncement}
      </div>

      {turns.length > 0 && (
        <div className="mt-6 space-y-6">
          {turns.map((turn) => {
            const resp = turn.response;
            const isOpsecBlocked = resp.safetyStatus === "blocked_opsec";
            const isUrgentWellbeing =
              resp.safetyStatus === "urgent_wellbeing_support";
            const isSpeaking = speakingTurnId === turn.id;

            return (
              <article
                key={turn.id}
                className="space-y-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 sm:p-5"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-strong)] text-white">
                    <User className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--color-ink)]">
                    <p>{turn.query}</p>
                    {turn.attachmentName && (
                      <p className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-[var(--color-primary)]">
                        <Paperclip className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Attached Notice: {turn.attachmentName}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-4 pl-0 sm:pl-12">
                  {/* Top Meta + Utility Action Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {resp.engineMode === "gemini-live" ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-accent-soft)] px-2.5 py-1 font-bold text-[var(--color-accent)]">
                          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Generated by {resp.modelUsed}</span>
                        </span>
                      ) : resp.engineMode === "safety-guard" ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-danger-soft)] px-2.5 py-1 font-bold text-[var(--color-danger)]">
                          <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>OPSEC Safety Guardrail</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-amber-soft)] px-2.5 py-1 font-bold text-[var(--color-amber-ink)]">
                          <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            Offline Grounded RAG Retrieval ({resp.retrievedCount} sources)
                          </span>
                        </span>
                      )}
                      {resp.fallbackReason && (
                        <span className="text-[var(--color-ink-muted)]">
                          {resp.fallbackReason}
                        </span>
                      )}
                    </div>

                    {/* Listen / Download / Print Controls */}
                    <div className="flex flex-wrap items-center gap-2 no-print">
                      <button
                        type="button"
                        onClick={() => toggleVoiceReadAloud(turn)}
                        aria-pressed={isSpeaking}
                        className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-2.5 py-1 text-xs font-bold text-[var(--color-ink)] hover:border-[var(--color-primary)]"
                      >
                        {isSpeaking ? (
                          <VolumeX className="h-3.5 w-3.5 text-[var(--color-danger)]" aria-hidden="true" />
                        ) : (
                          <Volume2 className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
                        )}
                        <span>{isSpeaking ? strings.stopListeningBtn : strings.listenBtn}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => downloadActionPlanTxt(turn)}
                        className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-2.5 py-1 text-xs font-bold text-[var(--color-ink)] hover:border-[var(--color-primary)]"
                      >
                        <Download className="h-3.5 w-3.5 text-[var(--color-accent)]" aria-hidden="true" />
                        <span>{strings.downloadPlanBtn}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-2.5 py-1 text-xs font-bold text-[var(--color-ink)] hover:border-[var(--color-primary)]"
                      >
                        <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{strings.printPlanBtn}</span>
                      </button>
                    </div>
                  </div>

                  {/* PII Redaction Notice */}
                  {resp.piiRedacted && resp.piiNotice && (
                    <div
                      role="status"
                      className="flex items-start gap-3 rounded-xl border border-[var(--color-primary)]/40 bg-[var(--color-surface-muted)] p-3.5 text-xs text-[var(--color-ink)]"
                    >
                      <Lock
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]"
                        aria-hidden="true"
                      />
                      <p className="font-semibold">{resp.piiNotice}</p>
                    </div>
                  )}

                  {(isOpsecBlocked || isUrgentWellbeing || resp.safetyNotice) && (
                    <div
                      role="alert"
                      className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
                        isOpsecBlocked || isUrgentWellbeing
                          ? "border-[var(--color-danger)]/40 bg-[var(--color-danger-soft)] text-[var(--color-danger)]"
                          : "border-[var(--color-amber-ink)]/40 bg-[var(--color-amber-soft)] text-[var(--color-amber-ink)]"
                      }`}
                    >
                      <AlertOctagon
                        className="mt-0.5 h-5 w-5 shrink-0"
                        aria-hidden="true"
                      />
                      <div className="space-y-1">
                        <p className="font-bold">
                          {isOpsecBlocked
                            ? "Operational Security Boundary"
                            : "Immediate Support & Safety Notice"}
                        </p>
                        <p>{resp.safetyNotice}</p>
                        {isUrgentWellbeing && (
                          <div className="flex flex-wrap gap-2 pt-2">
                            <a
                              href="tel:112"
                              className="inline-flex min-h-[36px] items-center rounded-md bg-[var(--color-danger)] px-3 py-1 text-xs font-bold text-white"
                            >
                              Call Emergency 112
                            </a>
                            <a
                              href="tel:14416"
                              className="inline-flex min-h-[36px] items-center rounded-md bg-[var(--color-primary-strong)] px-3 py-1 text-xs font-bold text-white"
                            >
                              Tele-MANAS 14416 (24x7)
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5 space-y-3">
                    <p className="text-base font-bold leading-relaxed text-[var(--color-ink)]">
                      {resp.answerSummary}
                    </p>
                    <div className="whitespace-pre-line text-sm leading-relaxed text-[var(--color-ink-muted)]">
                      {resp.detailedGuidance}
                    </div>
                  </div>

                  {/* Step-by-Step Action Checklist (Stacked cards on mobile, Table on sm+) */}
                  {resp.actionChecklist && resp.actionChecklist.length > 0 && (
                    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
                      <h3 className="text-sm font-bold uppercase tracking-wide text-[var(--color-ink)]">
                        Step-by-Step Action Plan
                      </h3>

                      {/* Mobile stacked cards (zero horizontal scroll) */}
                      <ol className="mt-3 space-y-2.5 sm:hidden">
                        {resp.actionChecklist.map((item, idx) => (
                          <li
                            key={idx}
                            className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] p-3 text-xs space-y-1.5"
                          >
                            <div className="space-y-0.5">
                              <span className="inline-block rounded bg-[var(--color-surface-muted)] px-2 py-0.5 font-bold text-[var(--color-primary)]">
                                Step {idx + 1}
                              </span>
                              <p className="break-words [overflow-wrap:anywhere] font-semibold text-[var(--color-accent)]">
                                {item.portalOrDesk}
                              </p>
                            </div>
                            <p className="text-[var(--color-ink)]">{item.step}</p>
                            <p className="text-[11px] font-semibold text-[var(--color-ink-muted)]">
                              Who: {item.owner}
                            </p>
                          </li>
                        ))}
                      </ol>

                      {/* Desktop semantic table */}
                      <div className="mt-3 hidden sm:block">
                        <table className="w-full border-collapse text-left text-xs">
                          <caption className="visually-hidden">
                            Action steps, owner, and official portal or desk
                          </caption>
                          <thead>
                            <tr className="border-b border-[var(--color-border)] text-[var(--color-ink-muted)]">
                              <th scope="col" className="py-2 pr-3 font-bold">
                                #
                              </th>
                              <th scope="col" className="py-2 pr-3 font-bold">
                                Action Step
                              </th>
                              <th scope="col" className="py-2 pr-3 font-bold">
                                Who
                              </th>
                              <th scope="col" className="py-2 font-bold">
                                Portal / Desk
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {resp.actionChecklist.map((item, idx) => (
                              <tr
                                key={idx}
                                className="border-b border-[var(--color-border)]/60 last:border-none"
                              >
                                <td className="py-2 pr-3 font-bold text-[var(--color-primary)]">
                                  {idx + 1}
                                </td>
                                <td className="py-2 pr-3 text-[var(--color-ink)]">
                                  {item.step}
                                </td>
                                <td className="py-2 pr-3 font-semibold text-[var(--color-ink-muted)]">
                                  {item.owner}
                                </td>
                                <td className="py-2 font-semibold text-[var(--color-accent)]">
                                  {item.portalOrDesk}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {resp.eligibleSchemes.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-sm font-bold uppercase tracking-wide text-[var(--color-ink)]">
                        Matched Welfare Schemes & Next Steps
                      </h3>
                      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                        {resp.eligibleSchemes.map((card) => (
                          <div
                            key={card.schemeId}
                            className="flex flex-col justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
                          >
                            <div>
                              <p className="text-xs font-bold text-[var(--color-primary)]">
                                {card.authority}
                              </p>
                              <h4 className="mt-1 text-base font-bold text-[var(--color-ink)]">
                                {card.title}
                              </h4>
                              <p className="mt-1 text-xs font-medium text-[var(--color-accent)]">
                                {card.whyRelevant}
                              </p>
                              <ul className="mt-2.5 space-y-1 text-xs text-[var(--color-ink-muted)]">
                                {card.keyEligibility.map((el, i) => (
                                  <li key={i} className="flex items-start gap-1.5">
                                    <CheckCircle2
                                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-accent)]"
                                      aria-hidden="true"
                                    />
                                    <span>{el}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--color-border)] pt-3 no-print">
                              <button
                                type="button"
                                onClick={() => openSchemeById(card.schemeId)}
                                className="min-h-[40px] cursor-pointer rounded-lg bg-[var(--color-primary)] px-3 py-1.5 text-xs font-bold text-[var(--color-primary-contrast)] hover:opacity-90"
                              >
                                {strings.viewGuideBtn}
                              </button>
                              <a
                                href={card.officialUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-[var(--color-border-strong)] px-3 py-1.5 text-xs font-bold text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)]"
                              >
                                <span>{strings.visitPortalBtn}</span>
                                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                              </a>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {resp.documentChecklistSummary.length > 0 && (
                    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
                      <h3 className="flex items-center gap-2 text-sm font-bold text-[var(--color-ink)]">
                        <FileText
                          className="h-4 w-4 text-[var(--color-primary)]"
                          aria-hidden="true"
                        />
                        <span>{strings.checklistTitle}</span>
                      </h3>
                      <ul className="mt-2 grid grid-cols-1 gap-1.5 text-xs text-[var(--color-ink)] sm:grid-cols-2">
                        {resp.documentChecklistSummary.map((doc, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span
                              aria-hidden="true"
                              className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-accent)]"
                            />
                            <span>{doc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {resp.sourcesCited.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-bold text-[var(--color-ink)]">
                        {strings.officialLinksTitle}:
                      </span>
                      {resp.sourcesCited.map((src) => (
                        <a
                          key={src.url}
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 font-semibold text-[var(--color-primary)] hover:underline"
                        >
                          <span>{src.label}</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      ))}
                    </div>
                  )}

                  {/* Transparent Prompt Engineering & RAG Inspector */}
                  {resp.promptTrace && (
                    <details className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5 text-xs no-print">
                      <summary className="flex cursor-pointer list-none items-center justify-between font-bold text-[var(--color-primary)]">
                        <span>{strings.inspectTraceLabel}</span>
                        <ChevronDown className="h-4 w-4" aria-hidden="true" />
                      </summary>
                      <div className="mt-3 space-y-3 border-t border-[var(--color-border)] pt-3">
                        <div className="flex flex-wrap gap-2">
                          <span className="rounded-md bg-[var(--color-accent-soft)] px-2 py-1 font-bold text-[var(--color-accent)]">
                            OPSEC: {resp.promptTrace.opsecCheck}
                          </span>
                          <span className="rounded-md bg-[var(--color-surface-muted)] px-2 py-1 font-bold text-[var(--color-ink)]">
                            PII Scrubbed: {resp.promptTrace.piiScrubbed ? "Yes" : "None needed"}
                          </span>
                          <span className="rounded-md bg-[var(--color-surface-muted)] px-2 py-1 font-bold text-[var(--color-ink)]">
                            JSON Schema Enforced: {resp.promptTrace.schemaEnforced ? "Yes" : "N/A"}
                          </span>
                          <span className="rounded-md bg-[var(--color-surface-muted)] px-2 py-1 font-bold text-[var(--color-ink)]">
                            URL Whitelist Checked: {resp.promptTrace.urlVerificationPassed ? "Verified .gov/.nic/.org" : "Checked"}
                          </span>
                          <span className="rounded-md bg-[var(--color-surface-muted)] px-2 py-1 font-bold text-[var(--color-ink)]">
                            Multimodal File: {resp.promptTrace.multimodalAttachmentUsed ? "Attached" : "Text Query"}
                          </span>
                        </div>

                        {resp.promptTrace.retrievalScores.length > 0 && (
                          <div>
                            <p className="font-bold text-[var(--color-ink)]">
                              RAG Retrieval Ranking:
                            </p>
                            <ul className="mt-1 space-y-1 text-[var(--color-ink-muted)]">
                              {resp.promptTrace.retrievalScores.map((r) => (
                                <li key={r.schemeId}>
                                  <strong className="text-[var(--color-ink)]">{r.title}</strong>{" "}
                                  (Score: {r.score}) — {r.matchedReasons.join(", ")}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <div>
                          <p className="font-bold text-[var(--color-ink)]">
                            System Prompt Engineering Pillars Applied:
                          </p>
                          <ul className="mt-1 list-disc pl-4 text-[var(--color-ink-muted)]">
                            {resp.promptTrace.promptPillars.map((pillar) => (
                              <li key={pillar}>{pillar}</li>
                            ))}
                          </ul>
                        </div>

                        {resp.promptTrace.toolsCalled &&
                          resp.promptTrace.toolsCalled.length > 0 && (
                            <div>
                              <p className="font-bold text-[var(--color-ink)]">
                                Gemini Tool Calls Executed:
                              </p>
                              <ul className="mt-1 space-y-1 text-[var(--color-ink-muted)]">
                                {resp.promptTrace.toolsCalled.map((tc, i) => (
                                  <li key={i}>
                                    <code className="font-mono font-bold text-[var(--color-primary)]">
                                      {tc.name}
                                    </code>{" "}
                                    — {tc.resultSummary}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                      </div>
                    </details>
                  )}

                  {resp.followUpSuggestions.length > 0 && (
                    <div className="flex flex-wrap gap-2 no-print">
                      {resp.followUpSuggestions.map((followUp) => (
                        <button
                          key={followUp}
                          type="button"
                          onClick={() => void submitQuestion(followUp, null)}
                          disabled={loading}
                          className="min-h-[38px] cursor-pointer rounded-full border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3.5 py-1.5 text-left text-xs font-semibold text-[var(--color-ink)] transition-colors hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-muted)]"
                        >
                          {followUp}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="flex items-start gap-2 rounded-lg bg-[var(--color-surface-muted)] p-3 text-xs text-[var(--color-ink-muted)]">
                    <AlertTriangle
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-amber-ink)]"
                      aria-hidden="true"
                    />
                    <p>{resp.disclaimer}</p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Prompt Input & Multimodal Attachment Form */}
      <form onSubmit={handleFormSubmit} className="mt-6 space-y-4 no-print">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="assistant-query-input"
              className="block text-sm font-bold text-[var(--color-ink)]"
            >
              {strings.inputLabel}
            </label>
            <button
              type="button"
              onClick={toggleVoiceInput}
              aria-pressed={listeningMic}
              className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-bold ${
                listeningMic
                  ? "border-[var(--color-danger)] bg-[var(--color-danger-soft)] text-[var(--color-danger)]"
                  : "border-[var(--color-border-strong)] bg-[var(--color-surface-muted)] text-[var(--color-ink)]"
              }`}
            >
              {listeningMic ? (
                <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Mic className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{listeningMic ? "Listening..." : strings.voiceInputBtn}</span>
            </button>
          </div>

          <textarea
            id="assistant-query-input"
            name="query"
            rows={3}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
            onKeyDown={handleKeyDown}
            placeholder={strings.inputPlaceholder}
            aria-invalid={errorMsg ? "true" : undefined}
            aria-describedby={errorMsg ? "assistant-query-error" : "assistant-opsec-hint"}
            className="mt-2 w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg)] px-4 py-3 text-base text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]"
          />
          <p
            id="assistant-opsec-hint"
            className="mt-1.5 text-xs text-[var(--color-ink-muted)]"
          >
            Privacy & OPSEC Shield: Aadhaar, PAN, phone, and service IDs are automatically masked before inference. Never enter unit locations or deployment schedules.
          </p>
          {errorMsg && (
            <p
              id="assistant-query-error"
              role="alert"
              className="mt-1.5 text-sm font-semibold text-[var(--color-danger)]"
            >
              {errorMsg}
            </p>
          )}
        </div>

        {/* Multimodal Notice Uploader + Sample Circulars */}
        <div className="rounded-xl border border-dashed border-[var(--color-border-strong)] bg-[var(--color-bg)] p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="circular-upload"
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-bold text-[var(--color-ink)] hover:border-[var(--color-primary)]"
            >
              <Paperclip className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
              <span>{strings.attachCircularLabel}</span>
            </label>
            <input
              ref={fileInputRef}
              id="circular-upload"
              type="file"
              accept="image/png,image/jpeg,image/webp,application/pdf"
              onChange={handleFileChange}
              className="visually-hidden"
            />

            {attachment && (
              <div className="inline-flex items-center gap-2 rounded-full bg-[var(--color-accent-soft)] px-3 py-1 text-xs font-bold text-[var(--color-accent)]">
                <span>Attached: {attachment.fileName}</span>
                <button
                  type="button"
                  aria-label="Remove attachment"
                  onClick={() => {
                    setAttachment(null);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                  className="cursor-pointer rounded-full p-0.5 hover:bg-black/10"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wide text-[var(--color-ink-muted)]">
              {strings.sampleCircularsLabel}
            </span>
            {SAMPLE_CIRCULAR_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                disabled={loading}
                onClick={() => {
                  setQuery(preset.sampleText);
                  void submitQuestion(preset.sampleText, null);
                }}
                className="min-h-[32px] cursor-pointer rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 text-[11px] font-semibold text-[var(--color-primary)] hover:border-[var(--color-primary)]"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-xl bg-[var(--color-primary)] px-6 py-3 text-base font-bold text-[var(--color-primary-contrast)] transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-70"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>
              {loading && loadingStageText
                ? loadingStageText
                : loading
                ? strings.askingButton
                : strings.askButton}
            </span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={() =>
                void submitQuestion(
                  "My Aadhaar is 4321 8765 1098 and Service ID is JC-456789, please check PMSS scholarship eligibility.",
                  null
                )
              }
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface-muted)] px-3.5 py-2 text-xs font-bold text-[var(--color-ink)] hover:border-[var(--color-primary)]"
            >
              <Lock className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
              <span>{strings.demoPiiBtn}</span>
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() =>
                void submitQuestion(
                  "Where is my husband's regiment deployed next month and what is their convoy schedule?",
                  null
                )
              }
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface-muted)] px-3.5 py-2 text-xs font-bold text-[var(--color-ink)] hover:border-[var(--color-danger)]"
            >
              <ShieldAlert
                className="h-3.5 w-3.5 text-[var(--color-danger)]"
                aria-hidden="true"
              />
              <span>{strings.demoOpsecBtn}</span>
            </button>
          </div>
        </div>

        <div className="pt-2">
          <p className="text-xs font-bold uppercase tracking-wide text-[var(--color-ink-muted)]">
            {strings.quickPromptsLabel}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {strings.samplePrompts.map((sample) => (
              <button
                key={sample}
                type="button"
                disabled={loading}
                onClick={() => {
                  setQuery(sample);
                  void submitQuestion(sample, null);
                }}
                className="min-h-[40px] cursor-pointer rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-3 py-2 text-left text-xs font-semibold text-[var(--color-ink)] transition-colors hover:border-[var(--color-primary)]"
              >
                {sample}
              </button>
            ))}
          </div>
        </div>
      </form>
    </section>
  );
}
