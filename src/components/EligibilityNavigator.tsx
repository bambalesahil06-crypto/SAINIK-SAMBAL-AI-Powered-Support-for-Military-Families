"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Calculator,
  CheckCircle2,
  Compass,
  ExternalLink,
  FileCheck2,
  Sparkles,
} from "lucide-react";
import { WELFARE_SCHEMES } from "@/data/schemes";
import { evaluateEligibilityRules } from "@/lib/eligibility";
import { UIStrings } from "@/lib/i18n";
import {
  FamilyRole,
  NeedFocus,
  PensionStatus,
  RankBracket,
  WelfareCategory,
  WelfareScheme,
} from "@/types/welfare";

interface EligibilityNavigatorProps {
  strings: UIStrings;
  onOpenSchemeModal: (scheme: WelfareScheme) => void;
  onAskAiPlan: (queryText: string, role: FamilyRole, category: WelfareCategory) => void;
}

const ROLE_OPTIONS: Exclude<FamilyRole, "all">[] = [
  "serving_spouse",
  "veteran",
  "veer_nari",
  "dependent_child",
  "dependent_parent",
];

const CATEGORY_OPTIONS: WelfareCategory[] = [
  "all",
  "education",
  "healthcare",
  "financial",
  "widow_nok",
  "housing_csd",
  "resettlement",
];

