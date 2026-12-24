// Adds up what the leaders and judges of each institution are paid, from the pay and the
// headcounts in the government data.

import { officePay, type Arm, type Government } from "@/lib/government";

export interface PayrollRow {
  title: string;
  count: number;
  /** Per person and month. The middle of the range when the pay is a range */
  pay: number;
  /** True when the pay is a range or the headcount is approximate */
  estimated: boolean;
}

export interface PayrollGroup {
  arm: Arm;
  name: string;
  rows: PayrollRow[];
  count: number;
  monthly: number;
}

export function payrollGroups({ office }: Government): PayrollGroup[] {
  const row = (title: string, id: string, count = office(id).headcount ?? 1): PayrollRow => {
    const { min, max } = officePay(office(id));
    return { title, count, pay: Math.round((min + max) / 2), estimated: max > min || !!office(id).headcount_approx };
  };

  const group = (arm: Arm, name: string, rows: PayrollRow[]): PayrollGroup => ({
    arm,
    name,
    rows,
    count: rows.reduce((sum, { count }) => sum + count, 0),
    monthly: rows.reduce((sum, { count, pay }) => sum + count * pay, 0),
  });

  // The other judges of the Supreme Court sit beside the Deputy Chief Justice in the tree
  const supremeCourt = office("chief_justice").children.filter(({ id }) => id.startsWith("sc_"));

  return [
    group("executive", "National Executive", [
      row("President", "president"),
      row("Deputy President", "deputy_president"),
      row("Head of the Public Service", "head_of_public_service"),
      row("Attorney General", "attorney_general"),
      row("Secretary to the Cabinet", "secretary_to_the_cabinet"),
      row("Cabinet Secretaries", "cabinet"),
      row("Principal Secretaries", "principal_secretaries"),
    ]),
    group("legislature", "Parliament", [
      row("Speaker, National Assembly", "national_assembly"),
      row("Speaker, Senate", "senate"),
      row("Deputy Speaker, National Assembly", "dsp_na"),
      row("Majority Leader, National Assembly", "majority_leader_na"),
      row("Minority Leader, National Assembly", "minority_leader_na"),
      row("Deputy Speaker, Senate", "dsp_senate"),
      row("Majority Leader, Senate", "majority_leader_senate"),
      row("Minority Leader, Senate", "minority_leader_senate"),
      // The Deputy Speaker and the two leaders of each House are members with a row of their own
      row("Other Members of the National Assembly", "mps", office("mps").headcount - 3),
      row("Other Senators", "senators", office("senators").headcount - 3),
    ]),
    group("judiciary", "The Judiciary", [
      row("Chief Justice", "chief_justice"),
      row("Deputy Chief Justice", "dcj"),
      row("Other Supreme Court Judges", supremeCourt[0].id, supremeCourt.length),
      row("Court of Appeal Judges", "court_of_appeal"),
      row("High Court Judges", "high_court"),
      row("Employment and Labour Relations Court Judges", "employment_labour_court"),
      row("Environment and Land Court Judges", "environment_land_court"),
    ]),
    group("county", "County Governments", [
      row("County Governors", "governors"),
      row("Deputy Governors", "deputy_governors"),
      row("County Assembly Speakers", "county_assembly_speakers"),
      row("County Executive Committee Members", "cecms"),
      row("Members of County Assembly (MCAs)", "mcas"),
    ]),
  ];
}
