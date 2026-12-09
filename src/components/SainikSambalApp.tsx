"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Briefcase,
  Building2,
  Cpu,
  ExternalLink,
  Globe,
  HeartPulse,
  Home as HomeIcon,
  KeyRound,
  Landmark,
  Moon,
  Phone,
  Search,
  Shield,
  ShieldCheck,
  Sun,
  Users,
} from "lucide-react";
import { TRUSTED_PORTALS, WELFARE_SCHEMES } from "@/data/schemes";
import { getUIStrings, LANGUAGE_OPTIONS } from "@/lib/i18n";
import { OFFICIAL_AUTHORITY_DISCLAIMER } from "@/lib/safety";
import {
  FamilyRole,
  LanguageCode,
  ServiceBranch,
  WelfareCategory,
  WelfareScheme,
} from "@/types/welfare";
import { ApiKeyDialog } from "./ApiKeyDialog";
import { AssistantPanel } from "./AssistantPanel";
import { EligibilityNavigator } from "./EligibilityNavigator";
import { LifeEventsStrip } from "./LifeEventsStrip";
import { PromptArchitectureDialog } from "./PromptArchitectureDialog";
import { SchemeDetailDialog } from "./SchemeDetailDialog";

function getCategoryIcon(category: WelfareScheme["category"]) {
  switch (category) {
    case "education":
      return <BookOpen className="h-4 w-4" aria-hidden="true" />;
    case "healthcare":
      return <HeartPulse className="h-4 w-4" aria-hidden="true" />;
    case "financial":
      return <Landmark className="h-4 w-4" aria-hidden="true" />;
    case "widow_nok":
      return <Users className="h-4 w-4" aria-hidden="true" />;
    case "housing_csd":
      return <HomeIcon className="h-4 w-4" aria-hidden="true" />;
    case "resettlement":
      return <Briefcase className="h-4 w-4" aria-hidden="true" />;
  }
}

