import { anyMatches, findMatches } from "@/lib/search";

describe("search", () => {
  it.each([
    ["ignores capitals", "The people’s People", "PEOPLE", ["people", "People"]],
    ["ignores the shape of quotes", "the people’s will", "people's", ["people’s"]],
    ["reads a slash as a space", "Taita/Taveta", "taita taveta", ["Taita/Taveta"]],
    ["reads a hyphen as a space", "the Auditor-General", "auditor general", ["Auditor-General"]],
    ["ignores the space that a phone adds after a word", "for five years", "five ", ["five"]],
    ["finds nothing without a match", "nothing here", "xyzzy", []],
    ["finds nothing without a query", "nothing here", " ", []],
    ["finds nothing for a hyphen alone", "the Auditor-General", "-", []],
  ])("%s", (_, text, query, found) => {
    expect(findMatches(text, query).map(([start, end]) => text.slice(start, end))).toEqual(found);
    expect(anyMatches(["another text", text], query)).toBe(found.length > 0);
  });
});
