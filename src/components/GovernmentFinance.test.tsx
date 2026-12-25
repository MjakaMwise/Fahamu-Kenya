import { render, screen, within } from "@testing-library/react";
import GovernmentFinance from "@/components/GovernmentFinance";
import { BUDGET, DEBT, DEBT_SERVICE, REVENUE, TAXES } from "@/lib/publicFinance";

const last = <Row,>(rows: Row[]) => rows[rows.length - 1];
const whole = (amount: number) => amount.toLocaleString("en-KE");
const tenths = (amount: number) => amount.toLocaleString("en-KE", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

describe("GovernmentFinance", () => {
  it("gives the figures of each chart in a table too", () => {
    render(<GovernmentFinance />);
    const [revenue, debt, service, tax, sector] = [last(REVENUE), last(DEBT), last(DEBT_SERVICE), TAXES.heads[0], BUDGET.sectors[0]];
    const latest = [
      ["KRA Revenue Trend", `${revenue.year} ${whole(revenue.collected)} ${whole(revenue.target)}`],
      [`KRA Tax Heads — FY ${TAXES.year}`, `${tax.head} ${tenths(tax.amount)}`],
      ["Public Debt Growth", `${debt.year} ${tenths(debt.total)} ${tenths(debt.debtToGdp)}`],
      ["Domestic vs External Debt", `${debt.year} ${tenths(debt.domestic)} ${tenths(debt.external)}`],
      [`Budget Sector Allocations — FY ${BUDGET.year}`, `${sector.sector} ${tenths(sector.amount)}`],
      ["Debt Service Trend", `${service.year} ${tenths(service.external)} ${tenths(service.domestic)}`],
    ];
    for (const [title, row] of latest) {
      const table = screen.getByRole("table", { name: title, hidden: true });
      expect(within(table).getByRole("row", { name: row, hidden: true })).toBeInTheDocument();
      expect(table).not.toHaveTextContent(/undefined|NaN/);
    }
    expect(screen.getAllByRole("table", { hidden: true })).toHaveLength(latest.length);
  });
});