export function SainikSambalApp() {
  const [language, setLanguage] = useState<LanguageCode>("en");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [role, setRole] = useState<FamilyRole>("all");
  const [branch, setBranch] = useState<ServiceBranch>("tri_service");
  const [category, setCategory] = useState<WelfareCategory>("all");

  const [dirSearch, setDirSearch] = useState("");
  const [dirCategory, setDirCategory] = useState<WelfareCategory>("all");

  const [selectedScheme, setSelectedScheme] = useState<WelfareScheme | null>(null);
  const [apiModalOpen, setApiModalOpen] = useState(false);
  const [archModalOpen, setArchModalOpen] = useState(false);
  const [serverConfigured, setServerConfigured] = useState(false);
  const [sessionApiKey, setSessionApiKey] = useState("");
  const [preferFallback, setPreferFallback] = useState(false);

  const [externalQueryTrigger, setExternalQueryTrigger] = useState<{
    text: string;
    seq: number;
  } | null>(null);

  const strings = getUIStrings(language);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    let active = true;

    fetch("/api/health")
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        const savedKey =
          sessionStorage.getItem("sainik_sambal_gemini_key") || "";
        if (savedKey) setSessionApiKey(savedKey);
        if (typeof data.geminiServerConfigured === "boolean") {
          setServerConfigured(data.geminiServerConfigured);
        }
      })
      .catch(() => {
        // Non-fatal if health check fails during hydration
      });

    return () => {
      active = false;
    };
  }, []);

  function handleSaveSessionKey(key: string) {
    setSessionApiKey(key);
    if (key) {
      sessionStorage.setItem("sainik_sambal_gemini_key", key);
    } else {
      sessionStorage.removeItem("sainik_sambal_gemini_key");
    }
  }

  const filteredSchemes = useMemo(() => {
    const q = dirSearch.trim().toLowerCase();
    return WELFARE_SCHEMES.filter((scheme) => {
      if (dirCategory !== "all" && scheme.category !== dirCategory) return false;
      if (q) {
        const text = [
          scheme.title,
          scheme.titleHi,
          scheme.authority,
          scheme.shortSummary,
          scheme.benefitSummary,
          ...scheme.keywords,
        ]
          .join(" ")
          .toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [dirSearch, dirCategory]);

  function handleAskAiPlan(
    queryText: string,
    planRole: FamilyRole,
    planCategory: WelfareCategory,
    planBranch: ServiceBranch = "tri_service"
  ) {
    setRole(planRole);
    setCategory(planCategory);
    setBranch(planBranch);
    setExternalQueryTrigger((prev) => ({
      text: queryText,
      seq: (prev?.seq ?? 0) + 1,
    }));
    document.getElementById("ai-assistant")?.scrollIntoView({ behavior: "smooth" });
  }

  const liveAiActive =
    (Boolean(sessionApiKey) || serverConfigured) && !preferFallback;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Civic Safety & Accessibility Utility Bar */}
      <div className="border-b border-[var(--color-border)] bg-[var(--color-primary-strong)] text-white no-print">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2 text-xs sm:px-6">
          <div className="flex items-center gap-2 font-semibold">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
            <span>{strings.opsecBadge}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Language Selector */}
            <div className="flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5 text-blue-200" aria-hidden="true" />
              <label htmlFor="language-select" className="visually-hidden">
                Select language
              </label>
              <select
                id="language-select"
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                className="min-h-[36px] cursor-pointer rounded-md border border-white/25 bg-white/10 px-2.5 py-1 text-xs font-bold text-white"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option
                    key={opt.code}
                    value={opt.code}
                    className="bg-slate-900 text-white"
                  >
                    {opt.nativeLabel} ({opt.englishLabel})
                  </option>
                ))}
              </select>
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
              aria-pressed={theme === "dark"}
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md border border-white/25 bg-white/10 px-2.5 py-1 text-xs font-bold text-white hover:bg-white/20"
            >
              {theme === "light" ? (
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{theme === "light" ? "Dark" : "Light"}</span>
            </button>

            {/* Prompt Architecture Button */}
            <button
              type="button"
              onClick={() => setArchModalOpen(true)}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md border border-white/25 bg-white/10 px-2.5 py-1 text-xs font-bold text-white hover:bg-white/20"
            >
              <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{strings.architectureBtn}</span>
            </button>

            {/* AI Engine / API Key Modal Button */}
            <button
              type="button"
              onClick={() => setApiModalOpen(true)}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md border border-white/25 bg-white/15 px-2.5 py-1 text-xs font-bold text-white hover:bg-white/25"
            >
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {strings.geminiSettingsBtn}:{" "}
                {liveAiActive ? "Gemini Live" : "Local RAG"}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Header & Navigation */}
      <header className="sticky top-0 z-30 border-b border-[var(--color-border)] bg-[var(--color-surface)]/95 backdrop-blur no-print">
        <a href="#main-heading" className="skip-link">
          {strings.skipToContent}
        </a>

        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-strong)] text-white shadow-sm">
              <Shield className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-lg font-bold leading-tight tracking-tight text-[var(--color-ink)]">
                {strings.brandTitle}
              </p>
              <p className="text-xs text-[var(--color-ink-muted)]">
                {strings.brandSubtitle}
              </p>
            </div>
          </div>

          <nav aria-label="Primary" className="flex flex-wrap items-center gap-1.5">
            <a
              href="#life-journeys"
              className="inline-flex min-h-[44px] items-center rounded-lg px-3 py-2 text-sm font-bold text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)]"
            >
              {strings.navLifeEvents}
            </a>
            <a
              href="#ai-assistant"
              className="inline-flex min-h-[44px] items-center rounded-lg px-3 py-2 text-sm font-bold text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)]"
            >
              {strings.navAssistant}
            </a>
            <a
              href="#eligibility-navigator"
              className="inline-flex min-h-[44px] items-center rounded-lg px-3 py-2 text-sm font-bold text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)]"
            >
              {strings.navEligibility}
            </a>
            <a
              href="#schemes-directory"
              className="inline-flex min-h-[44px] items-center rounded-lg px-3 py-2 text-sm font-bold text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)]"
            >
              {strings.navSchemes}
            </a>
            <a
              href="#official-portals"
              className="inline-flex min-h-[44px] items-center rounded-lg px-3 py-2 text-sm font-bold text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)]"
            >
              {strings.navPortals}
            </a>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-10 px-4 py-8 sm:px-6">
        {/* Hero Banner */}
        <section
          aria-labelledby="main-heading"
          className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-sm sm:p-10 no-print"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-[var(--color-accent-soft)] px-3.5 py-1 text-xs font-bold text-[var(--color-accent)]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>
                  Indian Armed Forces Civilian Family Welfare Gateway • KSB / DESW / ECHS / SPARSH
                </span>
              </div>

              <h1
                id="main-heading"
                tabIndex={-1}
                className="text-3xl font-bold leading-tight tracking-tight text-[var(--color-ink)] sm:text-4xl"
              >
                {strings.heroTitle}
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-[var(--color-ink-muted)] sm:text-lg">
                {strings.heroLead}
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href="#ai-assistant"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[var(--color-primary)] px-6 py-3 text-base font-bold text-[var(--color-primary-contrast)] transition-opacity hover:opacity-90"
                >
                  {strings.heroPrimaryCta}
                </a>
                <a
                  href="#eligibility-navigator"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface-muted)] px-6 py-3 text-base font-bold text-[var(--color-ink)] hover:border-[var(--color-primary)]"
                >
                  {strings.heroSecondaryCta}
                </a>
              </div>
            </div>

            <div className="lg:col-span-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
                <p className="text-2xl font-bold text-[var(--color-primary)]">
                  {WELFARE_SCHEMES.length}
                </p>
                <p className="mt-1 text-xs font-bold text-[var(--color-ink)]">
                  {strings.heroMetrics.schemesLabel}
                </p>
                <p className="text-xs text-[var(--color-ink-muted)]">
                  {strings.heroMetrics.schemesSub}
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
                <p className="text-2xl font-bold text-[var(--color-accent)]">
                  {TRUSTED_PORTALS.length}
                </p>
                <p className="mt-1 text-xs font-bold text-[var(--color-ink)]">
                  {strings.heroMetrics.portalsLabel}
                </p>
                <p className="text-xs text-[var(--color-ink-muted)]">
                  {strings.heroMetrics.portalsSub}
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
                <p className="text-2xl font-bold text-[var(--color-primary)]">
                  7
                </p>
                <p className="mt-1 text-xs font-bold text-[var(--color-ink)]">
                  {strings.heroMetrics.langLabel}
                </p>
                <p className="text-xs text-[var(--color-ink-muted)]">
                  {strings.heroMetrics.langSub}
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
                <p className="text-2xl font-bold text-[var(--color-accent)]">
                  100%
                </p>
                <p className="mt-1 text-xs font-bold text-[var(--color-ink)]">
                  {strings.heroMetrics.safetyLabel}
                </p>
                <p className="text-xs text-[var(--color-ink-muted)]">
                  {strings.heroMetrics.safetySub}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 1. Life-Event Guided Journeys */}
        <LifeEventsStrip
          strings={strings}
          onLaunchJourney={({ promptQuery, role: jRole, category: jCat, branch: jBranch }) =>
            handleAskAiPlan(promptQuery, jRole, jCat, jBranch)
          }
        />

        {/* 2. AI Assistant Section */}
        <AssistantPanel
          strings={strings}
          language={language}
          role={role}
          branch={branch}
          category={category}
          onRoleChange={setRole}
          onBranchChange={setBranch}
          onCategoryChange={setCategory}
          sessionApiKey={sessionApiKey}
          serverConfigured={serverConfigured}
          preferFallback={preferFallback}
          onOpenSchemeModal={setSelectedScheme}
          externalQueryTrigger={externalQueryTrigger}
        />

        {/* 3. Interactive Eligibility & Document Navigator */}
        <div className="no-print">
          <EligibilityNavigator
            strings={strings}
            onOpenSchemeModal={setSelectedScheme}
            onAskAiPlan={(text, r, c) => handleAskAiPlan(text, r, c)}
          />
        </div>

        {/* 4. Centralized Welfare Schemes Directory */}
        <section
          id="schemes-directory"
          aria-labelledby="schemes-heading"
          className="card-surface rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm sm:p-7 no-print"
        >
          <div className="border-b border-[var(--color-border)] pb-5">
            <h2
              id="schemes-heading"
              className="text-2xl font-bold text-[var(--color-ink)]"
            >
              {strings.schemesHeading}
            </h2>
            <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
              {strings.schemesSubheading}
            </p>

            <search className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="md:col-span-2">
                <label
                  htmlFor="dir-search"
                  className="block text-xs font-bold uppercase tracking-wide text-[var(--color-ink)]"
                >
                  {strings.searchSchemesLabel}
                </label>
                <div className="relative mt-1.5">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-ink-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    id="dir-search"
                    type="search"
                    value={dirSearch}
                    onChange={(e) => setDirSearch(e.target.value)}
                    placeholder={strings.searchSchemesPlaceholder}
                    className="min-h-[44px] w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg)] pl-10 pr-4 py-2 text-sm text-[var(--color-ink)]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="dir-category"
                  className="block text-xs font-bold uppercase tracking-wide text-[var(--color-ink)]"
                >
                  {strings.categoryLabel}
                </label>
                <select
                  id="dir-category"
                  value={dirCategory}
                  onChange={(e) =>
                    setDirCategory(e.target.value as WelfareCategory)
                  }
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg)] px-3 py-2 text-sm text-[var(--color-ink)]"
                >
                  {(Object.keys(strings.categories) as WelfareCategory[]).map(
                    (c) => (
                      <option key={c} value={c}>
                        {strings.categories[c]}
                      </option>
                    )
                  )}
                </select>
              </div>
            </search>
          </div>

          <p className="mt-4 text-xs font-bold text-[var(--color-ink-muted)]">
            Showing {filteredSchemes.length} of {WELFARE_SCHEMES.length} verified schemes
          </p>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredSchemes.map((scheme) => (
              <article
                key={scheme.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-5 transition-colors hover:border-[var(--color-primary)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-surface-muted)] px-2.5 py-1 text-xs font-bold text-[var(--color-primary)]">
                      {getCategoryIcon(scheme.category)}
                      <span>{strings.categories[scheme.category]}</span>
                    </span>
                  </div>

                  <h3 className="mt-3 text-lg font-bold leading-snug text-[var(--color-ink)]">
                    {language === "hi" ? scheme.titleHi : scheme.title}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-[var(--color-ink-muted)]">
                    {scheme.authority}
                  </p>

                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--color-ink-muted)]">
                    {scheme.shortSummary}
                  </p>

                  <div className="mt-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-xs font-semibold text-[var(--color-ink)]">
                    {scheme.benefitSummary}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 pt-3 border-t border-[var(--color-border)]">
                  <button
                    type="button"
                    onClick={() => setSelectedScheme(scheme)}
                    className="min-h-[44px] flex-1 cursor-pointer rounded-xl bg-[var(--color-primary)] px-3.5 py-2 text-xs font-bold text-[var(--color-primary-contrast)] hover:opacity-90"
                  >
                    {strings.viewGuideBtn}
                  </button>
                  <a
                    href={scheme.portalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3.5 py-2 text-xs font-bold text-[var(--color-ink)] hover:border-[var(--color-primary)]"
                  >
                    <span>{strings.visitPortalBtn}</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 5. Trusted Official Portals & Helplines */}
        <section
          id="official-portals"
          aria-labelledby="portals-heading"
          className="card-surface rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm sm:p-7 no-print"
        >
          <div className="border-b border-[var(--color-border)] pb-5">
            <h2
              id="portals-heading"
              className="text-2xl font-bold text-[var(--color-ink)]"
            >
              {strings.portalsHeading}
            </h2>
            <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
              {strings.portalsSubheading}
            </p>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {TRUSTED_PORTALS.map((portal) => (
              <div
                key={portal.id}
                className="flex flex-col justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-[var(--color-primary-strong)] px-2.5 py-0.5 text-xs font-bold text-white">
                      <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{portal.acronym}</span>
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-base font-bold text-[var(--color-ink)]">
                    {portal.name}
                  </h3>
                  <p className="text-xs font-semibold text-[var(--color-primary)]">
                    {portal.department}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                    {portal.purpose}
                  </p>
                </div>

                <div className="mt-4 space-y-2 border-t border-[var(--color-border)] pt-3 text-xs">
                  <div className="flex items-start gap-2 text-[var(--color-ink)]">
                    <Phone
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-accent)]"
                      aria-hidden="true"
                    />
                    <span>{portal.helpline}</span>
                  </div>
                  <a
                    href={portal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 py-2 font-bold text-[var(--color-primary)] hover:border-[var(--color-primary)]"
                  >
                    <span>{portal.url.replace("https://", "")}</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Governance & Safety Disclaimer Footer */}
      <footer className="border-t border-[var(--color-border)] bg-[var(--color-surface)] py-8">
        <div className="mx-auto max-w-7xl space-y-4 px-4 sm:px-6">
          <div className="rounded-xl border border-[var(--color-amber-ink)]/30 bg-[var(--color-amber-soft)] p-4 text-xs leading-relaxed text-[var(--color-amber-ink)]">
            <p className="font-bold uppercase tracking-wide">
              {strings.disclaimerTitle}
            </p>
            <p className="mt-1">{OFFICIAL_AUTHORITY_DISCLAIMER}</p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--color-ink-muted)]">
            <p>
              <strong>SAINIK SAMBAL</strong> — Civilian Welfare Information Companion for Indian Armed Forces Families.
            </p>
            <p>
              Always verify final eligibility and submit applications solely on official government portals (ksb.gov.in, echs.gov.in, sparsh.defencepension.gov.in, dgrindia.gov.in).
            </p>
          </div>
        </div>
      </footer>

      {/* Native Accessible Dialogs */}
      <SchemeDetailDialog
        scheme={selectedScheme}
        onClose={() => setSelectedScheme(null)}
        closeLabel={strings.closeModal}
      />

      <ApiKeyDialog
        open={apiModalOpen}
        onClose={() => setApiModalOpen(false)}
        serverConfigured={serverConfigured}
        sessionApiKey={sessionApiKey}
        onSaveSessionApiKey={handleSaveSessionKey}
        preferFallback={preferFallback}
        onTogglePreferFallback={setPreferFallback}
      />

      <PromptArchitectureDialog
        open={archModalOpen}
        onClose={() => setArchModalOpen(false)}
      />
    </div>
  );
}
