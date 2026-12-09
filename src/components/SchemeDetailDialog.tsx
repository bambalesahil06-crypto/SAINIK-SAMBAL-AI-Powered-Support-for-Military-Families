"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  ListChecks,
  Phone,
  ShieldCheck,
  X,
} from "lucide-react";
import { WelfareScheme } from "@/types/welfare";

interface SchemeDetailDialogProps {
  scheme: WelfareScheme | null;
  onClose: () => void;
  closeLabel: string;
}

function SchemeDetailContent({
  scheme,
  onClose,
  closeLabel,
}: {
  scheme: WelfareScheme;
  onClose: () => void;
  closeLabel: string;
}) {
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({});

  const totalDocs = scheme.requiredDocuments.length;
  const completedDocs = scheme.requiredDocuments.filter(
    (_, idx) => checkedDocs[`doc-${idx}`]
  ).length;

  return (
    <div className="flex flex-col max-h-[90dvh]">
      {/* Sticky Dialog Header */}
      <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-primary)]">
            {scheme.authority}
          </p>
          <h1
            id="scheme-dialog-title"
            className="mt-1 text-xl font-bold leading-snug text-[var(--color-ink)]"
          >
            {scheme.title}
          </h1>
          <p className="text-sm text-[var(--color-ink-muted)]" lang="hi">
            {scheme.titleHi}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          autoFocus
          aria-label={closeLabel}
          className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-muted)] text-[var(--color-ink)] transition-colors hover:border-[var(--color-primary)]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Dialog Body */}
      <div className="overflow-y-auto px-6 py-5 space-y-6">
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4">
          <div className="flex items-start gap-3">
            <ShieldCheck
              className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-accent)]"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wide text-[var(--color-ink)]">
                Key Benefit & Coverage
              </h2>
              <p className="mt-1 text-base text-[var(--color-ink)]">
                {scheme.benefitSummary}
              </p>
            </div>
          </div>
        </div>

        <section aria-labelledby="dlg-eligibility">
          <h2
            id="dlg-eligibility"
            className="flex items-center gap-2 text-base font-bold text-[var(--color-ink)]"
          >
            <CheckCircle2
              className="h-5 w-5 text-[var(--color-primary)]"
              aria-hidden="true"
            />
            Eligibility Requirements
          </h2>
          <ul className="mt-2.5 space-y-2 text-sm text-[var(--color-ink)]">
            {scheme.eligibilityCriteria.map((item, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[var(--color-primary)]"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="dlg-docs"
          className="rounded-xl border border-[var(--color-border)] p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="dlg-docs"
              className="flex items-center gap-2 text-base font-bold text-[var(--color-ink)]"
            >
              <FileCheck2
                className="h-5 w-5 text-[var(--color-accent)]"
                aria-hidden="true"
              />
              Interactive Document Preparation Checklist
            </h2>
            <span className="rounded-full bg-[var(--color-accent-soft)] px-3 py-1 text-xs font-bold text-[var(--color-accent)]">
              {completedDocs} / {totalDocs} Ready
            </span>
          </div>
          <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
            Tick documents you already have handy before visiting the official portal or Zila Sainik Board.
          </p>
          <div className="mt-3 space-y-2.5">
            {scheme.requiredDocuments.map((doc, idx) => {
              const id = `scheme-doc-${scheme.id}-${idx}`;
              const checked = Boolean(checkedDocs[`doc-${idx}`]);
              return (
                <div
                  key={id}
                  className="flex items-start gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2.5"
                >
                  <input
                    id={id}
                    type="checkbox"
                    checked={checked}
                    onChange={(e) =>
                      setCheckedDocs((prev) => ({
                        ...prev,
                        [`doc-${idx}`]: e.target.checked,
                      }))
                    }
                    className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-[var(--color-accent)]"
                  />
                  <label
                    htmlFor={id}
                    className={`cursor-pointer text-sm ${
                      checked
                        ? "line-through text-[var(--color-ink-muted)]"
                        : "text-[var(--color-ink)]"
                    }`}
                  >
                    {doc}
                  </label>
                </div>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="dlg-steps">
          <h2
            id="dlg-steps"
            className="flex items-center gap-2 text-base font-bold text-[var(--color-ink)]"
          >
            <ListChecks
              className="h-5 w-5 text-[var(--color-primary)]"
              aria-hidden="true"
            />
            Step-by-Step Application Process
          </h2>
          <ol className="mt-3 space-y-2.5">
            {scheme.stepByStepProcess.map((step, idx) => (
              <li key={idx} className="flex items-start gap-3 text-sm">
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary)] text-xs font-bold text-[var(--color-primary-contrast)]">
                  {idx + 1}
                </span>
                <span className="pt-0.5 text-[var(--color-ink)]">{step}</span>
              </li>
            ))}
          </ol>
        </section>

        <div className="flex items-start gap-3 rounded-xl border border-[var(--color-amber-ink)]/30 bg-[var(--color-amber-soft)] p-4 text-sm text-[var(--color-amber-ink)]">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <p>{scheme.importantNotes}</p>
        </div>
      </div>

      {/* Sticky Footer */}
      <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-4">
        <div className="flex items-center gap-2 text-sm text-[var(--color-ink-muted)]">
          <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Helpline: {scheme.helpline}</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] cursor-pointer rounded-lg border border-[var(--color-border-strong)] px-4 py-2 text-sm font-bold text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)]"
          >
            {closeLabel}
          </button>
          <a
            href={scheme.portalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-bold text-[var(--color-primary-contrast)] transition-opacity hover:opacity-90"
          >
            <span>Open Official Portal</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}

export function SchemeDetailDialog({
  scheme,
  onClose,
  closeLabel,
}: SchemeDetailDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (scheme) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [scheme]);

  function handlePointerDown(e: React.PointerEvent<HTMLDialogElement>) {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const rect = dialog.getBoundingClientRect();
    const clickedOutside =
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom;
    if (clickedOutside) {
      onClose();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="scheme-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onPointerDown={handlePointerDown}
      className="w-full"
    >
      {scheme && (
        <SchemeDetailContent
          key={scheme.id}
          scheme={scheme}
          onClose={onClose}
          closeLabel={closeLabel}
        />
      )}
    </dialog>
  );
}
