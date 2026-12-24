# Fahamu Kenya

> *Know Who Governs You*

A civic awareness platform that maps Kenya's government structure — every leader, every office, every salary — from the President down to your Village Elder.

## Features

- **Command Tree** — interactive hierarchical explorer of the full government structure: the Executive, Legislature and Judiciary, plus counties, security organs, field administration and independent offices. Each office opens a window with its pay, term, appointment rules, legal basis and any open court case
- **Salary Insights** — official SRC salary figures for all major positions
- **Government Payroll by Institution** — monthly and annual salary expenditure totals per institution, with per-position breakdown
- **County Explorer** — browse all 47 counties with governor, deputy governor, and senator data
- **MP & MCA Explorer** — all 349 National Assembly seats by county, with clickable detail modals showing salary breakdown, role, and constitutional basis
- **Constitution** — the official text of all 264 articles and six schedules, searchable, with a plain-language explanation of each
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

Each fact is kept in one place:

| File | What it holds |
| --- | --- |
| `public/data/kenya_government_structure.json` | Offices, office-holders, pay, counties, senators and MPs |
| `public/data/constitution.json` | The Constitution and its plain-language explanations |
| `src/lib/publicFinance.ts` | Revenue, budget and public debt |

Cabinet Secretaries all earn the same, so their pay is set once, on the Cabinet. When you have checked the office-holders and their pay again, change `as_of` at the top of the first file.

Then run `npm test`. It checks that nothing is missing or listed twice, that every county has the right number of seats, that pay figures add up, and that the few facts repeated in the quiz and the introduction still match. It cannot tell whether a name or a figure is still true.

## Tech Stack

- React 18 + TypeScript
- Vite + SWC
- Tailwind CSS + shadcn/ui
- React Router v6
- TanStack Query

## Getting Started

```bash
npm install
npm run dev     # start the app
npm test        # check the data and the screens
npm run lint    # check the code style
```

## License

Open source — for civic education and public awareness.
