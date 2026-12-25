import type { ReactNode } from "react";
import { Highlight, MarkedText } from "@/components/Highlight";
import {
  type CountiesSchedule,
  type FunctionsSchedule,
  type LegislationSchedule,
  type NationalSymbol,
  type OathsSchedule,
  type Schedule,
  type SymbolsSchedule,
  type TransitionalSchedule,
  functionClauses,
  verseText,
} from "@/lib/constitution";
import { findMatches } from "@/lib/search";
import { ClauseList } from "./ClauseList";
import { ProvisionText, type ReaderProps } from "./ProvisionText";

interface ContentProps extends ReaderProps {
  /** Slightly larger type, used in the reader window */
  large?: boolean;
}

const bodyCls = (large?: boolean) =>
  `leading-relaxed ${large ? "text-[14px] text-foreground" : "text-[13.5px] text-foreground/85"}`;

const noteCls = "text-[12.5px] text-muted-foreground leading-relaxed";

/** A heading inside a schedule, such as "Part 1 — National government" */
function PartHeading({ children }: { children: ReactNode }) {
  return (
    <h4 className="font-mono-custom text-[11px] font-semibold uppercase tracking-wider text-green-700 pt-3 pb-1 border-b border-green-700/15">
      {children}
    </h4>
  );
}

/** This site's own remark, set apart from the official text */
function EditorNote({ children }: { children: ReactNode }) {
  return <p className={`${noteCls} italic`}>{children}</p>;
}

// ─── First Schedule ───────────────────────────────────────────────────────────

function Counties({ schedule, query, large }: ContentProps & { schedule: CountiesSchedule }) {
  return (
    // On a phone, as many columns as the longest name (Elgeyo/Marakwet) leaves room for
    <ol className="columns-[136px] sm:columns-3 gap-x-3 sm:gap-x-6 -mx-1 sm:mx-0">
      {schedule.counties.map((c) => (
        <li
          key={c.number}
          className={`flex gap-1.5 sm:gap-2 py-0.5 break-inside-avoid ${bodyCls(large)} max-sm:text-[13px]`}
        >
          <span className="font-mono-custom text-[11px] text-muted-foreground w-5 text-right shrink-0 pt-[2px]">
            {c.number}.
          </span>
          <span className="min-w-0">
            <Highlight text={c.name} query={query} />
          </span>
        </li>
      ))}
    </ol>
  );
}

// ─── Second Schedule ──────────────────────────────────────────────────────────

/** The lines of one verse. A match can run from one line into the next. */
function Verse({ lines, query }: { lines: string[]; query: string }) {
  const text = verseText(lines);
  const matches = findMatches(text, query);
  let end = -1;
  return (
    <>
      {lines.map((line, i) => {
        const start = end + 1;
        end = start + line.length;
        return (
          // Every second line is indented, as in the printed Schedule
          <span key={start} className={`block ${i % 2 ? "pl-4" : ""}`}>
            <MarkedText text={text} matches={matches} from={start} to={end} />
          </span>
        );
      })}
    </>
  );
}

