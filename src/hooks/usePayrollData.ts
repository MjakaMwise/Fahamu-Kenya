import { useMemo } from "react";
import { useGovernmentData, payRange, GovernmentData, Office } from "./useGovernmentData";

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

/** Monthly pay of one office-holder; the midpoint when the file gives a range */
function sal(office?: Office): number {
  const pay = payRange(office);
  return pay ? Math.round((pay.low + pay.high) / 2) : 0;
}

function buildGroups({ offices, counties, mps }: GovernmentData): ParastatalGroup[] {
  const n = (id: string) => offices[id];
  const supremeCourt = n("chief_justice")?.children.filter((o) => o.position === "Justice of the Supreme Court") ?? [];

  const groups: Omit<ParastatalGroup, "monthlyTotal" | "yearlyTotal">[] = [
    {
      id: "executive",
      name: "National Executive",
      arm: "executive",
      color: "#2E7D32",
      bg: "#E8F5E9",
      entries: [
        { position: "President", count: 1, salary: sal(n("president")) },
        { position: "Deputy President", count: 1, salary: sal(n("deputy_president")) },
        { position: "Head of Public Service", count: 1, salary: sal(n("head_of_public_service")) },
        { position: "Attorney General", count: 1, salary: sal(n("attorney_general")) },
        {
          position: "Cabinet Secretaries",
          count: n("cabinet")?.children.length ?? 0,
          salary: sal(n("cabinet")),
        },
        {
          position: "Principal Secretaries",
          count: n("principal_secretaries")?.members?.length ?? 0,
          salary: sal(n("principal_secretaries")),
        },
      ],
    },
    {
      id: "legislature",
      name: "Parliament",
      arm: "legislature",
      color: "#1565C0",
      bg: "#E3F2FD",
      entries: [
        { position: "Speaker — National Assembly", count: 1, salary: sal(n("national_assembly")) },
        { position: "Speaker — Senate", count: 1, salary: sal(n("senate")) },
        { position: "Deputy Speaker — National Assembly", count: 1, salary: sal(n("dsp_na")) },
        { position: "Majority Leader — National Assembly", count: 1, salary: sal(n("majority_leader_na")) },
        { position: "Minority Leader — National Assembly", count: 1, salary: sal(n("minority_leader_na")) },
        { position: "Deputy Speaker — Senate", count: 1, salary: sal(n("dsp_senate")) },
        { position: "Majority Leader — Senate", count: 1, salary: sal(n("majority_leader_senate")) },
        { position: "Minority Leader — Senate", count: 1, salary: sal(n("minority_leader_senate")) },
        {
          // 349 members less the Deputy Speaker and the two leaders listed above
          position: "Other Members of Parliament",
          count: mps.length - 3,
          salary: sal(n("mps")),
        },
        {
          // 47 elected + 20 nominated senators, less the Deputy Speaker and the two leaders listed above
          position: "Other Senators",
          count: 64,
          salary: sal(n("senators")),
        },
      ],
    },
    {
      id: "judiciary",
      name: "The Judiciary",
      arm: "judiciary",
      color: "#6A1B9A",
      bg: "#F3E5F5",
      entries: [
        { position: "Chief Justice", count: 1, salary: sal(n("chief_justice")), estimated: true },
        { position: "Deputy Chief Justice", count: 1, salary: sal(n("dcj")), estimated: true },
        { position: "Supreme Court Justices", count: supremeCourt.length, salary: sal(supremeCourt[0]), estimated: true },
        { position: "Court of Appeal Judges", count: 41, salary: sal(n("court_of_appeal")), estimated: true },
        { position: "High Court Judges", count: 115, salary: sal(n("high_court")), estimated: true },
        { position: "Employment and Labour Relations Court Judges", count: 17, salary: sal(n("employment_labour_court")), estimated: true },
        { position: "Environment and Land Court Judges", count: 61, salary: sal(n("environment_land_court")), estimated: true },
      ],
    },
    {
      id: "county",
      name: "County Governments",
      arm: "county",
      color: "#00695C",
      bg: "#E0F2F1",
      entries: [
        { position: "County Governors", count: counties.length, salary: sal(n("county_governor")) },
        { position: "Deputy Governors", count: counties.length, salary: sal(n("deputy_governor")) },
        { position: "County Assembly Speakers", count: counties.length, salary: sal(n("county_assembly_speaker")) },
        { position: "County Executive Committee Members", count: 450, salary: sal(n("cecms")), estimated: true },
        { position: "Members of County Assembly (MCAs)", count: 2172, salary: sal(n("mcas")) },
      ],
    },
  ];

  return groups.map((g) => {
    const monthlyTotal = g.entries.reduce((sum, e) => sum + e.count * e.salary, 0);
    return { ...g, monthlyTotal, yearlyTotal: monthlyTotal * 12 };
  });
}

export function usePayrollData(): PayrollSummary {
  const data = useGovernmentData();

  return useMemo(() => {
    const groups = data.tree ? buildGroups(data) : [];
    const grandMonthly = groups.reduce((s, g) => s + g.monthlyTotal, 0);
    return { groups, grandMonthly, grandYearly: grandMonthly * 12, loading: data.loading };
  }, [data]);
}
