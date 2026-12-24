import { type ReactNode, memo } from "react";
import { type ConstitutionData, type SearchMatches, provisionId, provisionName } from "@/lib/constitution";
import { ClauseList } from "./ClauseList";
import { ProvisionCard, type TooltipHandlers } from "./ProvisionCard";
import type { ReaderProps } from "./ProvisionText";
import { ScheduleContent } from "./ScheduleContent";

function SectionHeading({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline gap-3 mb-6 pb-3 border-b-2 border-green-700/15">
      <span className="font-mono-custom text-[11px] font-semibold text-green-700 uppercase tracking-widest shrink-0">
        {label}
      </span>
      <h2 className="font-display text-foreground leading-tight" style={{ fontSize: "clamp(17px, 2vw, 24px)" }}>
        {children}
      </h2>
    </div>
  );
}

interface ConstitutionContentProps extends ReaderProps {
  data: ConstitutionData;
  /** What the search found, or null to show everything */
  matches: SearchMatches | null;
  tooltip: TooltipHandlers;
}

/** The chapters and schedules. Memoized, because the page updates whenever the pointer moves the tooltip. */
export const ConstitutionContent = memo(function ConstitutionContent({
  data,
  matches,
  tooltip,
  ...reader
}: ConstitutionContentProps) {
  const { query, onOpen } = reader;
  const schedules = data.schedules.filter((s) => !matches || matches.schedules.has(s.number));

  return (
    <>
      {data.chapters.map((ch) => {
        const articles = ch.articles.filter((a) => !matches || matches.articles.has(a.number));
        if (articles.length === 0) return null;

        return (
          <section key={ch.number} id={`chapter-${ch.number}`} className="mb-14 scroll-mt-[15px]">
            <SectionHeading label={`Chapter ${ch.roman}`}>{ch.title}</SectionHeading>
            <div className="space-y-5">
              {articles.map((art) => {
                const ref = { kind: "article", number: art.number } as const;
                return (
                  <ProvisionCard
                    key={art.number}
                    id={provisionId(ref)}
                    badge={`Art. ${art.number}`}
                    name={provisionName(ref)}
                    title={art.title}
                    explanation={art.simple_explanation}
                    query={query}
                    onOpen={() => onOpen(ref)}
                    tooltip={tooltip}
                  >
                    <ClauseList clauses={art.clauses} {...reader} />
                  </ProvisionCard>
                );
              })}
            </div>
          </section>
        );
      })}

      {schedules.length > 0 && (
        <section id="schedules" className="mb-14 scroll-mt-[15px]">
          <SectionHeading label="Schedules">FIRST TO SIXTH SCHEDULE</SectionHeading>
          <div className="space-y-5">
            {schedules.map((schedule) => {
              const ref = { kind: "schedule", number: schedule.number } as const;
              return (
                <ProvisionCard
                  key={schedule.number}
                  id={provisionId(ref)}
                  badge={provisionName(ref)}
                  name={provisionName(ref)}
                  title={schedule.title}
                  explanation={schedule.simple_explanation}
                  query={query}
                  onOpen={() => onOpen(ref)}
                  tooltip={tooltip}
                >
                  <ScheduleContent schedule={schedule} sourceUrl={data.source_url} {...reader} />
                </ProvisionCard>
              );
            })}
          </div>
        </section>
      )}
    </>
  );
});
