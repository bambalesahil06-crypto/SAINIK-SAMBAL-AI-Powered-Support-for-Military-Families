"use client";

import { useEffect, useRef } from "react";
import { CheckCircle2, Cpu, FileJson, Layers, Lock, ShieldCheck, X } from "lucide-react";

interface PromptArchitectureDialogProps {
  open: boolean;
  onClose: () => void;
}

const PIPELINE_STEPS = [
  {
    title: "1. Pre-Inference PII & OPSEC Firewall",
    desc: "Masks Aadhaar, PAN, phone, and service numbers before AI processing; blocks deployment locations, convoy routes, and operational queries.",
    icon: Lock,
  },
  {
    title: "2. Multilingual Profile-Aware RAG Retriever",
    desc: "Scores 14 verified defence welfare guides across English & Indian language keywords, family role, service branch, and support category.",
    icon: Layers,
  },
  {
    title: "3. Gemini 3.8 Flash Interactions + Tool Calling Loop",
    desc: "Uses @google/genai client.interactions.create with system_instruction, image/PDF circular attachments, function tools (search_welfare_schemes, check_grant_eligibility_rules), and stateful previous_interaction_id.",
    icon: Cpu,
  },
  {
    title: "4. Strict Structured JSON + Streaming Verification Gate",
    desc: "Streams live NDJSON pipeline progress, enforces response_format JSON schema via Zod, and checks every cited link against verified .gov.in / .nic.in / .org.in portals.",
    icon: FileJson,
  },
  {
    title: "5. Offline Grounded RAG Fallback & Accessibility",
    desc: "Works deterministically without an API key (transparently labeled), plus Web Speech voice dictation, read-aloud, and printable ZSB checklists.",
    icon: ShieldCheck,
  },
];

export function PromptArchitectureDialog({
  open,
  onClose,
}: PromptArchitectureDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="prompt-arch-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="w-full"
    >
      {open && (
        <div className="flex flex-col max-h-[90dvh]">
          <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-primary)]">
                Hack2Skill PromptWars Engineering Blueprint
              </p>
              <h1
                id="prompt-arch-title"
                className="mt-1 text-lg font-bold text-[var(--color-ink)]"
              >
                SAINIK SAMBAL AI, Prompting & Grounding Architecture
              </h1>
            </div>
            <button
              type="button"
              onClick={onClose}
              autoFocus
              aria-label="Close prompt architecture modal"
              className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-muted)] text-[var(--color-ink)]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="overflow-y-auto px-6 py-5 space-y-6">
            <div className="space-y-3">
              {PIPELINE_STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.title}
                    className="flex items-start gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary-strong)] text-white">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div>
                      <h2 className="text-sm font-bold text-[var(--color-ink)]">
                        {step.title}
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4">
              <h2 className="text-sm font-bold text-[var(--color-ink)]">
                Core System Prompt Constraints Enforced on Every Turn
              </h2>
              <ul className="mt-2.5 space-y-1.5 text-xs text-[var(--color-ink)]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
                  <span><strong>Grounding Only:</strong> Cite only retrieved KSB/ECHS/SPARSH/DESW/DGR facts, amounts, and helplines.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
                  <span><strong>Multimodal Circular Reader:</strong> Parses uploaded PNG/JPG/PDF notices into missing document actions.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
                  <span><strong>Strict OPSEC & Privacy Boundary:</strong> Never accepts deployment schedules, unit locations, or raw PII.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
                  <span><strong>Native Multilingual Output:</strong> Responds in EN, HI, PA, MR, TA, TE, or BN with simple everyday language.</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex justify-end border-t border-[var(--color-border)] px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] cursor-pointer rounded-lg bg-[var(--color-primary)] px-5 py-2 text-sm font-bold text-[var(--color-primary-contrast)]"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
