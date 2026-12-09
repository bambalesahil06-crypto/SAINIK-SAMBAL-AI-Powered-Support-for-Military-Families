"use client";

import { useEffect, useRef, useState } from "react";
import { KeyRound, ShieldCheck, Sparkles, X } from "lucide-react";

interface ApiKeyDialogProps {
  open: boolean;
  onClose: () => void;
  serverConfigured: boolean;
  sessionApiKey: string;
  onSaveSessionApiKey: (key: string) => void;
  preferFallback: boolean;
  onTogglePreferFallback: (val: boolean) => void;
}

function ApiKeyDialogForm({
  onClose,
  serverConfigured,
  sessionApiKey,
  onSaveSessionApiKey,
  preferFallback,
  onTogglePreferFallback,
}: Omit<ApiKeyDialogProps, "open">) {
  const [draftKey, setDraftKey] = useState(sessionApiKey);
  const [draftFallback, setDraftFallback] = useState(preferFallback);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    onSaveSessionApiKey(draftKey.trim());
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
            Gemini AI Engine Configuration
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
                ? "GEMINI_API_KEY configured on server"
                : "No server GEMINI_API_KEY detected"}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-[var(--color-ink-muted)]">
            When a Gemini API key is active, queries invoke{" "}
            <code className="font-mono font-bold">gemini-3.8-flash</code> via{" "}
            <code className="font-mono">@google/genai</code> Interactions API
            with structured JSON grounding. Otherwise, the Verified Local RAG
            Retrieval engine provides deterministic grounded guidance.
          </p>
        </div>

        <div>
          <label
            htmlFor="gemini-session-key"
            className="flex items-center gap-2 text-sm font-bold text-[var(--color-ink)]"
          >
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            <span>Optional Session Gemini API Key (for live demo)</span>
          </label>
          <p
            id="gemini-key-hint"
            className="mt-1 text-xs text-[var(--color-ink-muted)]"
          >
            Kept strictly in browser tab memory/sessionStorage for this demo
            session and sent only to your local Next.js{" "}
            <code className="font-mono">/api/assist</code> handler. Never saved
            on disk.
          </p>
          <input
            id="gemini-session-key"
            type="password"
            value={draftKey}
            onChange={(e) => setDraftKey(e.target.value)}
            aria-describedby="gemini-key-hint"
            autoComplete="off"
            spellCheck={false}
            placeholder={
              serverConfigured
                ? "Server key already active (leave blank unless overriding)"
                : "Paste AIza... key to enable live Gemini 3.8 Flash"
            }
            className="mt-2 min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-bg)] px-3 py-2 text-sm text-[var(--color-ink)]"
          />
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
              Use Offline Grounded Retrieval Fallback Mode
            </label>
            <p className="text-xs text-[var(--color-ink-muted)]">
              Demonstrates deterministic RAG retrieval, OPSEC guardrails, and
              verified source linking without making external Gemini API calls.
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
          Apply Settings
        </button>
      </div>
    </form>
  );
}

export function ApiKeyDialog({
  open,
  onClose,
  serverConfigured,
  sessionApiKey,
  onSaveSessionApiKey,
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
          sessionApiKey={sessionApiKey}
          onSaveSessionApiKey={onSaveSessionApiKey}
          preferFallback={preferFallback}
          onTogglePreferFallback={onTogglePreferFallback}
        />
      )}
    </dialog>
  );
}
