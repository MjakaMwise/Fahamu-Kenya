import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { REGIONS } from "@/lib/regions";

const constitution = JSON.parse(readFileSync("public/data/constitution.json", "utf8"));

describe("the county plates", () => {
  it("cover the 47 counties of the First Schedule once each", () => {
    const numbers = REGIONS.flatMap(({ from, to }) => Array.from({ length: to - from + 1 }, (_, i) => from + i));
    const official = constitution.schedules[0].counties.map((county: { number: number }) => county.number);
    expect(numbers).toEqual(official);
  });
});
