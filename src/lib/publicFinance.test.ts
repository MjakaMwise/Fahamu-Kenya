import { BUDGET, DEBT, DEBT_SERVICE, KEY_FIGURES, NOTES, REVENUE } from "@/lib/publicFinance";

const years = (rows: { year: string }[]) => rows.map(({ year }) => year);

describe("public finance figures", () => {
  it("are in order, with the same years in both debt tables", () => {
    expect(years(REVENUE)).toEqual([...new Set(years(REVENUE))].sort());
    expect(years(DEBT)).toEqual([...new Set(years(DEBT))].sort());
    expect(years(DEBT_SERVICE)).toEqual(years(DEBT));
  });

  it("have budget sectors that add up to the total and the road levy", () => {
    const sectors = BUDGET.sectors.reduce((sum, { amount }) => sum + amount, 0);
    // Each amount is rounded to 0.1, so the sum may be a few tenths off
    expect(sectors).toBeCloseTo(BUDGET.total + BUDGET.roadLevy, 0);
  });

  it("show the latest year on the cards", () => {
    const { collected, target, year } = REVENUE[REVENUE.length - 1];
    expect(KEY_FIGURES.revenue.value).toBe(`KES ${(collected / 1000).toFixed(2)}T`);
    expect(KEY_FIGURES.revenue.sub).toContain(year);
    const rate = Number(KEY_FIGURES.revenue.sub.match(/([\d.]+)% of target/)[1]);
    expect(Math.abs(rate - (collected / target) * 100)).toBeLessThan(0.2);
    expect(KEY_FIGURES.debt.sub).toContain(`June 20${DEBT[DEBT.length - 1].year.slice(-2)}`);
    for (const { value, sub } of Object.values(KEY_FIGURES)) expect(`${value} ${sub}`).not.toMatch(/undefined|NaN/);
  });

  it("explain why the budget sectors add up to more than the total", () => {
    expect(NOTES).toMatch(/^Budget rows add up to KES [\d,]+\.\dB because they include KES [\d.]+B of securitised road levy/);
  });
});
