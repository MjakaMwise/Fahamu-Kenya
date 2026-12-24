# Fahamu Kenya

> *Know Who Governs You*

A civic awareness platform that maps Kenya's government structure — every leader, every office, every salary — from the President down to your Village Elder.

## Features

- **Command Tree** — interactive hierarchical explorer of the full government structure: the Executive, Legislature and Judiciary, plus counties, security organs, field administration and independent offices
- **Salary Insights** — official SRC salary figures for all major positions
- **Government Payroll by Institution** — monthly and annual salary expenditure totals per institution, with per-position breakdown
- **County Explorer** — browse all 47 counties with governor, deputy governor, and senator data
- **MP & MCA Explorer** — all 349 National Assembly seats by county, with clickable detail modals showing salary breakdown, role, and constitutional basis
- **Constitution** — the official text of all 264 articles and the six schedules, searchable, with a plain-language explanation of each
- **History** — a timeline from the first people to today, who has held the main public offices since 1963 and what they did, and how roads, power, water, schools, hospitals and other services have changed; every entry names its source
- **Civic Quiz** — test your knowledge of Kenya's government

## Data Sources

Names, offices and pay were last checked in December 2026 against Kenyan government publications and press reports. The main official sources are:

- [parliament.go.ke](https://parliament.go.ke)
- [src.go.ke](https://www.src.go.ke) — Salaries & Remuneration Commission
- [president.go.ke](https://www.president.go.ke)
- [judiciary.go.ke](https://www.judiciary.go.ke)
- [The Constitution of Kenya, 2010](https://www.parliament.go.ke/sites/default/files/2025-04/The_Constitution_of_Kenya_2010.pdf) — Parliament's copy, compared word for word with the National Treasury's

Salary figures reference **SRC Gazette Notices No. 10346–10350 (9 Aug 2023)** at the FY 2023/24 rates. The increase planned for July 2024 was cancelled by Gazette Notices No. 9060–9065 (19 July 2024) and is not shown.

The history in `public/data/kenya_history.json` was also last checked in December 2026. Each entry lists the pages it rests on: Wikipedia articles ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)) and documents of Parliament, the National Treasury, the President's office, the Council of Governors and the Salaries and Remuneration Commission. Facts that could not be confirmed on a page we could open are left out, and the lists of office holders name the gaps. After a change to the file, `npm test` checks that every entry names a source and that the holders of each office stand in order.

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
