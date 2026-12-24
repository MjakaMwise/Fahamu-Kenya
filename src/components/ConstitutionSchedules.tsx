import { ReactNode, memo } from "react";
import {
  ClauseList,
  Lines,
  ParsedText,
  PlainLanguage,
  TextProps,
} from "@/components/ConstitutionText";
import { Highlight } from "@/components/Highlight";
import {
  FunctionsPart,
  LegislationGroup,
  NationalSymbol,
  Schedule,
  TransitionalPart,
  scheduleName,
} from "@/lib/constitution";

const textCls = "text-[13.5px] text-foreground/85 leading-relaxed";
const headingCls = "text-[14px] font-semibold text-foreground leading-snug";
const markerCls = "font-mono-custom text-[11px] text-fk-slate shrink-0";
const labelCls = "font-mono-custom text-[10px] font-semibold uppercase tracking-wider text-fk-slate";

/** This site's own remark, set apart from the official text */
function EditorNote({ text, query, children }: { text: string; query?: string; children?: ReactNode }) {
  return (
    <p className="text-[13px] text-fk-slate italic leading-relaxed">
      <Highlight text={text} query={query} />
      {children}
    </p>
  );
}

// ─── First Schedule: counties ─────────────────────────────────────────────────

function Counties({ counties, query }: { counties: { number: number; name: string }[]; query?: string }) {
  return (
    // On a phone, as many columns as the longest name (Elgeyo/Marakwet) leaves room for
    <ol className="px-4 sm:px-5 py-4 columns-[136px] sm:columns-3 xl:columns-4 gap-x-3">
      {counties.map((county) => (
        <li
          key={county.number}
          className="flex gap-1.5 sm:gap-2.5 py-1 break-inside-avoid text-[13px] sm:text-[13.5px] text-foreground/85 leading-relaxed"
        >
          <span className={`${markerCls} w-5 pt-[3px] text-right`}>{county.number}.</span>
          <span className="min-w-0">
            <Highlight text={county.name} query={query} />
          </span>
        </li>
      ))}
    </ol>
  );
}

// ─── Second Schedule: national symbols ────────────────────────────────────────

