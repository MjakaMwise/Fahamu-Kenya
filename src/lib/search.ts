/**
 * Lower-cases and straightens quotes, so a typed ' or " finds the printed ’ or “.
 * Reads “/” and dashes as spaces, so “Taita Taveta” finds “Taita/Taveta” and a typed
 * “1963-1978” finds the printed “1963–1978”. Keeps the length.
 */
function normalize(text: string): string {
  return text.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[/–—-]/g, " ");
}

/** Phone keyboards add a space after a word, so spaces around the query do not count */
function normalizeQuery(query: string): string {
  return normalize(query).trim();
}

/** A stretch of a text: from start up to, but not including, end */
export type TextRange = [start: number, end: number];

/** Every place where the query occurs in the text */
export function findMatches(text: string, query: string): TextRange[] {
  const q = normalizeQuery(query);
  if (!q) return [];
  const normalized = normalize(text);
  const matches: TextRange[] = [];
  for (let i = normalized.indexOf(q); i !== -1; i = normalized.indexOf(q, i + q.length)) {
    matches.push([i, i + q.length]);
  }
  return matches;
}

export function anyMatches(texts: string[], query: string): boolean {
  const q = normalizeQuery(query);
  return q !== "" && texts.some((text) => normalize(text).includes(q));
}

/** Whether there is anything to search for: a dot or a hyphen alone is not */
export function isSearch(query: string): boolean {
  return /[\p{L}\p{N}]/u.test(query);
}
