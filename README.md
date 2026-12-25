# Fahamu Kenya

> *Know Who Governs You*

A civic awareness platform that maps Kenya's government structure — every leader, every office, every salary — from the President down to your Village Elder.

## Features

- **Command Tree** — interactive hierarchical explorer of the full government structure: the Executive, Legislature and Judiciary, plus counties, security organs, field administration and independent offices. Each office opens a window with its pay, term, appointment rules, legal basis and any open court case
- **Salary Insights** — official SRC salary figures for all major positions
- **Government Payroll by Institution** — what the leaders and judges of each institution are paid in all, monthly and yearly, with per-position breakdown
- **County Explorer** — browse all 47 counties with governor, deputy governor, and senator data
- **MP & MCA Explorer** — all 349 National Assembly seats by county, with clickable detail modals showing salary breakdown, role, and constitutional basis
- **Constitution** — the official text of all 264 articles and the six schedules, searchable, with a plain-language explanation of each
- **History** — a timeline from the first people to today, who has held the main public offices since 1963 and what they did, and how roads, power, water, schools, hospitals and other services have changed; every entry names its source
- **Civic Quiz** — test your knowledge of Kenya's government

## Data Sources

Names, offices and pay are checked against Kenyan government publications and press reports, and the app shows the date of the last check. The main official sources are:

- [parliament.go.ke](https://parliament.go.ke)
- [src.go.ke](https://www.src.go.ke) — Salaries & Remuneration Commission
- [president.go.ke](https://www.president.go.ke)
- [judiciary.go.ke](https://www.judiciary.go.ke)
- [The Constitution of Kenya, 2010](https://www.parliament.go.ke/sites/default/files/2025-04/The_Constitution_of_Kenya_2010.pdf) — Parliament's copy, compared word for word with the National Treasury's

Most salary figures are from **SRC Gazette Notices No. 10346–10352 (9 Aug 2023)**, at the FY 2023/24 rates. The increase planned for July 2024 was cancelled by Gazette Notices No. 9060–9065 (19 July 2024).

The Treasury's 2026/27 budget (Recurrent Estimates, Volume II) is nevertheless based on the higher rates for 14 offices, such as the Attorney General. No public notice that explains this was found, and a budget does not prove what was paid. The app therefore keeps the last published rate as the pay and shows the budget figure beside it (`salary_note`).

The SRC notices do not cover every office. The others have their own source, which is in the data file (`salary_source`) and which the app shows under the pay:

- **Judges:** vacancy notices of the Judicial Service Commission and, for the Chief Justice and the Deputy Chief Justice, the last scale the SRC published
- **Chiefs, Assistant Chiefs and Deputy County Commissioners:** the civil service scales of July 2026
- **Village Elders:** the stipend launched in August 2026
- **Offices the SRC has not published a new rate for, such as the heads of the armed forces:** the last published rate, marked with its year

Some offices, such as County Commissioners, show no pay, because no official figure was found.

## Updating the Data

Each fact is kept in one place:

| File | What it holds |
| --- | --- |
| `public/data/kenya_government_structure.json` | Offices, office-holders, pay, counties, senators and MPs |
| `public/data/constitution.json` | The Constitution and its plain-language explanations |
| `src/lib/publicFinance.ts` | Revenue, budget and public debt, with their sources and the date of the last check |

Cabinet Secretaries all earn the same, so their pay is set once, on the Cabinet. An office's `also_called` holds other names that people search for, such as "MPs"; the app does not show them.

When a post is vacant, keep its entry and write `Vacant` as the name. The number of posts stays the same, and `npm test` counts them.

When you have checked the office-holders and their pay again, change `as_of` at the top of the first file. If the pay then comes from other notices, also change the sentences about them in `SalaryInsights.tsx` and `ParastatalPayroll.tsx`.

Then run `npm test`. It checks that nothing is missing or listed twice, that every county has the right number of seats, that pay figures add up, and that the few facts repeated in the quiz and the introduction still match. It cannot tell whether a name or a figure is still true.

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
npm run dev     # start the app
npm test        # check the data and the screens
npm run lint    # check the code style
```

## License

Open source — for civic education and public awareness.
