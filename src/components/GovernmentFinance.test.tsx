import { render, screen, within } from "@testing-library/react";
import GovernmentFinance from "@/components/GovernmentFinance";

describe("GovernmentFinance", () => {
  it("gives the figures of each chart in a table too", () => {
    render(<GovernmentFinance />);
    const latest = [
      ["KRA Revenue Trend", "2025/26 2,844 2,977"],
      ["KRA Tax Heads — FY 2025/26", "PAYE 598.8"],
      ["Public Debt Growth", "2025/26 13,120.9 70.4"],
      ["Domestic vs External Debt", "2025/26 7,327.2 5,793.7"],
      ["Budget Sector Allocations — FY 2026/27", "County Govts 428.0"],
      ["Debt Service Trend", "2025/26 716.1 1,156.0"],
    ];
    for (const [title, row] of latest) {
      const table = screen.getByRole("table", { name: title, hidden: true });
      expect(within(table).getByRole("row", { name: row, hidden: true })).toBeInTheDocument();
      expect(table).not.toHaveTextContent(/undefined|NaN/);
    }
    expect(screen.getAllByRole("table", { hidden: true })).toHaveLength(latest.length);
  });
});
