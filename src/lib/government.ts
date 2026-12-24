// Types and wording for public/data/kenya_government_structure.json, the one file that holds
// every name, headcount and pay figure the home page shows.

// ─── Data ─────────────────────────────────────────────────────────────────────

export type Arm = "executive" | "legislature" | "judiciary" | "security" | "county" | "field_admin" | "independent";

export interface SalaryBreakdown {
  basic: number;
  house_allowance: number;
  market_adjustment: number;
}

/** A Principal Secretary with their State Department, or a commissioner with their role */
export interface OfficeMember {
  name: string;
  state_department?: string;
  role?: string;
}

export interface County {
  county_code: number;
  county: string;
  governor: string;
  deputy_governor: string;
  party: string;
  notes?: string;
}

export interface Senator {
  county_code: number;
  county: string;
  senator: string;
  party: string;
  notes?: string;
}

export interface MP {
  /** Family name first, as Parliament lists them: "Achieng, Phelister" */
  name: string;
  party: string;
  /** "Kikuyu", "Kiambu (CWR)" for a County Woman Representative, or "Nominated" */
  constituency: string;
  county: string | null;
  notes?: string;
}

export interface Office {
  id: string;
  arm: Arm;
  /** The full official title: "Cabinet Secretary, Health" */
  position: string;
  /** A shorter title for the tree */
  short_title?: string;
  /** Other names and abbreviations people search for: "CJ". The app does not show them */
  also_called?: string;
  /** A name, or a few words on who fills the office when that is not one person */
  current_officeholder: string;
  /** The holder's title when the office is a body: "Speaker", "Chairperson" */
  holder_title?: string;
  party?: string;
  constituency?: string;
  county?: string;
  since?: string;
  headcount?: number;
  /** What the headcount counts: "judges", "seats" */
  headcount_unit?: string;
  headcount_approx?: boolean;
  /** A number, or a range written "990000–1327888" */
  salary_ksh_monthly_gross?: number | string;
  salary_ksh_monthly_basic?: number | string;
  stipend_ksh_monthly?: number;
  /** Whom the figure is for when the office is a body or a group: its holder's title, or "each judge" */
  salary_for?: string;
  /** What to know about the figure ("entry grade"), or why there is none ("Varies by rank") */
  salary_note?: string;
  salary_breakdown?: SalaryBreakdown;
  salary_source?: string;
  appointment_method: string;
  constitutional_basis?: string;
  term?: string;
  open_court_case?: string;
  notes?: string;
  members?: unknown[];
  children: Office[];
}

interface GovernmentFile {
  metadata: { as_of: string };
  tree: Office;
}

export interface Government {
  /** The day the office-holders were last checked: "24 December 2026" */
  asOf: string;
  root: Office;
  /** Finds an office by its id, and throws when the file has no such office */
  office: (id: string) => Office;
  counties: County[];
  senators: Senator[];
  mps: MP[];
}

export const ARMS: Record<Arm, { label: string; color: string; background: string }> = {
  executive: { label: "Executive", color: "#2E7D32", background: "#E8F5E9" },
  legislature: { label: "Legislature", color: "#1565C0", background: "#E3F2FD" },
  judiciary: { label: "Judiciary", color: "#6A1B9A", background: "#F3E5F5" },
  security: { label: "Security", color: "#C62828", background: "#FFEBEE" },
  county: { label: "County", color: "#00695C", background: "#E0F2F1" },
  field_admin: { label: "Administration", color: "#B84E00", background: "#FFF3E0" },
  independent: { label: "Independent", color: "#5E7216", background: "#F1F8E9" },
};

export function readGovernment({ metadata, tree }: GovernmentFile): Government {
  const offices = new Map<string, Office>();
  const index = (office: Office) => {
    offices.set(office.id, office);
    // An office without others below it may leave the list out
    (office.children ??= []).forEach(index);
  };
  index(tree);

  const office = (id: string) => {
    const found = offices.get(id);
    if (!found) throw new Error(`The data file has no office "${id}"`);
    return found;
  };

  // All Cabinet Secretaries earn the same, so the file gives their pay once, on the Cabinet
  const { salary_ksh_monthly_gross, salary_breakdown, salary_source, children } = office("cabinet");
  for (const secretary of children) Object.assign(secretary, { salary_ksh_monthly_gross, salary_breakdown, salary_source });

  return {
    asOf: metadata.as_of,
    root: tree,
    office,
    counties: office("county_governments").members as County[],
    senators: office("senators").members as Senator[],
    mps: office("mps").members as MP[],
  };
}

// ─── Pay ──────────────────────────────────────────────────────────────────────

export interface Pay {
  kind: "gross" | "basic" | "stipend";
  min: number;
  /** The same as min, unless the pay is a range */
  max: number;
}

/** The monthly pay of an office, or null when no figure is known */
export function officePay(office: Office): Pay | null {
  const { salary_ksh_monthly_gross: gross, salary_ksh_monthly_basic: basic, stipend_ksh_monthly: stipend } = office;
  const amount = gross ?? basic ?? stipend;
  if (amount === undefined) return null;
  const [min, max = min] = String(amount).split("–").map(Number);
  return { kind: gross !== undefined ? "gross" : basic !== undefined ? "basic" : "stipend", min, max };
}

export const formatNumber = (value: number) => value.toLocaleString("en-KE");

/** "KSh 957,000" or "KSh 990,000–1,327,888", with a space that never breaks over two lines */
export const formatPay = ({ min, max }: Pay) =>
  `KSh\u00A0${formatNumber(min)}${max > min ? `–${formatNumber(max)}` : ""}`;

