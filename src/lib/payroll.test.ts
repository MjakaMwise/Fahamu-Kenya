import { officePay } from "@/lib/government";
import { payrollGroups } from "@/lib/payroll";
import { governmentData } from "@/test/dataFiles";

const gov = governmentData();
const groups = payrollGroups(gov);
const group = (name: string) => groups.find((g) => g.name === name);
const row = (title: string) => groups.flatMap(({ rows }) => rows).find((r) => r.title === title);

describe("payrollGroups", () => {
  it("adds up the rows of each institution", () => {
    for (const { rows, count, monthly } of groups) {
      expect(rows.length).toBeGreaterThan(0);
      expect(count).toBe(rows.reduce((sum, r) => sum + r.count, 0));
      expect(monthly).toBe(rows.reduce((sum, r) => sum + r.count * r.pay, 0));
    }
  });

  it("counts every member of Parliament once: 349 and 67, and the two Speakers", () => {
    expect(group("Parliament").count).toBe(349 + 67 + 2);
  });

  it("counts the seven judges of the Supreme Court once (Art. 163)", () => {
    const titles = ["Chief Justice", "Deputy Chief Justice", "Other Supreme Court Judges"];
    expect(titles.reduce((sum, title) => sum + row(title).count, 0)).toBe(7);
  });

  it("uses one figure for the other Supreme Court judges, so they must all earn the same", () => {
    const judges = gov.office("chief_justice").children.filter(({ id }) => id.startsWith("sc_"));
    for (const judge of judges) expect(officePay(judge)).toEqual(officePay(judges[0]));
  });

  it("takes the middle of a pay range and marks it as an estimate", () => {
    const { min, max } = officePay(gov.office("high_court"));
    expect(row("High Court Judges")).toMatchObject({ pay: Math.round((min + max) / 2), estimated: true });
    expect(row("County Executive Committee Members").estimated).toBe(true);
    expect(row("President").estimated).toBe(false);
  });
});
