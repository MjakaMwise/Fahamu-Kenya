import {
  definitionText,
  findMatches,
  functionClauses,
  matchSummary,
  provisionId,
  provisionName,
  splitMatches,
  splitReferences,
} from "@/lib/constitution";
import { constitutionData } from "@/test/dataFiles";

/** Writes a text with its links in brackets: "as [Article 12→article-12] says" */
const withLinks = (text: string) =>
  splitReferences(text)
    .map((piece) => (piece.ref ? `[${piece.text}→${provisionId(piece.ref)}]` : piece.text))
    .join("");

describe("names", () => {
  it("of articles and schedules", () => {
    expect(provisionName({ kind: "article", number: 43 })).toBe("Article 43");
    expect(provisionName({ kind: "schedule", number: 4 })).toBe("Fourth Schedule");
    expect(provisionId({ kind: "schedule", number: 4 })).toBe("schedule-4");
  });
});

describe("splitReferences", () => {
  it.each([
    ["subject to Article 12(3) (b)", "subject to [Article 12→article-12](3) (b)"],
    ["Articles 10 and 232", "Articles [10→article-10] and [232→article-232]"],
    ["in Article 98 (1) (b), (c) and (d), or", "in [Article 98→article-98] (1) (b), (c) and (d), or"],
    ["Articles 110 to 113, Articles 122 and 123", "Articles [110→article-110] to [113→article-113], Articles [122→article-122] and [123→article-123]"],
    ["set out in the Fourth Schedule", "set out in the [Fourth Schedule→schedule-4]"],
    ["within 60 days, under this Article", "within 60 days, under this Article"],
    ["Article 5 of the former Constitution", "Article 5 of the former Constitution"],
  ])("%s", (text, expected) => expect(withLinks(text)).toBe(expected));

  it("keeps every character of the text", () => {
    const text = "Despite Articles 10, 19 and 232, the First Schedule applies.";
    expect(splitReferences(text).map((piece) => piece.text).join("")).toBe(text);
  });
});

describe("search", () => {
  const data = constitutionData();

  it("marks each match and ignores capitals and the shape of quotes", () => {
    expect(splitMatches("The people’s People", "PEOPLE")).toEqual([
      { text: "The ", match: false },
      { text: "people", match: true },
      { text: "’s ", match: false },
      { text: "People", match: true },
    ]);
    expect(splitMatches("the people’s will", "people's")[1]).toEqual({ text: "people’s", match: true });
    expect(splitMatches("nothing here", "xyzzy")).toEqual([{ text: "nothing here", match: false }]);
  });

  it("looks through articles and schedules", () => {
    const { articles, schedules } = findMatches(data, "recall");
    expect(articles).toContain(104);
    expect(schedules).toContain(5);
    expect(findMatches(data, "Kirinyaga").schedules).toEqual(new Set([1]));
    expect(findMatches(data, "")).toBeNull();
  });

  it("sums up what it found", () => {
    expect(matchSummary({ articles: new Set([1]), schedules: new Set([1, 2]) })).toBe("1 article and 2 schedules");
    expect(matchSummary({ articles: new Set(), schedules: new Set() })).toBe("No articles or schedules");
  });
});

describe("text helpers", () => {
  it("put a space between a term and its definition, but none before a comma", () => {
    expect(definitionText({ term: "adult", definition: "means an individual" })).toBe(" means an individual");
    expect(definitionText({ term: "land", definition: ", includes water" })).toBe(", includes water");
  });

  it("read the functions of the Fourth Schedule as clauses", () => {
    expect(functionClauses([{ number: 1, text: "Agriculture", sub_items: [{ letter: "a", text: "crops" }] }])).toEqual([
      { number: 1, text: "Agriculture", sub_clauses: [{ letter: "a", text: "crops" }] },
    ]);
  });
});