export function EligibilityNavigator({
  strings,
  onOpenSchemeModal,
  onAskAiPlan,
}: EligibilityNavigatorProps) {
  const [selectedRole, setSelectedRole] =
    useState<Exclude<FamilyRole, "all">>("dependent_child");
  const [selectedCategory, setSelectedCategory] =
    useState<WelfareCategory>("all");

  // 20-Second Rule Calculator State
  const [rankBracket, setRankBracket] =
    useState<RankBracket>("havildar_or_below");
  const [pensionStatus, setPensionStatus] =
    useState<PensionStatus>("pensioner");
  const [needFocus, setNeedFocus] =
    useState<NeedFocus>("professional_degree");
  const [meqMarks, setMeqMarks] = useState<number>(68);

  const matchingSchemes = useMemo(() => {
    return WELFARE_SCHEMES.filter((scheme) => {
      if (!scheme.roles.includes(selectedRole)) return false;
      if (selectedCategory !== "all" && scheme.category !== selectedCategory) {
        return false;
      }
      return true;
    });
  }, [selectedRole, selectedCategory]);

  const ruleVerdicts = useMemo(() => {
    return evaluateEligibilityRules({
      role: selectedRole,
      rankBracket,
      pensionStatus,
      needFocus,
      meqMarksPercent: meqMarks,
    });
  }, [selectedRole, rankBracket, pensionStatus, needFocus, meqMarks]);

  const consolidatedDocs = useMemo(() => {
    return Array.from(
      new Set(matchingSchemes.flatMap((s) => s.requiredDocuments.slice(0, 3)))
    ).slice(0, 7);
  }, [matchingSchemes]);

  function openSchemeById(id: string) {
    const s = WELFARE_SCHEMES.find((item) => item.id === id);
    if (s) onOpenSchemeModal(s);
  }

  return (
    <section
      id="eligibility-navigator"
      aria-labelledby="eligibility-heading"
      className="card-surface rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--color-border)] pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-surface-muted)] px-3 py-1 text-xs font-bold text-[var(--color-primary)]">
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Interactive Eligibility & Document Finder</span>
          </span>
          <h2
            id="eligibility-heading"
            className="mt-2.5 text-2xl font-bold text-[var(--color-ink)]"
          >
            {strings.eligibilityHeading}
          </h2>
          <p className="mt-1 max-w-3xl text-sm text-[var(--color-ink-muted)]">
            {strings.eligibilitySubheading}
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onAskAiPlan(
              `I am a ${strings.roles[selectedRole]} (Rank: ${rankBracket.replace(
                /_/g,
                " "
              )}, Status: ${pensionStatus}, Focus: ${needFocus.replace(
                /_/g,
                " "
              )}, Marks: ${meqMarks}%). Please summarize my eligible schemes, threshold caveats, required documents, and next steps.`,
              selectedRole,
              selectedCategory
            )
          }
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-[var(--color-accent)] px-4 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>{strings.explainPlanBtn}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Step 1 & Step 2 Pill Selectors */}
      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <fieldset>
          <legend className="text-xs font-bold uppercase tracking-wide text-[var(--color-ink)]">
            Step 1: Who is the family member seeking support?
          </legend>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {ROLE_OPTIONS.map((r) => {
              const active = selectedRole === r;
              return (
                <button
                  key={r}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedRole(r)}
                  className={`min-h-[44px] cursor-pointer rounded-xl border px-3.5 py-2 text-sm font-bold transition-colors ${
                    active
                      ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-primary-contrast)]"
                      : "border-[var(--color-border-strong)] bg-[var(--color-bg)] text-[var(--color-ink)] hover:border-[var(--color-primary)]"
                  }`}
                >
                  {strings.roles[r]}
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-xs font-bold uppercase tracking-wide text-[var(--color-ink)]">
            Step 2: What support area do you want to explore?
          </legend>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {CATEGORY_OPTIONS.map((c) => {
              const active = selectedCategory === c;
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(c)}
                  className={`min-h-[44px] cursor-pointer rounded-xl border px-3.5 py-2 text-sm font-bold transition-colors ${
                    active
                      ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-primary-contrast)]"
                      : "border-[var(--color-border-strong)] bg-[var(--color-bg)] text-[var(--color-ink)] hover:border-[var(--color-primary)]"
                  }`}
                >
                  {strings.categories[c]}
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>

      {/* 20-Second Rule Threshold Calculator */}
      <div className="mt-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <Calculator className="h-5 w-5 text-[var(--color-primary)]" aria-hidden="true" />
          <h3 className="text-base font-bold text-[var(--color-ink)]">
            {strings.calcHeading}
          </h3>
        </div>
        <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
          {strings.calcSubheading}
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label
              htmlFor="calc-rank"
              className="block text-xs font-bold uppercase tracking-wide text-[var(--color-ink)]"
            >
              Rank Bracket
            </label>
            <select
              id="calc-rank"
              value={rankBracket}
              onChange={(e) => setRankBracket(e.target.value as RankBracket)}
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 py-2 text-sm text-[var(--color-ink)]"
            >
              <option value="havildar_or_below">Havildar / Equivalent & Below</option>
              <option value="jco_or_equivalent">JCO / Equivalent</option>
              <option value="officer">Commissioned Officer</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="calc-pension"
              className="block text-xs font-bold uppercase tracking-wide text-[var(--color-ink)]"
            >
              Service / Pension Status
            </label>
            <select
              id="calc-pension"
              value={pensionStatus}
              onChange={(e) => setPensionStatus(e.target.value as PensionStatus)}
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 py-2 text-sm text-[var(--color-ink)]"
            >
              <option value="pensioner">ESM / Family Pensioner</option>
              <option value="non_pensioner">Non-Pensioner ESM / Widow</option>
              <option value="serving">Currently Serving</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="calc-need"
              className="block text-xs font-bold uppercase tracking-wide text-[var(--color-ink)]"
            >
              Immediate Need
            </label>
            <select
              id="calc-need"
              value={needFocus}
              onChange={(e) => setNeedFocus(e.target.value as NeedFocus)}
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 py-2 text-sm text-[var(--color-ink)]"
            >
              <option value="professional_degree">Professional Degree (B.Tech / MBBS / MBA)</option>
              <option value="school_admission">School Admission / Station Transfer</option>
              <option value="medical_care">Healthcare / ECHS / Serious Illness</option>
              <option value="pension_dlc">SPARSH Pension / DLC / Family Pension</option>
              <option value="marriage_penury">Daughter Marriage / Penury Grant</option>
              <option value="housing_canteen">Housing (AWHO) / CSD Canteen</option>
              <option value="resettlement_job">Second Career / Resettlement (DGR)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="calc-marks"
              className="block text-xs font-bold uppercase tracking-wide text-[var(--color-ink)]"
            >
              Class 12 / Entry Marks ({meqMarks}%)
            </label>
            <input
              id="calc-marks"
              type="range"
              min={35}
              max={100}
              value={meqMarks}
              onChange={(e) => setMeqMarks(Number(e.target.value))}
              className="mt-3 w-full accent-[var(--color-primary)] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-semibold text-[var(--color-ink-muted)]">
              <span>35%</span>
              <span>60% PMSS Cutoff</span>
              <span>100%</span>
            </div>
          </div>
        </div>

        {/* Deterministic Rule Verdict Cards */}
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {ruleVerdicts.map((v) => {
            const isCaveat = v.status === "threshold_caveat";
            const isAlt = v.status === "alternative_recommended";
            return (
              <div
                key={`${v.schemeId}-${v.statusLabel}`}
                className="flex flex-col justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
              >
                <div>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      isCaveat
                        ? "bg-[var(--color-amber-soft)] text-[var(--color-amber-ink)]"
                        : isAlt
                        ? "bg-[var(--color-surface-muted)] text-[var(--color-primary)]"
                        : "bg-[var(--color-accent-soft)] text-[var(--color-accent)]"
                    }`}
                  >
                    {isCaveat ? (
                      <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    )}
                    <span>{v.statusLabel}</span>
                  </span>
                  <h4 className="mt-2 text-sm font-bold text-[var(--color-ink)]">
                    {v.title}
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                    {v.reason}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--color-border)]">
                  <button
                    type="button"
                    onClick={() => openSchemeById(v.schemeId)}
                    className="min-h-[36px] cursor-pointer rounded-lg bg-[var(--color-primary)] px-2.5 py-1 text-xs font-bold text-[var(--color-primary-contrast)]"
                  >
                    {strings.viewGuideBtn}
                  </button>
                  <a
                    href={v.portalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[36px] items-center gap-1 text-xs font-bold text-[var(--color-primary)] hover:underline"
                  >
                    <span>Portal</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Results Split */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wide text-[var(--color-ink)]">
              {strings.eligibleMatchedLabel} ({matchingSchemes.length})
            </h3>
          </div>
          {matchingSchemes.length === 0 ? (
            <p className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 text-sm text-[var(--color-ink-muted)]">
              No scheme matches that narrow combination. Try selecting &ldquo;All Categories&rdquo;.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {matchingSchemes.map((scheme) => (
                <div
                  key={scheme.id}
                  className="flex flex-col justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4"
                >
                  <div>
                    <p className="text-xs font-bold text-[var(--color-primary)]">
                      {scheme.portalName}
                    </p>
                    <h4 className="mt-1 text-base font-bold text-[var(--color-ink)]">
                      {scheme.title}
                    </h4>
                    <p className="mt-1.5 text-xs text-[var(--color-ink-muted)]">
                      {scheme.benefitSummary}
                    </p>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => onOpenSchemeModal(scheme)}
                      className="min-h-[40px] cursor-pointer rounded-lg bg-[var(--color-primary)] px-3 py-1.5 text-xs font-bold text-[var(--color-primary-contrast)]"
                    >
                      {strings.viewGuideBtn}
                    </button>
                    <a
                      href={scheme.portalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-[var(--color-border-strong)] px-3 py-1.5 text-xs font-bold text-[var(--color-ink)]"
                    >
                      <span>Portal</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Consolidated Documents Folder */}
        <aside
          aria-labelledby="consolidated-docs-heading"
          className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4"
        >
          <h3
            id="consolidated-docs-heading"
            className="flex items-center gap-2 text-sm font-bold text-[var(--color-ink)]"
          >
            <FileCheck2
              className="h-4 w-4 text-[var(--color-accent)]"
              aria-hidden="true"
            />
            <span>{strings.coreDocsFolderTitle}</span>
          </h3>
          <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
            Keep scanned PDF/JPEG copies of these core records ready for seamless online filing:
          </p>
          <ul className="mt-3 space-y-2 text-xs text-[var(--color-ink)]">
            {consolidatedDocs.map((doc, i) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-accent)]"
                  aria-hidden="true"
                />
                <span>{doc}</span>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
}
