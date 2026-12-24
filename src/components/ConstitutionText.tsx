import { Article, Clause, SubClause, definitionText, normalize } from "@/lib/constitution";

// ─── Highlight ────────────────────────────────────────────────────────────────

export function Highlight({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>;
  const idx = normalize(text).indexOf(normalize(query));
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-yellow-200 text-fk-charcoal rounded-sm px-0.5">
        {text.slice(idx, idx + query.length)}
      </mark>
      {text.slice(idx + query.length)}
    </>
  );
}

// ─── ParsedText (cross-references) ───────────────────────────────────────────

export function ParsedText({
  text,
  articleMap,
  onArticleOpen,
}: {
  text: string;
  articleMap: Map<number, Article>;
  onArticleOpen: (a: Article) => void;
}) {
  const parts = text.split(/(Article\s+\d+)/g);
  return (
    <>
      {parts.map((part, i) => {
        const match = part.match(/^Article\s+(\d+)$/);
        if (match) {
          const n = parseInt(match[1], 10);
          const art = articleMap.get(n);
          if (art) {
            return (
              <button
                key={i}
                onClick={() => onArticleOpen(art)}
                className="text-green-700 font-semibold underline decoration-dotted underline-offset-2 hover:text-green-900 cursor-pointer transition-colors"
              >
                {part}
              </button>
            );
          }
        }
        return <span key={i}>{part}</span>;
      })}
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
}

export function ClauseList({ clauses, articleMap, onArticleOpen, large = false }: ClauseListProps) {
  const clauseCls = `leading-relaxed ${large ? "text-[14px] text-foreground" : "text-[13.5px] text-foreground/85"}`;
  const subCls = `leading-relaxed ${large ? "text-[13.5px] text-foreground/80" : "text-[13px] text-foreground/75"}`;
  const markerCls = "font-mono-custom text-[10px] text-muted-foreground shrink-0 pt-[3px]";

  const parsed = (text: string) => (
    <ParsedText text={text} articleMap={articleMap} onArticleOpen={onArticleOpen} />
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
              ({clause.number})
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
