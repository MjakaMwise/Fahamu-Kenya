import { articleTexts, provisionId, scheduleTexts, splitReferences } from "@/lib/constitution";
import { constitutionData } from "@/test/dataFiles";

// Checks that public/data/constitution.json is complete. The Constitution has 264 articles in
// 18 chapters, and six schedules.

const { chapters, schedules, preamble, source_url } = constitutionData();
const articles = chapters.flatMap((chapter) => chapter.articles);

describe("the text of the Constitution", () => {
  it("has 18 chapters, 264 articles and six schedules, in order", () => {
    expect(chapters.map(({ number }) => number)).toEqual(Array.from({ length: 18 }, (_, i) => i + 1));
    expect(articles.map(({ number }) => number)).toEqual(Array.from({ length: 264 }, (_, i) => i + 1));
    expect(schedules.map(({ number }) => number)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(preamble).toMatch(/^We, the people of Kenya/);
    expect(source_url).toMatch(/^https:\/\//);
  });

  it("puts each article of a divided chapter in one part", () => {
    const divided = chapters.filter(({ parts }) => parts?.length);
    expect(divided.map(({ number }) => number)).toEqual([4, 5, 7, 8, 9, 10, 11, 12, 13, 14]);
    for (const { number, parts, articles: own } of divided) {
      const listed = parts.flatMap((part) => part.articles.map((article) => [article, part.number]));
      expect([number, listed]).toEqual([number, own.map((article) => [article.number, article.part])]);
    }
  });

  it("has a title, a text and an explanation for every article and schedule", () => {
    for (const article of articles) {
      expect([article.number, !!article.title, !!article.simple_explanation]).toEqual([article.number, true, true]);
      expect(article.clauses.length).toBeGreaterThan(0);
    }
    for (const schedule of schedules) {
      expect([schedule.number, !!schedule.title, !!schedule.simple_explanation]).toEqual([schedule.number, true, true]);
    }
  });

  it("refers only to articles and schedules that exist", () => {
    const known = new Set([
      ...articles.map(({ number }) => provisionId({ kind: "article", number })),
      ...schedules.map(({ number }) => provisionId({ kind: "schedule", number })),
    ]);
    const texts = [...articles.flatMap(articleTexts), ...schedules.flatMap(scheduleTexts)];
    const references = texts.flatMap(splitReferences).flatMap(({ ref }) => (ref ? [provisionId(ref)] : []));
    expect(references.length).toBeGreaterThan(200);
    expect(references.filter((id) => !known.has(id))).toEqual([]);
  });

  it("has no stray spaces or broken characters", () => {
    const texts = [...articles.flatMap(articleTexts), ...schedules.flatMap(scheduleTexts), preamble];
    expect(texts.filter((text) => /\s{2,}|^\s|\s$|\uFFFD/.test(text))).toEqual([]);
  });
});
