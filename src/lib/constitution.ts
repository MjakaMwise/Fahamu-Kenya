// ─── Types (public/data/constitution.json) ───────────────────────────────────

export interface SubSubClause {
  roman: string;
  text: string;
}

export interface SubClause {
  letter: string;
  text: string;
  sub_sub_clauses?: SubSubClause[];
  /** Words that finish the sentence after the (i), (ii) list */
  text_after?: string;
}

export interface Definition {
  term: string;
  definition: string;
  sub_clauses?: SubClause[];
}

export interface Clause {
  number: number | null;
  text: string;
  sub_clauses?: SubClause[];
  definitions?: Definition[];
  /** Words that finish the sentence after the (a), (b) list */
  text_after?: string;
}

export interface Article {
  number: number;
  title: string;
  part?: number;
  clauses: Clause[];
  simple_explanation?: string;
}

export interface ChapterPart {
  number: number;
  title: string;
  articles: number[];
}

export interface Chapter {
  number: number;
  roman: string;
  title: string;
  parts?: ChapterPart[];
  articles: Article[];
}

export interface NationalSymbol {
  symbol: string;
  description?: string;
  note?: string;
  /** The anthem: a list of verses, each a list of lines */
  verses_swahili?: string[][];
  verses_english?: string[][];
}

export interface FunctionsPart {
  part: number;
  title: string;
  intro?: string;
  functions: { number: number; text: string; sub_items?: SubClause[] }[];
}

export interface LegislationGroup {
  chapter: string;
  legislation: { subject: string; time_limit: string }[];
}

export interface TransitionalPart {
  part: number;
  title: string;
  sections: { number: number; title: string; subsections: Clause[] }[];
}

/** Each schedule holds a different kind of content, under a key of its own */
export type Schedule = {
  title: string;
  /** The article that refers to the schedule, such as “Article 6(1)” */
  description: string;
  simple_explanation: string;
} & (
  | { number: 1; counties: { number: number; name: string }[] }
  | { number: 2; items: NationalSymbol[] }
  | { number: 3; oaths: { title: string; text: string }[] }
  | { number: 4; parts: FunctionsPart[] }
  | { number: 5; chapters: LegislationGroup[] }
  | { number: 6; parts: TransitionalPart[] }
);

export interface ConstitutionData {
  title: string;
  year: number;
  gazette?: string;
  assented?: string;
  promulgated?: string;
  source_url?: string;
  preamble: string;
  chapters: Chapter[];
  schedules: Schedule[];
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

export function buildArticleMap(chapters: Chapter[]): Map<number, Article> {
  const map = new Map<number, Article>();
  chapters.forEach((ch) => ch.articles.forEach((a) => map.set(a.number, a)));
  return map;
}

const ORDINALS = ["First", "Second", "Third", "Fourth", "Fifth", "Sixth"];

/** “First Schedule”: the name that the articles use */
export function scheduleName(number: number): string {
  return `${ORDINALS[number - 1]} Schedule`;
}

// ─── Search ──────────────────────────────────────────────────────────────────

/**
 * Lower-cases and straightens quotes, so a typed ' or " finds the printed ’ or “.
 * Reads “/” and “-” as spaces, so “Taita Taveta” finds “Taita/Taveta”. Keeps the length.
 */
function normalize(text: string): string {
  return text.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[/-]/g, " ");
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

function anyMatches(texts: string[], query: string): boolean {
  const q = normalizeQuery(query);
  return texts.some((text) => normalize(text).includes(q));
}

function subClauseTexts(subClauses: SubClause[] = []): string[] {
  return subClauses.flatMap((sc) => [
    sc.text,
    ...(sc.sub_sub_clauses ?? []).map((ssc) => ssc.text),
    sc.text_after ?? "",
  ]);
}

export function definitionText(d: Definition): string {
  return `${d.definition.startsWith(",") ? "" : " "}${d.definition}`;
}

function clauseTexts(clause: Clause): string[] {
  return [
    clause.text,
    ...subClauseTexts(clause.sub_clauses),
    ...(clause.definitions ?? []).flatMap((d) => [
      `“${d.term}”${definitionText(d)}`,
      ...subClauseTexts(d.sub_clauses),
    ]),
    clause.text_after ?? "",
  ];
}

export function articleMatches(art: Article, q: string): boolean {
  return anyMatches(
    [art.title, art.simple_explanation ?? "", ...art.clauses.flatMap(clauseTexts)],
    q
  );
}

/** Every text in a schedule, whatever its structure, except list markers such as “a” and “ii” */
function textsIn(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, child]) =>
    key === "letter" || key === "roman" ? [] : textsIn(child)
  );
}

export function scheduleMatches(schedule: Schedule, q: string): boolean {
  return anyMatches([scheduleName(schedule.number), ...textsIn(schedule)], q);
}

// ─── Cross-references ────────────────────────────────────────────────────────

/** “Article 10”, “Article 171 (4) (c)”, and lists such as “Articles 74, 141(3) and 152(4)” or “Articles 129 to 155” */
const CITATION = /Articles?\s+\d+(?:\s*\(\w+\))*(?:(?:,| and| or| to) \d+(?:\s*\(\w+\))*)*/g;
const CITED_NUMBER = /(Articles?\s+|, | and | or | to )(\d+)/g;

/** Where a text cites articles, and which ones. Each number in a list is a citation of its own. */
export function findCitations(text: string): { range: TextRange; article: number }[] {
  const citations: { range: TextRange; article: number }[] = [];
  for (const list of text.matchAll(CITATION)) {
    for (const cited of list[0].matchAll(CITED_NUMBER)) {
      const [matched, before, number] = cited;
      const end = list.index + cited.index + matched.length;
      // The first one includes the word “Article”
      const start = end - (before.startsWith("Article") ? matched : number).length;
      citations.push({ range: [start, end], article: Number(number) });
    }
  }
  return citations;
}
