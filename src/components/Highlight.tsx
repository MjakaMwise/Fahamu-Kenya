import { ReactNode } from "react";
import { TextRange, findMatches } from "@/lib/search";

interface MarkedTextProps {
  text: string;
  /** Places in the whole text, also when only a part of it is shown */
  matches: TextRange[];
  from?: number;
  to?: number;
}

/** The text from one position to another, with the search matches inside it marked */
export function MarkedText({ text, matches, from = 0, to = text.length }: MarkedTextProps) {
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
  return <>{nodes}</>;
}

export function Highlight({ text, query = "" }: { text: string; query?: string }) {
  return <MarkedText text={text} matches={findMatches(text, query)} />;
}
