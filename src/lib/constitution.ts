// Types, search and cross-references for the Constitution page.

// ─── Data ─────────────────────────────────────────────────────────────────────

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

/**
 * Each schedule has its own layout, so its number tells which fields it has.
 * An editor_note is this site's own remark. It is not part of the official text.
 */
interface ScheduleBase<N extends number> {
  number: N;
  title: string;
  /** The articles that the schedule belongs to, such as "Article 6(1)" */
  description: string;
  simple_explanation?: string;
}

export interface CountiesSchedule extends ScheduleBase<1> {
  counties: { number: number; name: string }[];
}

export interface NationalSymbol {
  symbol: string;
  description?: string;
  note?: string;
  verses_swahili?: string[][];
  verses_english?: string[][];
  editor_note?: string;
}

export interface SymbolsSchedule extends ScheduleBase<2> {
  items: NationalSymbol[];
}

export interface OathsSchedule extends ScheduleBase<3> {
  oaths: { title: string; text: string }[];
}

export interface GovernmentFunction {
  number: number;
  text: string;
  sub_items?: SubClause[];
}

export interface FunctionsSchedule extends ScheduleBase<4> {
  parts: {
    part: number;
    title: string;
    intro?: string;
    functions: GovernmentFunction[];
    editor_note?: string;
  }[];
}

export interface LegislationSchedule extends ScheduleBase<5> {
  chapters: { chapter: string; legislation: { subject: string; time_limit: string }[] }[];
}

export interface TransitionalSchedule extends ScheduleBase<6> {
  parts: {
    part: number;
    title: string;
    sections: { number: number; title: string; subsections: Clause[]; editor_note?: string }[];
  }[];
}

export type Schedule =
  | CountiesSchedule
  | SymbolsSchedule
  | OathsSchedule
  | FunctionsSchedule
  | LegislationSchedule
  | TransitionalSchedule;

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

// ─── Articles and schedules by number ─────────────────────────────────────────

/** Points to one article or one schedule */
export interface ProvisionRef {
  kind: "article" | "schedule";
  number: number;
}

/** The id of the card that shows an article or schedule on the page */
export function provisionId(ref: ProvisionRef): string {
  return `${ref.kind}-${ref.number}`;
}

const ORDINALS = ["First", "Second", "Third", "Fourth", "Fifth", "Sixth"];

/** "First Schedule" to "Sixth Schedule" */
export function scheduleName(number: number): string {
  return `${ORDINALS[number - 1]} Schedule`;
}

export function provisionName(ref: ProvisionRef): string {
  return ref.kind === "article" ? `Article ${ref.number}` : scheduleName(ref.number);
}

/** The Fourth Schedule's functions have the same shape as clauses, under another name */
export function functionClauses(functions: GovernmentFunction[]): Clause[] {
  return functions.map(({ number, text, sub_items }) => ({ number, text, sub_clauses: sub_items }));
}

// ─── Cross-references ─────────────────────────────────────────────────────────

export interface TextPiece {
  text: string;
  /** Set when this piece of text names an article or a schedule */
  ref?: ProvisionRef;
}

// "12", "12(3)", "97(1) (c)" or "98 (1) (b), (c) and (d)"
const ARTICLE_NUMBER = String.raw`\d+(?:(?:,|\s+and|\s+or|\s+to)?\s*\((?:\d+|[a-z]+)\))*`;
// "Article 12", "Articles 10 and 232" or "Articles 110 to 113, Articles 122 and 123"
const ARTICLE_LIST = String.raw`\bArticles?\s+${ARTICLE_NUMBER}(?:(?:,\s*(?:and\s+|or\s+)?|\s+(?:and|or|to)\s+)(?:Articles?\s+)?${ARTICLE_NUMBER})*`;
const REFERENCES = new RegExp(`${ARTICLE_LIST}|\\b(?:${ORDINALS.join("|")})\\s+[Ss]chedule\\b`, "g");

/** The Sixth Schedule also quotes the former Constitution, whose articles are not on this page */
const FORMER_CONSTITUTION = /^\s*(?:of the former Constitution|read as follows)/i;

