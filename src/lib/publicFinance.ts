// Kenya's public finance figures, in KES billions, checked in December 2026. The section's
// charts and cards all read them from here, and its last lines name the sources.

/** Ordinary and agency revenue collected by the Kenya Revenue Authority, against its target at year end */
export const REVENUE = [
  { year: "2022/23", collected: 2166, target: 2273 },
  { year: "2023/24", collected: 2407, target: 2519 },
  { year: "2024/25", collected: 2571, target: 2555 },
  { year: "2025/26", collected: 2844, target: 2977 },
];

/** The rate officials gave for 2025/26. Dividing the two rounded amounts above gives 95.5% */
const COLLECTION_RATE = 95.6;

/** The largest taxes of 2025/26 */
export const TAXES = [
  { head: "Customs", amount: 988.8 },
  { head: "PAYE", amount: 598.8 },
  { head: "Dom. VAT", amount: 355.3 },
  { head: "Corp Tax", amount: 347.1 },
];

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

const trillions = (billions: number) => `KES ${(billions / 1000).toFixed(2)}T`;
const latest = <Row>(rows: Row[]) => rows[rows.length - 1];
const revenue = latest(REVENUE);
const debt = latest(DEBT);
const service = latest(DEBT_SERVICE);

/** The latest figure of each kind, for the cards at the top of the section */
export const KEY_FIGURES = {
  revenue: { value: trillions(revenue.collected), sub: `FY ${revenue.year} · ${COLLECTION_RATE}% of target` },
  budget: { value: trillions(BUDGET.total), sub: `FY ${BUDGET.year} · ${BUDGET.totalToGdp}% of GDP` },
  deficit: { value: trillions(BUDGET.deficit), sub: `FY ${BUDGET.year} plan · ${BUDGET.deficitToGdp}% of GDP` },
  debt: { value: trillions(debt.total), sub: `${debt.debtToGdp}% of GDP · June 20${debt.year.slice(-2)}` },
  service: { value: trillions(service.external + service.domestic), sub: `FY ${service.year} · principal and interest` },
  growth: { value: `${GDP_GROWTH.percent}%`, sub: `Calendar year ${GDP_GROWTH.year}` },
};
