"use client";

import { useEffect, useRef, useState } from "react";
import { Lock, ShieldCheck, Sparkles, X } from "lucide-react";

interface ApiKeyDialogProps {
  open: boolean;
  onClose: () => void;
  serverConfigured: boolean;
  activeModel: string;
  preferFallback: boolean;
  onTogglePreferFallback: (val: boolean) => void;
}

function ApiKeyDialogForm({
  onClose,
  serverConfigured,
  activeModel,
  preferFallback,
  onTogglePreferFallback,
}: Omit<ApiKeyDialogProps, "open">) {
  const [draftFallback, setDraftFallback] = useState(preferFallback);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    onTogglePreferFallback(draftFallback);
    onClose();
  }

  return (
    <form onSubmit={handleSave} className="flex flex-col">
      <div className="flex items-start justify-between gap-4 border-b border-[var(--color-border)] px-6 py-4">
        <div className="flex items-center gap-2.5">
          <Sparkles
            className="h-5 w-5 text-[var(--color-primary)]"
            aria-hidden="true"
          />
          <h1
            id="api-settings-title"
            className="text-lg font-bold text-[var(--color-ink)]"
          >
            AI Engine Mode & Server Security
          </h1>
        </div>
        <button
          type="button"
          onClick={onClose}
          autoFocus
          aria-label="Close settings dialog"
          className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-muted)] text-[var(--color-ink)]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="space-y-5 px-6 py-5">
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4 text-sm">
          <div className="flex items-center gap-2 font-bold text-[var(--color-ink)]">
            <ShieldCheck
              className="h-4 w-4 text-[var(--color-accent)]"
              aria-hidden="true"
            />
            <span>
              Server Environment Status:{" "}
              {serverConfigured
                ? `GEMINI_API_KEY configured (${activeModel})`
                : "Offline Grounded RAG Mode (no server GEMINI_API_KEY set)"}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-[var(--color-ink-muted)]">
            When configured on the server, queries invoke{" "}
            <code className="font-mono font-bold">{activeModel}</code> via{" "}
            <code className="font-mono">@google/genai</code> Interactions API
            with tool calling and structured JSON grounding. Otherwise, the
            Verified Local RAG Retrieval engine handles all welfare queries
            deterministically.
          </p>
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3.5 text-xs text-[var(--color-ink-muted)]">
          <Lock
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]"
            aria-hidden="true"
          />
          <p>
            <strong className="text-[var(--color-ink)]">
              Server-Side Secret Policy:
            </strong>{" "}
            API keys are read strictly from server environment variables or
            Google Cloud Secret Manager (<code className="font-mono">GEMINI_API_KEY</code>)
            and are never accepted from browser headers or stored in client storage.
          </p>
        </div>

        <div className="flex items-start gap-3 rounded-lg border border-[var(--color-border)] p-3.5">
          <input
            id="prefer-fallback-toggle"
            type="checkbox"
            checked={draftFallback}
            onChange={(e) => setDraftFallback(e.target.checked)}
            className="mt-1 h-5 w-5 cursor-pointer accent-[var(--color-primary)]"
          />
          <div>
            <label
              htmlFor="prefer-fallback-toggle"
              className="cursor-pointer text-sm font-bold text-[var(--color-ink)]"
            >
              Force Offline Grounded Retrieval Mode
            </label>
            <p className="text-xs text-[var(--color-ink-muted)]">
              Demonstrates deterministic RAG retrieval, PII masking, and OPSEC
              guardrails without making external Gemini API calls.
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-[var(--color-border)] px-6 py-4">
        <button
          type="button"
          onClick={onClose}
          className="min-h-[44px] cursor-pointer rounded-lg border border-[var(--color-border-strong)] px-4 py-2 text-sm font-bold text-[var(--color-ink)]"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="min-h-[44px] cursor-pointer rounded-lg bg-[var(--color-primary)] px-5 py-2 text-sm font-bold text-[var(--color-primary-contrast)]"
        >
          Apply Mode
        </button>
      </div>
    </form>
  );
}

export function ApiKeyDialog({
  open,
  onClose,
  serverConfigured,
  activeModel,
  preferFallback,
  onTogglePreferFallback,
}: ApiKeyDialogProps) {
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
      aria-labelledby="api-settings-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="w-full"
    >
      {open && (
        <ApiKeyDialogForm
          key="api-form"
          onClose={onClose}
          serverConfigured={serverConfigured}
          activeModel={activeModel}
          preferFallback={preferFallback}
          onTogglePreferFallback={onTogglePreferFallback}
        />
      )}
    </dialog>
  );
}
