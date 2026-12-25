import { MarkedText } from "@/components/Highlight";
import { type ProvisionRef, provisionId, provisionName, splitReferences } from "@/lib/constitution";
import { findMatches } from "@/lib/search";

export interface ReaderProps {
  /** The search words to mark in the text; empty when nothing is searched */
  query: string;
  /** Opens the article or schedule that a cross-reference names */
  onOpen: (ref: ProvisionRef) => void;
}

interface ProvisionTextProps extends ReaderProps {
  text: string;
  /** Where to start, when the words before it are shown in their own way */
  from?: number;
}

/** Official text, with "Article 12" or "First Schedule" turned into a link */
export function ProvisionText({ text, from = 0, query, onOpen }: ProvisionTextProps) {
  // Looked up in the whole text, because a match can start in a link and end after it, as in "Article 12(3)"
  const matches = findMatches(text, query);
  let end = from;
  return (
    <>
      {splitReferences(text.slice(from)).map(({ text: piece, ref }) => {
        const start = end;
        end += piece.length;
        const marked = <MarkedText key={start} text={text} matches={matches} from={start} to={end} />;
        if (!ref) return marked;
        return (
          <a
            key={start}
            href={`#${provisionId(ref)}`}
            onClick={(e) => {
              // Leave "open in a new tab" to the browser
              if (e.metaKey || e.ctrlKey || e.shiftKey) return;
              e.preventDefault();
              onOpen(ref);
            }}
            aria-label={provisionName(ref)}
            className="whitespace-nowrap text-kenya-green font-semibold underline decoration-dotted underline-offset-2 hover:text-kenya-green transition-colors"
          >
            {marked}
          </a>
        );
      })}
    </>
  );
}