function Anthem({ verses, language, lang, query }: { verses: string[][]; language: string; lang: string; query?: string }) {
  return (
    <div lang={lang}>
      <div className={`${labelCls} mb-2.5`}>{language}</div>
      <ol className="space-y-3">
        {verses.map((lines, i) => (
          <li key={i} className="flex gap-2.5">
            <span className={`${markerCls} pt-[3px]`}>{i + 1}</span>
            <div className="min-w-0">
              {/* Every second line is indented, as in the printed Schedule */}
              <Lines lines={lines} query={query} className={(j) => `${textCls} ${j % 2 ? "pl-4" : ""}`} />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Parliament's copy of the Constitution, at the page that shows the coat of arms and the public seal */
const DRAWINGS_URL =
  "https://www.parliament.go.ke/sites/default/files/2025-04/The_Constitution_of_Kenya_2010.pdf#page=168";

function Symbols({ symbols, query }: { symbols: NationalSymbol[]; query?: string }) {
  return (
    <div className="divide-y divide-border/60">
      {symbols.map((s, i) => (
        <div key={s.symbol} className="flex gap-3 px-5 py-4">
          <span className={`${markerCls} pt-[2px]`}>({String.fromCharCode(97 + i)})</span>
          <div className="flex-1 min-w-0">
            <h3 className={headingCls}>
              <Highlight text={s.symbol} query={query} />
            </h3>
            {s.description && (
              <p className={`mt-2 ${textCls}`}>
                <strong className="font-semibold text-foreground">Description—</strong>
                <Highlight text={s.description} query={query} />
              </p>
            )}
            {s.verses_swahili && s.verses_english && (
              <div className="mt-3 grid sm:grid-cols-2 gap-x-6 gap-y-6">
                <Anthem verses={s.verses_swahili} language="Kiswahili" lang="sw" query={query} />
                <Anthem verses={s.verses_english} language="English" lang="en" query={query} />
              </div>
            )}
            {s.note && (
              <p className={`mt-2 ${textCls}`}>
                <em>Note—</em>
                <Highlight text={s.note} query={query} />
              </p>
            )}
            {s.editor_note && (
              <EditorNote text={s.editor_note} query={query}>
                {" "}
                <a
                  href={DRAWINGS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2 hover:text-foreground transition-colors"
                >
                  See the drawing (PDF)
                </a>
              </EditorNote>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Third Schedule: oaths ────────────────────────────────────────────────────

function Oaths({ oaths, query }: { oaths: { title: string; text: string }[]; query?: string }) {
  return (
    <div className="divide-y divide-border/60">
      {oaths.map((oath) => (
        <div key={oath.title} className="px-5 py-5">
          <h3 className="text-[13px] font-semibold text-foreground leading-snug mb-2">
            <Highlight text={oath.title} query={query} />
          </h3>
          <p className={textCls}>
            <Highlight text={oath.text} query={query} />
          </p>
        </div>
      ))}
    </div>
  );
}

// ─── Parts (Fourth and Sixth Schedules) ───────────────────────────────────────

function PartHeading({ part, title, query }: { part: number; title: string; query?: string }) {
  return (
    <h3 className="flex items-baseline gap-3 px-5 py-3 bg-secondary/40 border-b border-border/60">
      <span className="font-mono-custom text-[10px] font-semibold text-green-800 uppercase tracking-widest shrink-0">
        Part {part}
      </span>
      <span className="font-display text-[17px] text-foreground leading-tight">
        <Highlight text={title} query={query} />
      </span>
    </h3>
  );
}

// ─── Fourth Schedule: functions of the two levels of government ───────────────

function Functions({ parts, ...text }: { parts: FunctionsPart[] } & TextProps) {
  return (
    <div className="divide-y divide-border/60">
      {parts.map((part) => (
        <div key={part.part}>
          <PartHeading part={part.part} title={part.title} query={text.query} />
          <div className="px-5 py-4 space-y-2.5">
            {part.intro && (
              <p className={textCls}>
                <Highlight text={part.intro} query={text.query} />
              </p>
            )}
            <ClauseList
              clauses={part.functions.map((f) => ({ number: f.number, text: f.text, sub_clauses: f.sub_items }))}
              formatNumber={(n) => `${n}.`}
              {...text}
            />
            {part.editor_note && <EditorNote text={part.editor_note} query={text.query} />}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Fifth Schedule: laws to pass, with deadlines ─────────────────────────────

function Legislation({ groups, ...text }: { groups: LegislationGroup[] } & TextProps) {
  return (
    <table className="w-full text-left">
      <thead>
        <tr className="border-b border-border/60 align-bottom">
          <th scope="col" className={`pl-5 pr-3 py-3 ${labelCls}`}>
            Chapter and Article
          </th>
          <th scope="col" className={`pr-5 py-3 w-[112px] sm:w-[150px] ${labelCls}`}>
            Time Specification
          </th>
        </tr>
      </thead>
      {groups.map((group) => (
        <tbody key={group.chapter} className="divide-y divide-border/40 border-b border-border/60 last:border-0">
          <tr className="bg-secondary/40">
            <th scope="rowgroup" colSpan={2} className="px-5 py-2 text-[11.5px] font-semibold text-foreground">
              <Highlight text={group.chapter} query={text.query} />
            </th>
          </tr>
          {group.legislation.map((law) => (
            <tr key={law.subject} className="align-top">
              <td className={`pl-5 pr-3 py-2 ${textCls}`}>
                <ParsedText text={law.subject} {...text} />
              </td>
              <td className={`pr-5 py-2 ${textCls}`}>
                <Highlight text={law.time_limit} query={text.query} />
              </td>
            </tr>
          ))}
        </tbody>
      ))}
    </table>
  );
}

// ─── Sixth Schedule: transitional provisions ──────────────────────────────────

/** This section cites Articles 87 and 88 of the former Constitution, which are not today's Articles 87 and 88 */
const SECTION_ON_FORMER_ARTICLES = 30;

function Transitional({ parts, ...text }: { parts: TransitionalPart[] } & TextProps) {
  return (
    <div className="divide-y divide-border/60">
      {parts.map((part) => (
        <div key={part.part}>
          <PartHeading part={part.part} title={part.title} query={text.query} />
          <div className="px-5 py-5 space-y-6">
            {part.sections.map((section) => (
              <div key={section.number}>
                <h4 className={`flex gap-3 mb-2 ${headingCls}`}>
                  <span className={`${markerCls} w-5 pt-[2px] text-right`}>{section.number}.</span>
                  <span className="min-w-0">
                    <Highlight text={section.title} query={text.query} />
                  </span>
                </h4>
                {/* A single, unnumbered subsection lines up with the section title */}
                <div className={`space-y-2.5 ${section.subsections[0].number === null ? "pl-8" : ""}`}>
                  <ClauseList
                    clauses={section.subsections}
                    {...text}
                    onOpen={section.number === SECTION_ON_FORMER_ARTICLES ? undefined : text.onOpen}
                  />
                </div>
                {section.editor_note && (
                  <div className="mt-2.5 pl-8">
                    <EditorNote text={section.editor_note} query={text.query} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Schedule ─────────────────────────────────────────────────────────────────

type ScheduleProps = { schedule: Schedule } & TextProps;

function OfficialText({ schedule, ...text }: ScheduleProps) {
  switch (schedule.number) {
    case 1:
      return <Counties counties={schedule.counties} query={text.query} />;
    case 2:
      return <Symbols symbols={schedule.items} query={text.query} />;
    case 3:
      return <Oaths oaths={schedule.oaths} query={text.query} />;
    case 4:
      return <Functions parts={schedule.parts} {...text} />;
    case 5:
      return <Legislation groups={schedule.chapters} {...text} />;
    case 6:
      return <Transitional parts={schedule.parts} {...text} />;
  }
}

/** The article that refers to the schedule, the explanation and the official text */
export function ScheduleBody({ schedule, ...text }: ScheduleProps) {
  return (
    <>
      <p className="mb-4 text-[13px] text-fk-slate">
        Referred to in <ParsedText text={schedule.description} {...text} />
      </p>

      <PlainLanguage text={schedule.simple_explanation} query={text.query} />

      <div
        className={`mt-5 rounded-xl border overflow-hidden ${
          text.query ? "border-green-300 shadow-sm ring-1 ring-green-200" : "border-border"
        }`}
      >
        <OfficialText schedule={schedule} {...text} />
      </div>
    </>
  );
}

function ScheduleSection(props: ScheduleProps) {
  const { schedule, query } = props;
  return (
    <section id={`schedule-${schedule.number}`} className="mb-14 scroll-mt-[72px]">
      <div className="flex flex-col sm:flex-row sm:items-baseline gap-x-3 gap-y-1 mb-4 pb-3 border-b-2 border-green-700/15">
        <span className="font-mono-custom text-[11px] font-semibold text-green-700/70 uppercase tracking-widest shrink-0">
          <Highlight text={scheduleName(schedule.number)} query={query} />
        </span>
        <h2
          className="font-display text-foreground leading-tight"
          style={{ fontSize: "clamp(17px, 2vw, 24px)" }}
        >
          <Highlight text={schedule.title} query={query} />
        </h2>
      </div>
      <ScheduleBody {...props} />
    </section>
  );
}

// The page renders again on every mouse move over an article header, for its tooltip
export default memo(ScheduleSection);