/** Splits a text so that each article or schedule it names can become a link */
export function splitReferences(text: string): TextPiece[] {
  const pieces: TextPiece[] = [];
  let done = 0;
  const add = (start: number, end: number, ref: ProvisionRef) => {
    if (start > done) pieces.push({ text: text.slice(done, start) });
    pieces.push({ text: text.slice(start, end), ref });
    done = end;
  };

  for (const match of text.matchAll(REFERENCES)) {
    const start = match.index ?? 0;
    const end = start + match[0].length;
    if (FORMER_CONSTITUTION.test(text.slice(end))) continue;

    const ordinal = ORDINALS.findIndex((o) => match[0].startsWith(o));
    if (ordinal >= 0) {
      add(start, end, { kind: "schedule", number: ordinal + 1 });
      continue;
    }
    // Link "Article 12" as a whole, and only the numbers in "Articles 10 and 232"
    for (const item of match[0].matchAll(/Article\s+(\d+)|(?<![(\d])(\d+)/g)) {
      const from = start + (item.index ?? 0);
      add(from, from + item[0].length, { kind: "article", number: Number(item[1] ?? item[2]) });
    }
  }
  if (done < text.length) pieces.push({ text: text.slice(done) });
  return pieces;
}

// ─── Search ───────────────────────────────────────────────────────────────────

/** Lower-cases and straightens quotes, so a typed ' or " finds the printed ’ or “. Keeps the length. */
export function normalize(text: string): string {
  return text.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
}

/** Splits a text into the parts that match the search and the parts between them */
export function splitMatches(text: string, query: string): { text: string; match: boolean }[] {
  const wanted = normalize(query);
  if (!wanted) return [{ text, match: false }];
  const searched = normalize(text);
  const parts: { text: string; match: boolean }[] = [];
  let done = 0;
  for (let at = searched.indexOf(wanted); at >= 0; at = searched.indexOf(wanted, done)) {
    if (at > done) parts.push({ text: text.slice(done, at), match: false });
    done = at + wanted.length;
    parts.push({ text: text.slice(at, done), match: true });
  }
  if (done < text.length || parts.length === 0) parts.push({ text: text.slice(done), match: false });
  return parts;
}

/** A definition starts with a comma or a space after the term it explains */
export function definitionText(d: Definition): string {
  return `${d.definition.startsWith(",") ? "" : " "}${d.definition}`;
}

function subClauseTexts(subClauses: SubClause[] = []): string[] {
  return subClauses.flatMap((sc) => [
    sc.text,
    ...(sc.sub_sub_clauses ?? []).map((ssc) => ssc.text),
    sc.text_after ?? "",
  ]);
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

/** Every text shown for an article */
export function articleTexts(article: Article): string[] {
  return [
    provisionName({ kind: "article", number: article.number }),
    article.title,
    article.simple_explanation ?? "",
    ...article.clauses.flatMap(clauseTexts),
  ];
}

function scheduleBody(schedule: Schedule): string[] {
  switch (schedule.number) {
    case 1:
      return schedule.counties.map((c) => c.name);
    case 2:
      return schedule.items.flatMap((item) => [
        item.symbol,
        item.description ?? "",
        item.note ?? "",
        // One text per verse, so that words from two lines are found together
        ...[...(item.verses_swahili ?? []), ...(item.verses_english ?? [])].map((v) => v.join(" ")),
      ]);
    case 3:
      return schedule.oaths.flatMap((o) => [o.title, o.text]);
    case 4:
      return schedule.parts.flatMap((p) => [
        p.title,
        p.intro ?? "",
        ...functionClauses(p.functions).flatMap(clauseTexts),
      ]);
    case 5:
      return schedule.chapters.flatMap((c) => [
        c.chapter,
        ...c.legislation.flatMap((l) => [l.subject, l.time_limit]),
      ]);
    case 6:
      return schedule.parts.flatMap((p) => [
        p.title,
        ...p.sections.flatMap((s) => [s.title, ...s.subsections.flatMap(clauseTexts)]),
      ]);
  }
}

/** Every text shown for a schedule */
export function scheduleTexts(schedule: Schedule): string[] {
  return [
    provisionName({ kind: "schedule", number: schedule.number }),
    schedule.title,
    schedule.description,
    schedule.simple_explanation ?? "",
    ...scheduleBody(schedule),
  ];
}

export interface SearchMatches {
  articles: Set<number>;
  schedules: Set<number>;
}

/** The articles and schedules that contain the search words, or null when nothing is searched */
export function findMatches(data: ConstitutionData, query: string): SearchMatches | null {
  const wanted = normalize(query);
  if (!wanted) return null;
  const found = (texts: string[]) => texts.some((text) => normalize(text).includes(wanted));
  return {
    articles: new Set(
      data.chapters
        .flatMap((c) => c.articles)
        .filter((a) => found(articleTexts(a)))
        .map((a) => a.number)
    ),
    schedules: new Set(data.schedules.filter((s) => found(scheduleTexts(s))).map((s) => s.number)),
  };
}

/** "12 articles and 1 schedule" */
export function matchSummary({ articles, schedules }: SearchMatches): string {
  const count = (n: number, noun: string) => `${n} ${noun}${n === 1 ? "" : "s"}`;
  const found = [
    ...(articles.size > 0 ? [count(articles.size, "article")] : []),
    ...(schedules.size > 0 ? [count(schedules.size, "schedule")] : []),
  ];
  return found.length > 0 ? found.join(" and ") : "No articles or schedules";
}
