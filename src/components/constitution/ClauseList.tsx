import { MarkedText } from "@/components/Highlight";
import { type Clause, type Definition, type SubClause, definitionText, quotedTerm } from "@/lib/constitution";
import { findMatches } from "@/lib/search";
import { ProvisionText, type ReaderProps } from "./ProvisionText";

interface ClauseListProps extends ReaderProps {
  clauses: Clause[];
  /** Slightly larger type, used in the reader window */
  large?: boolean;
  /** The Fourth Schedule numbers its items "1." where articles use "(1)" */
  numberStyle?: "brackets" | "dot";
}

export function ClauseList({
  clauses,
  large = false,
  numberStyle = "brackets",
  ...reader
}: ClauseListProps) {
  const clauseCls = `leading-relaxed ${large ? "text-[14px] text-foreground" : "text-[13.5px] text-foreground/85"}`;
  const subCls = `leading-relaxed ${large ? "text-[13.5px] text-foreground/80" : "text-[13px] text-foreground/75"}`;
  const markerCls = "font-mono-custom text-[10px] text-muted-foreground shrink-0 pt-[3px]";

  const renderSubClauses = (subClauses?: SubClause[]) => {
    if (!subClauses || subClauses.length === 0) return null;
    return (
      <div className={`mt-2 ml-1 space-y-1.5 border-l-2 pl-3 ${large ? "border-border" : "border-border/60"}`}>
        {subClauses.map((sc) => (
          <div key={sc.letter} className="flex gap-2.5">
            <span className={markerCls}>({sc.letter})</span>
            <div className="flex-1 min-w-0">
              <p className={subCls}>
                <ProvisionText text={sc.text} {...reader} />
              </p>
              {sc.sub_sub_clauses && sc.sub_sub_clauses.length > 0 && (
                <div className="mt-1.5 space-y-1">
                  {sc.sub_sub_clauses.map((ssc) => (
                    <div key={ssc.roman} className="flex gap-2.5">
                      <span className={`${markerCls} w-7`}>({ssc.roman})</span>
                      <p className={`flex-1 min-w-0 ${subCls}`}>
                        <ProvisionText text={ssc.text} {...reader} />
                      </p>
                    </div>
                  ))}
                </div>
              )}
              {sc.text_after && (
                <p className={`mt-1.5 ${subCls}`}>
                  <ProvisionText text={sc.text_after} {...reader} />
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderDefinition = (d: Definition) => {
    const text = definitionText(d);
    const afterTerm = quotedTerm(d).length;
    return (
      <p className={clauseCls}>
        <strong className="font-semibold text-foreground">
          <MarkedText text={text} matches={findMatches(text, reader.query)} to={afterTerm} />
        </strong>
        <ProvisionText text={text} from={afterTerm} {...reader} />
      </p>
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
              {numberStyle === "dot" ? `${clause.number}.` : `(${clause.number})`}
            </span>
          )}
          <div className="flex-1 min-w-0">
            <p className={clauseCls}>
              <ProvisionText text={clause.text} {...reader} />
            </p>
            {renderSubClauses(clause.sub_clauses)}
            {clause.definitions && clause.definitions.length > 0 && (
              <div className="mt-2.5 space-y-2.5">
                {clause.definitions.map((d) => (
                  <div key={d.term}>
                    {renderDefinition(d)}
                    {renderSubClauses(d.sub_clauses)}
                  </div>
                ))}
              </div>
            )}
            {clause.text_after && (
              <p className={`mt-2 ${clauseCls}`}>
                <ProvisionText text={clause.text_after} {...reader} />
              </p>
            )}
          </div>
        </div>
      ))}
    </>
  );
}
