import { memo } from "react";
import { ClauseList, Highlight, ParsedText, PlainLanguage } from "@/components/ConstitutionText";
import {
  Article,
  FunctionsPart,
  LegislationGroup,
  NationalSymbol,
  Schedule,
  TransitionalPart,
  scheduleName,
} from "@/lib/constitution";

/** What the text of a schedule needs to open articles and to mark the search words */
interface TextProps {
  articleMap: Map<number, Article>;
  onArticleOpen: (a: Article) => void;
  query: string;
}

const textCls = "text-[13.5px] text-foreground/85 leading-relaxed";
const headingCls = "text-[14px] font-semibold text-foreground leading-snug";
const markerCls = "font-mono-custom text-[11px] text-fk-slate shrink-0";
const labelCls = "font-mono-custom text-[10px] font-semibold uppercase tracking-wider text-fk-slate";

// ─── First Schedule: counties ─────────────────────────────────────────────────

function Counties({ counties, query }: { counties: { number: number; name: string }[]; query: string }) {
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

function Anthem({ verses, language, lang, query }: { verses: string[][]; language: string; lang: string; query: string }) {
  return (
    <div lang={lang}>
      <div className={`${labelCls} mb-2.5`}>{language}</div>
      <ol className="space-y-3">
        {verses.map((lines, i) => (
          <li key={i} className="flex gap-2.5">
            <span className={`${markerCls} pt-[3px]`}>{i + 1}</span>
            <div className="min-w-0">
              {/* Every second line is indented, as in the printed Schedule */}
              {lines.map((line, j) => (
                <p key={j} className={`${textCls} ${j % 2 ? "pl-4" : ""}`}>
                  <Highlight text={line} query={query} />
                </p>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Symbols({ symbols, query }: { symbols: NationalSymbol[]; query: string }) {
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
            {s.note &&
              // The flag's note is part of the Schedule. The others only say that it shows a drawing.
              (s.description ? (
                <p className={`mt-2 ${textCls}`}>
                  <em>Note—</em>
                  <Highlight text={s.note} query={query} />
                </p>
              ) : (
                <p className="mt-1 text-[13px] text-fk-slate italic leading-relaxed">
                  <Highlight text={s.note} query={query} />
                </p>
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Third Schedule: oaths ────────────────────────────────────────────────────

function Oaths({ oaths, query }: { oaths: { title: string; text: string }[]; query: string }) {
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

function PartHeading({ part, title, query }: { part: number; title: string; query: string }) {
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
const NO_ARTICLES = new Map<number, Article>();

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
                    articleMap={section.number === SECTION_ON_FORMER_ARTICLES ? NO_ARTICLES : text.articleMap}
                  />
                </div>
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

function ScheduleSection({ schedule, ...text }: ScheduleProps) {
  const { query } = text;
  return (
    <section id={`schedule-${schedule.number}`} className="mb-14">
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

      <p className="mb-4 text-[13px] text-fk-slate">
        Referred to in <ParsedText text={schedule.description} {...text} />
      </p>

      <PlainLanguage text={schedule.simple_explanation} query={query} />

      <div
        className={`mt-5 rounded-xl border overflow-hidden ${
          query ? "border-green-300 shadow-sm ring-1 ring-green-200" : "border-border"
        }`}
      >
        <OfficialText schedule={schedule} {...text} />
      </div>
    </section>
  );
}

// The page renders again on every mouse move over an article header, for its tooltip
export default memo(ScheduleSection);
