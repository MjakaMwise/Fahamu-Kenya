import {
  type ProvisionRef,
  provisionId,
  provisionName,
  splitMatches,
  splitReferences,
} from "@/lib/constitution";

/** Text with every match of the search marked */
export function Highlight({ text, query }: { text: string; query: string }) {
  return (
    <>
      {splitMatches(text, query).map((part, i) =>
        part.match ? (
          <mark key={i} className="bg-yellow-200 text-fk-charcoal rounded-sm px-0.5">
            {part.text}
          </mark>
        ) : (
          part.text
        )
      )}
    </>
  );
}

export interface ReaderProps {
  /** The search words to mark in the text; empty when nothing is searched */
  query: string;
  /** Opens the article or schedule that a cross-reference names */
  onOpen: (ref: ProvisionRef) => void;
}

/** Official text, with "Article 12" or "First Schedule" turned into a link */
export function ProvisionText({ text, query, onOpen }: ReaderProps & { text: string }) {
  return (
    <>
      {splitReferences(text).map(({ text: piece, ref }, i) =>
        ref ? (
          <a
            key={i}
            href={`#${provisionId(ref)}`}
            onClick={(e) => {
              // Leave "open in a new tab" to the browser
              if (e.metaKey || e.ctrlKey || e.shiftKey) return;
              e.preventDefault();
              onOpen(ref);
            }}
            aria-label={provisionName(ref)}
            className="whitespace-nowrap text-green-700 font-semibold underline decoration-dotted underline-offset-2 hover:text-green-900 transition-colors"
          >
            <Highlight text={piece} query={query} />
          </a>
        ) : (
          <Highlight key={i} text={piece} query={query} />
        )
      )}
    </>
  );
}
