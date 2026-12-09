"use client";

import { ArrowRight, Briefcase, GraduationCap, HeartPulse, PlaneTakeoff, Shield } from "lucide-react";
import { LIFE_EVENT_JOURNEYS } from "@/data/schemes";
import { UIStrings } from "@/lib/i18n";
import { FamilyRole, ServiceBranch, WelfareCategory } from "@/types/welfare";

interface LifeEventsStripProps {
  strings: UIStrings;
  onLaunchJourney: (params: {
    promptQuery: string;
    role: FamilyRole;
    category: WelfareCategory;
    branch: ServiceBranch;
  }) => void;
}

function getJourneyIcon(id: string) {
  switch (id) {
    case "station-transfer":
      return <PlaneTakeoff className="h-5 w-5" aria-hidden="true" />;
    case "college-pmss":
      return <GraduationCap className="h-5 w-5" aria-hidden="true" />;
    case "retirement-transition":
      return <Briefcase className="h-5 w-5" aria-hidden="true" />;
    case "veer-nari-support":
      return <Shield className="h-5 w-5" aria-hidden="true" />;
    default:
      return <HeartPulse className="h-5 w-5" aria-hidden="true" />;
  }
}

export function LifeEventsStrip({ strings, onLaunchJourney }: LifeEventsStripProps) {
  return (
    <section
      id="life-journeys"
      aria-labelledby="life-events-heading"
      className="card-surface rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm sm:p-7 no-print"
    >
      <div className="border-b border-[var(--color-border)] pb-4">
        <h2
          id="life-events-heading"
          className="text-xl font-bold text-[var(--color-ink)] sm:text-2xl"
        >
          {strings.lifeEventsHeading}
        </h2>
        <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
          {strings.lifeEventsSubheading}
        </p>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
        {LIFE_EVENT_JOURNEYS.map((journey) => {
          const localized = strings.lifeEventCopy[journey.id];
          return (
            <button
              key={journey.id}
              type="button"
              onClick={() =>
                onLaunchJourney({
                  promptQuery: journey.promptQuery,
                  role: journey.role,
                  category: journey.category,
                  branch: journey.branch,
                })
              }
              className="group flex h-full cursor-pointer flex-col justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 text-left transition-colors hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-muted)]"
            >
              <div>
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--color-primary-strong)] text-white">
                  {getJourneyIcon(journey.id)}
                </div>
                <h3 className="mt-3 text-base font-bold leading-snug text-[var(--color-ink)]">
                  {localized ? localized.title : journey.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                  {localized ? localized.subtitle : journey.subtitle}
                </p>
              </div>

              <div className="mt-4 space-y-2.5">
                <div className="flex flex-wrap gap-1">
                  {journey.highlightTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 text-[11px] font-bold text-[var(--color-primary)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--color-accent)]">
                  <span>{strings.launchGuidedPlanBtn}</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
