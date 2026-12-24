# Fahamu Kenya

> *Know Who Governs You*

A civic awareness platform that maps Kenya's government structure — every leader, every office, every salary — from the President down to your Village Elder.

## Features

- **Command Tree** — interactive hierarchical explorer of the full government structure: the Executive, Legislature and Judiciary, plus counties, security organs, field administration and independent offices
- **Salary Insights** — official SRC salary figures for all major positions
- **Government Payroll by Institution** — monthly and annual salary expenditure totals per institution, with per-position breakdown
- **County Explorer** — browse all 47 counties with governor, deputy governor, and senator data
- **MP & MCA Explorer** — all 349 National Assembly seats by county, with clickable detail modals showing salary breakdown, role, and constitutional basis
- **Constitution** — the official text of all 264 articles, searchable, with a plain-language explanation of each
- **Civic Quiz** — test your knowledge of Kenya's government

## Data Sources

Names, offices and pay were last checked in December 2026 against Kenyan government publications and press reports. The main official sources are:

- [parliament.go.ke](https://parliament.go.ke)
- [src.go.ke](https://www.src.go.ke) — Salaries & Remuneration Commission
- [president.go.ke](https://www.president.go.ke)
- [judiciary.go.ke](https://www.judiciary.go.ke)
- [The Constitution of Kenya, 2010](https://www.parliament.go.ke/sites/default/files/2025-04/The_Constitution_of_Kenya_2010.pdf) — Parliament's copy, compared word for word with the National Treasury's

Salary figures reference **SRC Gazette Notices No. 10346–10350 (9 Aug 2023)** at the FY 2023/24 rates. The increase planned for July 2024 was cancelled by Gazette Notices No. 9060–9065 (19 July 2024) and is not shown.

## Updating the Data

Names, positions and pay live in one file: `public/data/kenya_government_structure.json`. The command tree, salary cards, payroll, county and MP explorers, quiz and "Why It Matters" text all read it.

- **An office** is an entry with its own `id`. Edit `current_officeholder` for the name, and `salary_ksh_monthly_gross` with its `salary_breakdown` for the pay.
- **The order and nesting** of the entries in `children` is the order and nesting on the command tree.
- **Governors, deputy governors, senators and MPs** are in the `members` lists of `county_governments`, `senators` and `mps`.
- **The date of the last check** is `as_of` under `metadata`.

Some entries also hold wording for the screens, next to the field it goes with. Update both together:

| Field | What it does |
| --- | --- |
| `tree_label` | Shorter `position` on the command tree |
| `tree_name` | Shorter `current_officeholder` on the command tree |
| `tree_caption` | Line under a group on the command tree, such as "Speaker + MCAs"; the MCA salary card uses it too |
| `tree_pay` | Words around the pay on the command tree; `{pay}` stands for the pay, `{from}` for the bottom of a range |
| `tree_hidden` | Keeps the entry off the command tree |
| `card_name` | Short name on the salary cards and in the quiz |
| `quiz_explanation` | Text shown after the quiz answer about this office |

Then run the tests. They check the counts of counties and seats, the pay totals, and that no old name is left behind in a short form or in the quiz.

```bash
npm test
```

These facts are still typed in the code:

- revenue, budget and debt figures, in `GovernmentFinance.tsx`
- head counts of judges, nominated senators, CECMs and MCAs, in `usePayrollData.ts`, and the counts in `ArmsStrip.tsx`; the tests compare most of them with the data file
- the sentences about which pay rates apply, in `SalaryInsights.tsx` and `ParastatalPayroll.tsx`
- the quiz questions and their wrong answers, in `Quiz.tsx`

## Tech Stack

- React 18 + TypeScript
- Vite + SWC
- Tailwind CSS + shadcn/ui
- React Router v6
- TanStack Query

## Getting Started

```bash
npm install
npm run dev
```

## License

Open source — for civic education and public awareness.
