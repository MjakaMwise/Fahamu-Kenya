import { Fragment, ReactNode } from "react";
import {
  Clause,
  Provision,
  SubClause,
  TextRange,
  definitionText,
  findCitations,
  findMatches,
  provisionName,
  verseText,
} from "@/lib/constitution";

// ─── Highlight ────────────────────────────────────────────────────────────────

/** The text from one position to another, with the search matches inside it marked */
function markMatches(text: string, matches: TextRange[], from: number, to: number): ReactNode[] {
  const nodes: ReactNode[] = [];
  let pos = from;
  matches.forEach(([matchStart, matchEnd]) => {
    const start = Math.max(matchStart, from);
    const end = Math.min(matchEnd, to);
    if (start >= end) return;
    nodes.push(
      text.slice(pos, start),
      <mark key={start} className="bg-yellow-200 text-fk-charcoal rounded-sm px-0.5">
        {text.slice(start, end)}
      </mark>
    );
    pos = end;
  });
  nodes.push(text.slice(pos, to));
  return nodes;
}

export function Highlight({ text, query = "" }: { text: string; query?: string }) {
  return <>{markMatches(text, findMatches(text, query), 0, text.length)}</>;
}

// ─── ParsedText (cross-references) ───────────────────────────────────────────

/** What a text needs to open the articles and schedules it cites, and to mark the search words */
export interface TextProps {
  /** Without this, citations stay plain text */
  onOpen?: (cited: Provision) => void;
  query?: string;
}

export function ParsedText({ text, onOpen, query = "" }: { text: string } & TextProps) {
  const matches = findMatches(text, query);
  const part = (from: number, to: number) => markMatches(text, matches, from, to);
  const nodes: ReactNode[] = [];
  let pos = 0;
  const citations = onOpen ? findCitations(text) : [];
  citations.forEach(({ range: [start, end], cited }, i) => {
    // Browsers may break the line on either side of a button, so keep “(” and “),” with it
    const next = citations[i + 1]?.range[0] ?? text.length;
    const lineStart = pos + text.slice(pos, start).search(/\S*$/);
    const lineEnd = end + text.slice(end, next).match(/^[^\s—]*—?/)[0].length;
    // In a list such as “Articles 177 and 180”, the second link is only a number
    const isBareNumber = /^\d/.test(text.slice(start));
    nodes.push(
      <Fragment key={start}>
        <span>{part(pos, lineStart)}</span>
        <span className="whitespace-nowrap">
          {part(lineStart, start)}
          <button
            onClick={() => onOpen(cited)}
            aria-label={isBareNumber ? provisionName(cited) : undefined}
            className="text-green-700 font-semibold underline decoration-dotted underline-offset-2 hover:text-green-900 cursor-pointer transition-colors"
          >
            {part(start, end)}
          </button>
          {part(end, lineEnd)}
        </span>
      </Fragment>
    );
    pos = lineEnd;
  });
  return (
    <>
      {nodes}
      <span>{part(pos, text.length)}</span>
    </>
  );
}

interface LinesProps {
  lines: string[];
  query?: string;
  className: (i: number) => string;
}

/** Lines of one text. A match can run from one line into the next. */
export function Lines({ lines, query = "", className }: LinesProps) {
  const text = verseText(lines);
  const matches = findMatches(text, query);
  let end = -1;
  return (
    <>
      {lines.map((line, i) => {
        const start = end + 1;
        end = start + line.length;
        return (
          <p key={i} className={className(i)}>
            {markMatches(text, matches, start, end)}
          </p>
        );
      })}
    </>
  );
}

// ─── Clauses ──────────────────────────────────────────────────────────────────

interface ClauseListProps extends TextProps {
  clauses: Clause[];
  /** Slightly larger type, used in the reading window */
  large?: boolean;
  /** How a clause number is printed */
  formatNumber?: (n: number) => string;
}

export function ClauseList({
  clauses,
  large = false,
  formatNumber = (n) => `(${n})`,
  ...textProps
}: ClauseListProps) {
  const clauseCls = `leading-relaxed ${large ? "text-[14px] text-foreground" : "text-[13.5px] text-foreground/85"}`;
  const subCls = `leading-relaxed ${large ? "text-[13.5px] text-foreground/80" : "text-[13px] text-foreground/75"}`;
  const markerCls = "font-mono-custom text-[10px] text-muted-foreground shrink-0 pt-[3px]";

  const parsed = (text: string) => <ParsedText text={text} {...textProps} />;

  const renderSubClauses = (subClauses?: SubClause[]) => {
    if (!subClauses || subClauses.length === 0) return null;
    return (
      <div className={`mt-2 ml-1 space-y-1.5 border-l-2 pl-3 ${large ? "border-border" : "border-border/60"}`}>
        {subClauses.map((sc) => (
          <div key={sc.letter} className="flex gap-2.5">
            <span className={markerCls}>({sc.letter})</span>
            <div className="flex-1 min-w-0">
              <p className={subCls}>{parsed(sc.text)}</p>
              {sc.sub_sub_clauses && sc.sub_sub_clauses.length > 0 && (
                <div className="mt-1.5 space-y-1">
                  {sc.sub_sub_clauses.map((ssc) => (
                    <div key={ssc.roman} className="flex gap-2.5">
                      <span className={`${markerCls} w-7`}>({ssc.roman})</span>
                      <p className={`flex-1 min-w-0 ${subCls}`}>{parsed(ssc.text)}</p>
                    </div>
                  ))}
                </div>
              )}
              {sc.text_after && <p className={`mt-1.5 ${subCls}`}>{parsed(sc.text_after)}</p>}
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <>
      {clauses.map((clause, ci) => (
        <div key={ci} className="flex gap-3">
          {clause.number != null && (
            <span
              className={`font-mono-custom text-[11px] text-muted-foreground shrink-0 pt-[3px] text-right ${large ? "w-6" : "w-5"}`}
            >
              {formatNumber(clause.number)}
            </span>
          )}
          <div className="flex-1 min-w-0">
            <p className={clauseCls}>{parsed(clause.text)}</p>
            {renderSubClauses(clause.sub_clauses)}
            {clause.definitions && clause.definitions.length > 0 && (
              <div className="mt-2.5 space-y-2.5">
                {clause.definitions.map((d) => (
                  <div key={d.term}>
                    <p className={clauseCls}>
                      <strong className="font-semibold text-foreground">“{d.term}”</strong>
                      {parsed(definitionText(d))}
                    </p>
                    {renderSubClauses(d.sub_clauses)}
                  </div>
                ))}
              </div>
            )}
            {clause.text_after && <p className={`mt-2 ${clauseCls}`}>{parsed(clause.text_after)}</p>}
          </div>
        </div>
      ))}
    </>
  );
}

// ─── Plain-language explanation ───────────────────────────────────────────────

export function PlainLanguage({ text, query = "" }: { text: string; query?: string }) {
  return (
    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
      <div className="font-mono-custom text-[9px] font-semibold uppercase tracking-widest text-green-700 mb-1.5">
        Plain Language
      </div>
      <p className="text-[13.5px] text-green-900 leading-relaxed">
        <Highlight text={text} query={query} />
      </p>
    </div>
  );
}
