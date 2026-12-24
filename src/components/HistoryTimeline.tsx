import { memo } from "react";
import { Highlight } from "@/components/Highlight";
import HistoryLine from "@/components/HistoryLine";
import { Sources } from "@/components/HistorySources";
import { Era, HistoryEvent } from "@/lib/history";

function Event({ event, query }: { event: HistoryEvent; query: string }) {
  return (
    <li className="relative pl-7 sm:pl-0 sm:grid sm:grid-cols-[104px_1fr] sm:gap-x-12 pb-8 last:pb-0">
      <span
        aria-hidden
        className={`absolute left-[4px] sm:left-[128px] -translate-x-1/2 rounded-full border-2 border-background ${
          event.landmark ? "top-[3px] w-[18px] h-[18px] bg-kenya-red" : "top-[5px] w-[13px] h-[13px] bg-fk-charcoal"
        }`}
      />
      <div className="font-mono-custom text-[11.5px] leading-[1.5] text-fk-slate sm:text-right sm:pt-[3px]">
        <Highlight text={event.date} query={query} />
      </div>
      <div className="min-w-0">
        <h3
          className={
            event.landmark
              ? "font-display text-[22px] sm:text-[25px] leading-[1.15] text-foreground"
              : "text-[15.5px] font-semibold leading-snug text-foreground"
          }
        >
          <Highlight text={event.title} query={query} />
        </h3>
        <p className="mt-1.5 text-[14px] leading-relaxed text-foreground/85">
          <Highlight text={event.text} query={query} />
        </p>
        <Sources urls={event.sources} className="mt-1.5" />
      </div>
    </li>
  );
}

function HistoryTimeline({ eras, query }: { eras: Era[]; query: string }) {
  return (
    <>
      {eras.map((era) => (
        <section key={era.id} id={`era-${era.id}`} className="mb-16 scroll-mt-[72px]">
          <header className="mb-8 pb-5 border-b-2 border-green-700/15">
            <div
              className="font-display text-green-700 leading-none tracking-tight"
              style={{ fontSize: "clamp(34px, 6vw, 58px)" }}
            >
              {era.years}
            </div>
            <h2 className="font-display text-foreground leading-tight mt-2" style={{ fontSize: "clamp(20px, 2.6vw, 28px)" }}>
              <Highlight text={era.title} query={query} />
            </h2>
            <p className="mt-2 text-[14px] leading-relaxed text-fk-slate max-w-[64ch]">
              <Highlight text={era.summary} query={query} />
            </p>
            <Sources urls={era.sources} className="mt-1.5" />
          </header>
          {era.events.length > 0 && (
            <ol className="relative">
              <HistoryLine independent={era.independent} className="top-1.5 bottom-0 left-0 sm:left-[124px]" />
              {era.events.map((event) => (
                <Event key={event.date + event.title} event={event} query={query} />
              ))}
            </ol>
          )}
        </section>
      ))}
    </>
  );
}

// The page renders again on every key press in the search box
export default memo(HistoryTimeline);
