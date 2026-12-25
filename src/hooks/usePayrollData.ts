import { useState, useEffect } from "react";

export interface PayrollEntry {
  position: string;
  count: number;
  salary: number;       // per person per month (gross)
  estimated?: boolean;  // true when salary is a midpoint of a range
}

export interface ParastatalGroup {
  id: string;
  name: string;
  arm: string;
  color: string;
  bg: string;
  entries: PayrollEntry[];
  monthlyTotal: number;
  yearlyTotal: number;
}

export interface PayrollSummary {
  groups: ParastatalGroup[];
  grandMonthly: number;
  grandYearly: number;
  loading: boolean;
}

function findNode(node: any, id: string): any {
  if (node?.id === id) return node;
  for (const child of node?.children || []) {
    const found = findNode(child, id);
    if (found) return found;
  }
  return null;
}

function sal(node: any, fallback: number): number {
  const v = node?.salary_ksh_monthly_gross;
  if (typeof v === "string") {
    // "low–high" pay range: use the midpoint
    const [low, high] = v.split("–").map(Number);
    if (low && high) return Math.round((low + high) / 2);
  }
  return typeof v === "number" ? v : fallback;
}

function buildGroups(tree: any): ParastatalGroup[] {
  const n = (id: string) => findNode(tree, id);

  const groups: Omit<ParastatalGroup, "monthlyTotal" | "yearlyTotal">[] = [
    {
      id: "executive",
      name: "National Executive",
      arm: "executive",
      color: "#006600",
      bg: "#e5f1e5",
      entries: [
        { position: "President", count: 1, salary: sal(n("president"), 1443750) },
        { position: "Deputy President", count: 1, salary: sal(n("deputy_president"), 1227188) },
        { position: "Head of Public Service", count: 1, salary: sal(n("head_of_public_service"), 957000) },
        { position: "Attorney General", count: 1, salary: sal(n("attorney_general"), 957000) },
        {
          position: "Cabinet Secretaries",
          count: 22,
          salary: sal(n("cabinet"), 957000),
        },
        {
          position: "Principal Secretaries",
          count: n("principal_secretaries")?.members?.length ?? 57,
          salary: sal(n("principal_secretaries"), 792519),
        },
      ],
    },
    {
      id: "legislature",
      name: "Parliament",
      arm: "legislature",
      color: "#1552a0",
      bg: "#e5edf7",
      entries: [
        { position: "Speaker — National Assembly", count: 1, salary: sal(n("national_assembly"), 1185327) },
        { position: "Speaker — Senate", count: 1, salary: sal(n("senate"), 1185327) },
        { position: "Deputy Speaker — National Assembly", count: 1, salary: sal(n("dsp_na"), 948261) },
        { position: "Majority Leader — National Assembly", count: 1, salary: sal(n("majority_leader_na"), 784768) },
        { position: "Minority Leader — National Assembly", count: 1, salary: sal(n("minority_leader_na"), 784768) },
        { position: "Deputy Speaker — Senate", count: 1, salary: sal(n("dsp_senate"), 948261) },
        { position: "Majority Leader — Senate", count: 1, salary: sal(n("majority_leader_senate"), 784768) },
        { position: "Minority Leader — Senate", count: 1, salary: sal(n("minority_leader_senate"), 784768) },
        {
          // 349 members less the Deputy Speaker and the two leaders listed above
          position: "Other Members of Parliament",
          count: (n("mps")?.members?.length ?? 349) - 3,
          salary: sal(n("mps"), 725502),
        },
        {
          // 47 elected + 20 nominated senators, less the Deputy Speaker and the two leaders listed above
          position: "Other Senators",
          count: 64,
          salary: sal(n("senators"), 725502),
        },
      ],
    },
    {
      id: "judiciary",
      name: "The Judiciary",
      arm: "judiciary",
      color: "#7d3a52",
      bg: "#f5ebef",
      entries: [
        { position: "Chief Justice", count: 1, salary: sal(n("chief_justice"), 1158944), estimated: true },
        { position: "Deputy Chief Justice", count: 1, salary: sal(n("dcj"), 1027434), estimated: true },
        { position: "Supreme Court Justices", count: 5, salary: sal(n("sc_warsame"), 1112594), estimated: true },
        { position: "Court of Appeal Judges", count: 41, salary: sal(n("court_of_appeal"), 981499), estimated: true },
        { position: "High Court Judges", count: 115, salary: sal(n("high_court"), 889846), estimated: true },
        { position: "Employment and Labour Relations Court Judges", count: 17, salary: sal(n("employment_labour_court"), 889846), estimated: true },
        { position: "Environment and Land Court Judges", count: 61, salary: sal(n("environment_land_court"), 889846), estimated: true },
      ],
    },
    {
      id: "county",
      name: "County Governments",
      arm: "county",
      color: "#0b6680",
      bg: "#e3f0f3",
      entries: [
        // Governor / Deputy Governor salaries not in JSON tree — SRC gazette values
        { position: "County Governors", count: 47, salary: 957000 },
        { position: "Deputy Governors", count: 47, salary: 652742 },
        { position: "County Assembly Speakers", count: 47, salary: sal(n("county_assembly_structure"), 537003) },
        { position: "County Executive Committee Members", count: 450, salary: sal(n("cecms"), 413079), estimated: true },
        { position: "Members of County Assembly (MCAs)", count: 2172, salary: sal(n("mcas"), 154481) },
      ],
    },
  ];

  return groups.map((g) => {
    const monthlyTotal = g.entries.reduce((sum, e) => sum + e.count * e.salary, 0);
    return { ...g, monthlyTotal, yearlyTotal: monthlyTotal * 12 };
  });
}

export function usePayrollData(): PayrollSummary {
  const [data, setData] = useState<PayrollSummary>({
    groups: [],
    grandMonthly: 0,
    grandYearly: 0,
    loading: true,
  });

  useEffect(() => {
    fetch("/data/kenya_government_structure.json")
      .then((res) => res.json())
      .then((json) => {
        const groups = buildGroups(json.tree);
        const grandMonthly = groups.reduce((s, g) => s + g.monthlyTotal, 0);
        setData({ groups, grandMonthly, grandYearly: grandMonthly * 12, loading: false });
      })
      .catch(() => setData((prev) => ({ ...prev, loading: false })));
  }, []);

  return data;
}
