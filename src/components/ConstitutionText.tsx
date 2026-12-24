import { Fragment, ReactNode } from "react";
import {
  Article,
  Clause,
  SubClause,
  TextRange,
  definitionText,
  findCitations,
  findMatches,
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

export function Highlight({ text, query }: { text: string; query: string }) {
  return <>{markMatches(text, findMatches(text, query), 0, text.length)}</>;
}

// ─── ParsedText (cross-references) ───────────────────────────────────────────

interface ParsedTextProps {
  text: string;
  articleMap: Map<number, Article>;
  onArticleOpen: (a: Article) => void;
  /** Search words to mark in the text */
  query?: string;
}

export function ParsedText({ text, articleMap, onArticleOpen, query = "" }: ParsedTextProps) {
  const matches = findMatches(text, query);
  const part = (from: number, to: number) => markMatches(text, matches, from, to);
  const nodes: ReactNode[] = [];
  let pos = 0;
  findCitations(text).forEach(({ range: [start, end], article }) => {
    const art = articleMap.get(article);
    if (!art) return;
    // Browsers may break the line on either side of a button, so keep “(” and “),” with it,
    // but not the start of another citation, as in “Article 10/Article 11”
    const lineStart = pos + text.slice(pos, start).search(/\S*$/);
    const lineEnd = end + text.slice(end).match(/^(?:(?!Article)[^\s—])*—?/)[0].length;
    // In a list such as “Articles 177 and 180”, the second link is only a number
    const isBareNumber = !text.startsWith("Article", start);
    nodes.push(
      <Fragment key={start}>
        <span>{part(pos, lineStart)}</span>
        <span className="whitespace-nowrap">
          {part(lineStart, start)}
          <button
            onClick={() => onArticleOpen(art)}
            aria-label={isBareNumber ? `Article ${article}` : undefined}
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

// ─── Clauses ──────────────────────────────────────────────────────────────────

interface ClauseListProps {
  clauses: Clause[];
  articleMap: Map<number, Article>;
  onArticleOpen: (a: Article) => void;
  /** Slightly larger type, used in the article modal */
  large?: boolean;
  /** Search words to mark in the text */
  query?: string;
  /** How a clause number is printed */
  formatNumber?: (n: number) => string;
}

export function ClauseList({
  clauses,
  articleMap,
  onArticleOpen,
  large = false,
  query,
  formatNumber = (n) => `(${n})`,
}: ClauseListProps) {
  const clauseCls = `leading-relaxed ${large ? "text-[14px] text-foreground" : "text-[13.5px] text-foreground/85"}`;
  const subCls = `leading-relaxed ${large ? "text-[13.5px] text-foreground/80" : "text-[13px] text-foreground/75"}`;
  const markerCls = "font-mono-custom text-[10px] text-muted-foreground shrink-0 pt-[3px]";

  const parsed = (text: string) => (
    <ParsedText text={text} articleMap={articleMap} onArticleOpen={onArticleOpen} query={query} />
  );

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
