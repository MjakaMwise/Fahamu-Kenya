import { anyMatches, findMatches } from "@/lib/search";

describe("the search", () => {
  it.each([
    ["1963-1978", "in office 1963–1978", "1963–1978"],
    ["taita taveta", "Taita/Taveta County", "Taita/Taveta"],
    // As a phone keyboard leaves it, with a space after the word
    ["murang'a ", "The road to Murang’a", "Murang’a"],
  ])("reads the typed “%s” as in “%s”", (query, text, printed) => {
    expect(anyMatches(["Something else", text], query)).toBe(true);
    expect(findMatches(text, query).map(([start, end]) => text.slice(start, end))).toEqual([printed]);
  });

  it("finds nothing for an empty query", () => {
    expect(findMatches("Taita/Taveta", " ")).toEqual([]);
  });
});