function Anthem({ item, query, large }: ContentProps & { item: NationalSymbol }) {
  const versions = [
    { title: "Kiswahili", lang: "sw", verses: item.verses_swahili ?? [] },
    { title: "English", lang: "en", verses: item.verses_english ?? [] },
  ];
  return (
    <div className="grid sm:grid-cols-2 gap-x-8 gap-y-6">
      {versions.map(({ title, lang, verses }) => (
        <div key={lang}>
          <p className="text-[12px] font-semibold text-foreground mb-2">{title}</p>
          <ol className="space-y-3" lang={lang}>
            {verses.map((lines, i) => (
              <li key={i} className="flex gap-2.5">
                <span className="font-mono-custom text-[11px] text-muted-foreground shrink-0 pt-[3px]">{i + 1}</span>
                <p className={bodyCls(large)}>
                  <Verse lines={lines} query={query} />
                </p>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}

function Symbols({
  schedule,
  sourceUrl,
  ...reader
}: ContentProps & { schedule: SymbolsSchedule; sourceUrl?: string }) {
  return (
    <div className="space-y-6">
      {schedule.items.map((item, i) => (
        <section key={item.symbol} className="space-y-2">
          <h4 className="text-[13.5px] font-semibold text-foreground">
            <span className="font-mono-custom text-[11px] font-normal text-muted-foreground mr-2">
              ({"abcd"[i]})
            </span>
            <Highlight text={item.symbol} query={reader.query} />
          </h4>
          {item.description && (
            <p className={bodyCls(reader.large)}>
              <strong className="font-semibold text-foreground">Description</strong>—
              <Highlight text={item.description} query={reader.query} />
            </p>
          )}
          {item.note && (
            <p className={noteCls}>
              <em>Note</em>—<Highlight text={item.note} query={reader.query} />
            </p>
          )}
          {item.verses_swahili && <Anthem item={item} {...reader} />}
          {item.editor_note && (
            <EditorNote>
              {item.editor_note}
              {sourceUrl && (
                <>
                  {" "}
                  <a
                    href={`${sourceUrl}#page=${SYMBOL_DRAWINGS_PAGE}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-2 hover:text-foreground transition-colors"
                  >
                    See it on page {SYMBOL_DRAWINGS_PAGE} (PDF)
                  </a>
                </>
              )}
            </EditorNote>
          )}
        </section>
      ))}
    </div>
  );
}

/** Where the official PDF draws the coat of arms and the public seal */
const SYMBOL_DRAWINGS_PAGE = 168;

// ─── Third Schedule ───────────────────────────────────────────────────────────

function Oaths({ schedule, large, ...reader }: ContentProps & { schedule: OathsSchedule }) {
  return (
    <div className="space-y-5">
      {schedule.oaths.map((oath) => (
        <section key={oath.title}>
          <h4 className="text-[13.5px] font-semibold text-foreground leading-snug mb-1.5">
            <Highlight text={oath.title} query={reader.query} />
          </h4>
          <p className={bodyCls(large)}>
            <ProvisionText text={oath.text} {...reader} />
          </p>
        </section>
      ))}
    </div>
  );
}

// ─── Fourth Schedule ──────────────────────────────────────────────────────────

function Functions({ schedule, large, ...reader }: ContentProps & { schedule: FunctionsSchedule }) {
  return (
    <div className="space-y-5">
      {schedule.parts.map((p) => (
        <section key={p.part} className="space-y-2.5">
          <PartHeading>
            Part {p.part} — <Highlight text={p.title} query={reader.query} />
          </PartHeading>
          {p.intro && (
            <p className={bodyCls(large)}>
              <Highlight text={p.intro} query={reader.query} />
            </p>
          )}
          <ClauseList clauses={functionClauses(p.functions)} numberStyle="dot" large={large} {...reader} />
          {p.editor_note && <EditorNote>{p.editor_note}</EditorNote>}
        </section>
      ))}
    </div>
  );
}

// ─── Fifth Schedule ───────────────────────────────────────────────────────────

function Legislation({ schedule, large, ...reader }: ContentProps & { schedule: LegislationSchedule }) {
  return (
    <table className="w-full text-left border-collapse">
      <thead>
        <tr className="font-mono-custom text-[10px] uppercase tracking-wider text-muted-foreground border-b border-border">
          <th scope="col" className="font-medium py-2 pr-4">Chapter and Article</th>
          <th scope="col" className="font-medium py-2 w-[6.5rem]">Time Specification</th>
        </tr>
      </thead>
      {schedule.chapters.map((c) => (
        <tbody key={c.chapter}>
          <tr>
            <th scope="rowgroup" colSpan={2} className="text-[13px] font-semibold text-foreground pt-4 pb-1.5">
              <Highlight text={c.chapter} query={reader.query} />
            </th>
          </tr>
          {c.legislation.map((l) => (
            <tr key={l.subject} className={`border-t border-border/50 align-top ${bodyCls(large)}`}>
              <td className="py-1.5 pr-4">
                <ProvisionText text={l.subject} {...reader} />
              </td>
              <td className="py-1.5">
                <Highlight text={l.time_limit} query={reader.query} />
              </td>
            </tr>
          ))}
        </tbody>
      ))}
    </table>
  );
}

// ─── Sixth Schedule ───────────────────────────────────────────────────────────

function Transitional({ schedule, large, ...reader }: ContentProps & { schedule: TransitionalSchedule }) {
  return (
    <div className="space-y-5">
      {schedule.parts.map((p) => (
        <section key={p.part} className="space-y-5">
          <PartHeading>
            Part {p.part} — <Highlight text={p.title} query={reader.query} />
          </PartHeading>
          {p.sections.map((s) => (
            <section key={s.number} className="space-y-2.5">
              <h5 className="flex gap-2 text-[13.5px] font-semibold text-foreground leading-snug">
                <span className="font-mono-custom text-[11px] font-normal text-muted-foreground shrink-0 pt-[2px]">
                  {s.number}.
                </span>
                <span>
                  <Highlight text={s.title} query={reader.query} />
                </span>
              </h5>
              <ClauseList clauses={s.subsections} large={large} {...reader} />
              {s.editor_note && <EditorNote>{s.editor_note}</EditorNote>}
            </section>
          ))}
        </section>
      ))}
    </div>
  );
}

// ─── Any schedule ─────────────────────────────────────────────────────────────

interface ScheduleContentProps extends ContentProps {
  schedule: Schedule;
  /** The official PDF, for the symbols that are drawn and not described */
  sourceUrl?: string;
}

function ScheduleBody({ schedule, sourceUrl, ...content }: ScheduleContentProps) {
  switch (schedule.number) {
    case 1:
      return <Counties schedule={schedule} {...content} />;
    case 2:
      return <Symbols schedule={schedule} sourceUrl={sourceUrl} {...content} />;
    case 3:
      return <Oaths schedule={schedule} {...content} />;
    case 4:
      return <Functions schedule={schedule} {...content} />;
    case 5:
      return <Legislation schedule={schedule} {...content} />;
    case 6:
      return <Transitional schedule={schedule} {...content} />;
  }
}

/** The official text of a schedule, laid out as the Constitution prints it */
export function ScheduleContent(props: ScheduleContentProps) {
  return (
    <>
      <p className="text-[12.5px] text-muted-foreground">
        See <ProvisionText text={props.schedule.description} query={props.query} onOpen={props.onOpen} />
      </p>
      <ScheduleBody {...props} />
    </>
  );
}
