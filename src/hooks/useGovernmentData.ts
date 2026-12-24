import { useState, useEffect } from "react";

export interface CountyMember {
  county_code: number;
  county: string;
  governor: string;
  deputy_governor: string;
  party: string;
  notes?: string;
}

export interface MP {
  name: string;
  party: string;
  constituency: string;
  county: string | null;
  notes?: string;
}

export interface Senator {
  county_code: number;
  county: string;
  senator: string;
  party: string;
}

export interface SalaryBreakdown {
  basic: number;
  house_allowance: number;
  market_adjustment: number;
}

export interface MPMeta {
  salary_breakdown: SalaryBreakdown;
  constitutional_basis: string;
  term: string;
  appointment_method: string;
  notes: string;
  salary_source: string;
}

export interface SalaryInfo {
  mp: number;
  mca: number;
  cecm: number;
  speaker: number;
}

/** One office in public/data/kenya_government_structure.json. README.md explains the tree_, card_ and quiz_ fields. */
export interface Office {
  id: string;
  position: string;
  arm: string;
  current_officeholder: string;
  /** KSh a month: a number, a "low–high" range, a word such as "varies", or null when it is not published */
  salary_ksh_monthly_gross: number | string | null;
  salary_breakdown?: SalaryBreakdown;
  salary_source: string | null;
  appointment_method: string | null;
  constitutional_basis: string | null;
  term: string | null;
  notes: string | null;
  members?: unknown[];
  children: Office[];
  tree_label?: string;
  tree_name?: string;
  tree_caption?: string;
  tree_pay?: string;
  tree_hidden?: boolean;
  card_name?: string;
  quiz_explanation?: string;
}

export interface GovernmentData {
  /** The President, with every other office nested in `children`. Null until the file has loaded. */
  tree: Office | null;
  /** Every office by its `id`. Empty until the file has loaded. */
  offices: Record<string, Office>;
  counties: CountyMember[];
  mps: MP[];
  senators: Senator[];
  salaries: SalaryInfo;
  mpMeta: MPMeta;
  /** Date the officeholders were last checked, e.g. "24 December 2026" */
  asOf: string;
  loading: boolean;
}

/** Monthly pay as a range; `low` equals `high` when it is one figure. Null when the file gives no figure. */
export function payRange(office?: Office): { low: number; high: number } | null {
  const pay = office?.salary_ksh_monthly_gross;
  const [low, high = low] = String(pay ?? "").split("–").map(Number);
  return low ? { low, high } : null;
}

/** The short name used on the salary cards and in the quiz */
export function cardName(office: Office): string {
  return office.card_name ?? office.tree_caption ?? office.current_officeholder;
}

/**
 * Validates that a county member has all required properties
 */
function isValidCountyMember(member: any): member is CountyMember {
  return (
    member &&
    typeof member.county_code === "number" &&
    typeof member.county === "string" &&
    typeof member.governor === "string" &&
    typeof member.deputy_governor === "string" &&
    typeof member.party === "string" &&
    member.county_code != null &&
    member.county != null &&
    member.governor != null &&
    member.deputy_governor != null &&
    member.party != null
  );
}

/**
 * Validates that an MP has all required properties.
 * county may be null for nominated MPs.
 */
function isValidMP(mp: any): mp is MP {
  return (
    mp &&
    typeof mp.name === "string" &&
    typeof mp.party === "string" &&
    typeof mp.constituency === "string" &&
    mp.name != null &&
    mp.party != null &&
    mp.constituency != null &&
    (mp.county === null || typeof mp.county === "string")
  );
}

/**
 * Validates that a senator has all required properties
 */
function isValidSenator(senator: any): senator is Senator {
  return (
    senator &&
    typeof senator.county_code === "number" &&
    typeof senator.county === "string" &&
    typeof senator.senator === "string" &&
    typeof senator.party === "string" &&
    senator.county_code != null &&
    senator.county != null &&
    senator.senator != null &&
    senator.party != null
  );
}

const notLoaded: GovernmentData = {
  tree: null,
  offices: {},
  counties: [],
  mps: [],
  senators: [],
  salaries: { mp: 0, mca: 0, cecm: 0, speaker: 0 },
  mpMeta: {
    salary_breakdown: { basic: 0, house_allowance: 0, market_adjustment: 0 },
    constitutional_basis: "",
    term: "",
    appointment_method: "",
    notes: "",
    salary_source: "",
  },
  asOf: "",
  loading: true,
};

function toGovernmentData(json: { metadata: { as_of: string }; tree: Office }): GovernmentData {
  const offices: Record<string, Office> = {};
  const index = (office: Office) => {
    offices[office.id] = office;
    office.children.forEach(index);
  };
  index(json.tree);

  const { mps, senators, county_governments, mcas, cecms, county_assembly_speaker } = offices;
  const pay = (office: Office) => payRange(office)?.low ?? 0;

  return {
    tree: json.tree,
    offices,
    // Filter and validate all data to ensure no null values slip through
    counties: county_governments.members.filter(isValidCountyMember),
    mps: mps.members.filter(isValidMP),
    senators: senators.members.filter(isValidSenator),
    salaries: { mp: pay(mps), mca: pay(mcas), cecm: pay(cecms), speaker: pay(county_assembly_speaker) },
    mpMeta: {
      salary_breakdown: mps.salary_breakdown,
      constitutional_basis: mps.constitutional_basis,
      term: mps.term,
      appointment_method: mps.appointment_method,
      notes: mps.notes,
      salary_source: mps.salary_source,
    },
    asOf: json.metadata.as_of,
    loading: false,
  };
}

let request: Promise<GovernmentData> | null = null;

/** Downloads the file once; every section of the page shares the result. A failed download can be tried again. */
function loadGovernmentData(): Promise<GovernmentData> {
  request ??= fetch("/data/kenya_government_structure.json")
    .then((res) => res.json())
    .then(toGovernmentData)
    .catch((error) => {
      request = null;
      throw error;
    });
  return request;
}

export function useGovernmentData(): GovernmentData {
  const [data, setData] = useState<GovernmentData>(notLoaded);

  useEffect(() => {
    loadGovernmentData()
      .then(setData)
      .catch(() => setData({ ...notLoaded, loading: false }));
  }, []);

  return data;
}