/** Pay in one short line: "KSh 957,000/mo each", "Basic KSh 24,350–30,250/mo". Empty without a figure */
export function payLine(office: Office): string {
  const pay = officePay(office);
  if (!pay) return "";
  return [
    pay.kind === "basic" && "Basic",
    `${formatPay(pay)}/mo`,
    pay.kind === "stipend" && "stipend",
    office.salary_for?.startsWith("each") && "each",
    office.salary_note && `(${office.salary_note})`,
  ].filter(Boolean).join(" ");
}

// ─── People ───────────────────────────────────────────────────────────────────

/** The title to show in the tree. The branch already says "Cabinet Secretary", so only the ministry is left */
export const officeLabel = ({ short_title, position }: Office) =>
  short_title ?? position.replace(/^Cabinet Secretary, /, "");

/** "Speaker: Dr. Moses M. Wetang'ula, E.G.H." */
export const holderLine = ({ holder_title, current_officeholder }: Office) =>
  holder_title ? `${holder_title}: ${current_officeholder}` : current_officeholder;

/** "41 judges" or "about 450 members". Empty for an office with one holder */
export const headcountLine = ({ headcount, headcount_unit, headcount_approx }: Office) =>
  headcount === undefined ? "" : `${headcount_approx ? "about " : ""}${formatNumber(headcount)} ${headcount_unit}`;

/** The data file leaves the last full stop out. A text shown as a paragraph gets it back */
export const asParagraph = (text: string) => (/[.!?]$/.test(text) ? text : `${text}.`);

/** Where a seat is and which party holds it: ["Kikuyu", "Kiambu County", "UDA"] */
export function seatTags({ constituency, county, party }: Pick<Office, "constituency" | "county" | "party">): string[] {
  // A County Woman Representative's constituency is the county itself
  const place = constituency?.includes("(CWR)") ? undefined : constituency;
  return [place, county && `${county} County`, party].filter(Boolean);
}

/** A name without the honours behind it: "Prof. Kithure Kindiki, E.G.H." becomes "Prof. Kithure Kindiki" */
export const plainName = (name: string) => name.split(",")[0];

/** Turns Parliament's order, "Achieng, Phelister", into "Phelister Achieng" */
export const naturalName = (name: string) => name.split(",").reverse().join(" ").trim();

/** The people an office lists by name. MPs, senators and governors have their own sections instead */
export const officeMembers = ({ members }: Office): OfficeMember[] =>
  ((members ?? []) as OfficeMember[]).filter(({ state_department, role }) => state_department || role);

// ─── Search ───────────────────────────────────────────────────────────────────

/** Whether there is anything to search for: a dot or a hyphen alone is not */
export const isSearch = (query: string) => /[\p{L}\p{N}]/u.test(query);

const wordsOf = (text: string, hyphen: string) =>
  text.toLowerCase().replace(/[-–/]/g, hyphen).replace(/[^\p{L}\p{N}\s]/gu, "").split(/\s+/).filter(Boolean);

/** Words that say nothing about an office, as in "Cabinet Secretary for Health" */
const FILLERS = new Set(["a", "an", "and", "at", "for", "in", "of", "the"]);

/** The forms of a word that count as the same: "judges" also finds "Judge", and "chairman" finds "Chairperson" */
const formsOf = (word: string) => [
  word,
  word.replace(/ies$/, "y"),
  word.replace(/(..)y$/, "$1ies"),
  word.replace(/(...)s$/, "$1"),
  word.replace(/man$/, "men"),
  word.replace(/men$/, "man"),
  word.replace(/^chair(person|man|woman|lady)$/, "chair"),
];

/**
 * Whether the texts hold every searched word, in any order. The start of a word is enough and
 * punctuation does not count, so "moses wetangula" finds "Dr. Moses M. Wetang'ula"
 */
export function matchesSearch(query: string, ...texts: (string | undefined)[]): boolean {
  const text = texts.filter(Boolean).join(" ");
  // A hyphen counts as a space or as nothing, so "co operatives" and "cooperatives" both find "Co-operatives"
  return [" ", ""].some((hyphen) => {
    const words = wordsOf(text, hyphen);
    const typed = wordsOf(query, hyphen);
    const telling = typed.filter((word) => !FILLERS.has(word));
    return (telling.length > 0 ? telling : typed).every((wanted) =>
      formsOf(wanted).some((form) => words.some((word) => word.startsWith(form))),
    );
  });
}

/**
 * The listed people a search is about: by name, role or State Department, also together with the
 * title of the office, as in "IEBC chairperson". The title alone is about all of them, so it gives none
 */
export const matchingMembers = (office: Office, query: string): OfficeMember[] =>
  isSearch(query) && !matchesSearch(query, office.position, office.also_called)
    ? officeMembers(office).filter(({ name, state_department, role }) =>
        matchesSearch(query, office.position, office.also_called, name, state_department, role),
      )
    : [];

/**
 * The ids of the offices that fit a search and an arm of government, together with the offices
 * above them, so that each one still hangs on the tree
 */
export function findOffices(root: Office, query: string, arm: Arm | null): Set<string> {
  const found = new Set<string>();
  const visit = (office: Office): boolean => {
    // People also search for "CS Health" and "Ministry of Health"
    const ministry = office.position.replace("Cabinet Secretary, ", "CS, Ministry of ");
    const names = [office.position, office.also_called, ministry, officeLabel(office)];
    const texts = [...names, holderLine(office), headcountLine(office), payLine(office)];
    const fits =
      (!arm || office.arm === arm) &&
      (matchesSearch(query, ...texts) || matchingMembers(office, query).length > 0);
    const below = office.children.map(visit).some(Boolean);
    if (fits || below) found.add(office.id);
    return fits || below;
  };
  visit(root);
  return found;
}
