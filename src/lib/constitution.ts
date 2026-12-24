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

export interface ConstitutionData {
  title: string;
  year: number;
  gazette?: string;
  assented?: string;
  promulgated?: string;
  source_url?: string;
  preamble: string;
  chapters: Chapter[];
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

export function buildArticleMap(chapters: Chapter[]): Map<number, Article> {
  const map = new Map<number, Article>();
  chapters.forEach((ch) => ch.articles.forEach((a) => map.set(a.number, a)));
  return map;
}

/** Lower-cases and straightens quotes, so a typed ' or " finds the printed ’ or “. Keeps the length. */
export function normalize(text: string): string {
  return text.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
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
  if (!q) return true;
  const nq = normalize(q);
  return [art.title, art.simple_explanation ?? "", ...art.clauses.flatMap(clauseTexts)].some(
    (text) => normalize(text).includes(nq)
  );
}
