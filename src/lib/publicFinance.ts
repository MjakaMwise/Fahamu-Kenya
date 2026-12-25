// Kenya's public finance figures, in KES billions, with their sources. The section's cards,
// charts and last lines all read them from here.

/** When the figures were last checked */
export const CHECKED = "December 2026";

/** Ordinary and agency revenue collected by the Kenya Revenue Authority, against its target at year end */
export const REVENUE = [
  { year: "2022/23", collected: 2166, target: 2273 },
  { year: "2023/24", collected: 2407, target: 2519 },
  { year: "2024/25", collected: 2571, target: 2555 },
  { year: "2025/26", collected: 2844, target: 2977 },
];

/** The rate officials gave for 2025/26. Dividing the two rounded amounts above gives 95.5% */
const COLLECTION_RATE = 95.6;

/** The largest taxes */
export const TAXES = {
  year: "2025/26",
  heads: [
    { head: "Customs", amount: 988.8 },
    { head: "PAYE", amount: 598.8 },
    { head: "Dom. VAT", amount: 355.3 },
    { head: "Corp Tax", amount: 347.1 },
  ],
};

/** Public debt at the end of June */
export const DEBT = [
  { year: "2022/23", domestic: 4832.1, external: 5446.6, debtToGdp: 71.9 },
  { year: "2023/24", domestic: 5408.8, external: 5171.7, debtToGdp: 67.5 },
  { year: "2024/25", domestic: 6326.0, external: 5488.5, debtToGdp: 69.9 },
  { year: "2025/26", domestic: 7327.2, external: 5793.7, debtToGdp: 70.4 },
].map((row) => ({ ...row, total: row.domestic + row.external }));

/** Principal and interest paid, without the repayment of Treasury bills */
export const DEBT_SERVICE = [
  { year: "2022/23", external: 405.0, domestic: 797.1 },
  { year: "2023/24", external: 773.4, domestic: 807.4 },
  { year: "2024/25", external: 579.0, domestic: 1143.1 },
  { year: "2025/26", external: 716.1, domestic: 1156.0 },
];

export const BUDGET = {
  year: "2026/27",
  source: "National Treasury's Mwananchi Guide, June 2026",
  total: 4820.4,
  totalToGdp: 23.2,
  deficit: 1145.2,
  deficitToGdp: 5.5,
  /** Spending from the securitised road levy, which the sectors include and the total leaves out */
  roadLevy: 32.7,
  sectors: [
    { sector: "Debt Interest & Pensions", amount: 1501.3 },
    { sector: "Education", amount: 784.5 },
    { sector: "Energy, Infrastructure & ICT", amount: 531.3 },
    { sector: "County Govts", amount: 428.0 },
    { sector: "Public Admin & Foreign Relations", amount: 373.7 },
    { sector: "Justice, Law & Order", amount: 363.9 },
    { sector: "Defence & Intelligence", amount: 316.2 },
    { sector: "Health", amount: 177.2 },
    { sector: "Environment, Water & Resources", amount: 121.2 },
    { sector: "Agriculture & Rural/Urban Dev.", amount: 111.7 },
    { sector: "Social Protection, Culture & Sport", amount: 94.3 },
    { sector: "General Economic Affairs", amount: 49.8 },
  ],
};

const GDP_GROWTH = { year: 2025, percent: 4.6 };

export const SOURCES =
  "National Treasury (Annual Public Debt Management Reports 2022/23, 2024/25 & 2025/26, Public Debt Bulletin June 2026, fourth-quarter budget review 2025/26, debt-to-GDP series, Mwananchi Guide FY 2026/27) · " +
  "Kenya Revenue Authority (annual results 2022/23 to 2025/26, annual report 2023/24, and the 2025/26 target given to the National Assembly in October 2026) · " +
  "KNBS Economic Survey 2026";

const inBillions = (amount: number) =>
  `KES ${amount.toLocaleString("en-KE", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}B`;
const inTrillions = (amount: number) => `KES ${(amount / 1000).toFixed(2)}T`;
const latest = <Row>(rows: Row[]) => rows[rows.length - 1];
const revenue = latest(REVENUE);
const debt = latest(DEBT);
const service = latest(DEBT_SERVICE);

const allSectors = BUDGET.sectors.reduce((sum, { amount }) => sum + amount, 0);

/** What to know when the figures seem to disagree */
export const NOTES =
  `Budget rows add up to ${inBillions(allSectors)} because they include ${inBillions(BUDGET.roadLevy)} of securitised road levy that the ${inBillions(BUDGET.total)} total and the ${inTrillions(BUDGET.deficit)} deficit leave out; ` +
  `counting it, the Parliamentary Budget Office puts the deficit at ${inTrillions(BUDGET.deficit + BUDGET.roadLevy)}. ` +
  "June 2026 debt is the revised figure; the earlier provisional bulletin gave KES 13.01T.";

/** The latest figure of each kind, for the cards at the top of the section */
export const KEY_FIGURES = {
  revenue: { value: inTrillions(revenue.collected), sub: `FY ${revenue.year} · ${COLLECTION_RATE}% of target` },
  budget: { value: inTrillions(BUDGET.total), sub: `FY ${BUDGET.year} · ${BUDGET.totalToGdp}% of GDP` },
  deficit: { value: inTrillions(BUDGET.deficit), sub: `FY ${BUDGET.year} plan · ${BUDGET.deficitToGdp}% of GDP` },
  debt: { value: inTrillions(debt.total), sub: `${debt.debtToGdp}% of GDP · June 20${debt.year.slice(-2)}` },
  service: { value: inTrillions(service.external + service.domestic), sub: `FY ${service.year} · principal and interest` },
  growth: { value: `${GDP_GROWTH.percent}%`, sub: `Calendar year ${GDP_GROWTH.year}` },
};
