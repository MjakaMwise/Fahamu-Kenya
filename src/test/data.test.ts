import { cardName, payRange } from "@/hooks/useGovernmentData";
import { allOffices, byId, peopleIn, readArticles, readGovernment, surname, withCommas } from "./files";

const { tree } = readGovernment();
const list = allOffices(tree);
const offices = byId(tree);
const { counties, senators, mps } = peopleIn(offices);

const isFilled = (text: unknown) => typeof text === "string" && text.trim() !== "";
const repeated = (values: string[]) => values.filter((value, i) => values.indexOf(value) !== i);
const oneTo = (last: number) => Array.from({ length: last }, (_, i) => i + 1);

it("gives every office its own id", () => {
  expect(repeated(list.map((office) => office.id))).toEqual([]);
});

describe("counties", () => {
  it("lists all 47 counties once", () => {
    expect(counties.map((c) => c.county_code).sort((a, b) => a - b)).toEqual(oneTo(47));
    expect(repeated(counties.map((c) => c.county))).toEqual([]);
  });

  it("has a governor, a deputy governor and one senator for each county", () => {
    const incomplete = counties.filter(({ county_code, county, governor, deputy_governor }) => {
      const own = senators.filter((s) => s.county_code === county_code && s.county === county);
      return !isFilled(governor) || !isFilled(deputy_governor) || own.length !== 1 || !isFilled(own[0].senator);
    });
    expect(incomplete).toEqual([]);
    expect(senators).toHaveLength(47);
  });
});

describe("members of the National Assembly", () => {
  const nominated = mps.filter((mp) => mp.constituency === "Nominated");
  const womenReps = mps.filter((mp) => mp.constituency.endsWith("(CWR)"));
  const constituencies = mps.filter((mp) => !nominated.includes(mp) && !womenReps.includes(mp));

  it("has 349 members: 290 constituencies, 47 women representatives and 12 nominated", () => {
    expect(constituencies).toHaveLength(290);
    expect(womenReps).toHaveLength(47);
    expect(nominated).toHaveLength(12);
    expect(mps).toHaveLength(349);
    expect(mps.filter((mp) => !isFilled(mp.name) || !isFilled(mp.party))).toEqual([]);
  });

  it("has no duplicate seat", () => {
    expect(repeated(constituencies.map((mp) => mp.constituency.trim().toLowerCase()))).toEqual([]);
    expect(womenReps.map((mp) => mp.county).sort()).toEqual(counties.map((c) => c.county).sort());
  });

  it("puts every seat except the nominated ones in one of the 47 counties", () => {
    const names = counties.map((c) => c.county);
    expect(constituencies.filter((mp) => !names.includes(mp.county))).toEqual([]);
    expect(nominated.filter((mp) => mp.county !== null)).toEqual([]);
  });
});

describe("pay", () => {
  it("has breakdowns that add up to the total", () => {
    const withBreakdown = list.filter((office) => office.salary_breakdown);
    const wrong = withBreakdown.filter(({ salary_breakdown, salary_ksh_monthly_gross }) => {
      const sum = Object.values(salary_breakdown).reduce((a, b) => a + b, 0);
      return sum !== salary_ksh_monthly_gross;
    });
    expect(withBreakdown.length).toBeGreaterThan(0);
    expect(wrong.map((office) => office.id)).toEqual([]);
  });

  it("is a number, a low–high range, \"varies\" or null, so that no figure silently disappears", () => {
    const unreadable = list.filter((office) => {
      const pay = office.salary_ksh_monthly_gross;
      const range = payRange(office);
      return pay === null || pay === "varies" ? range !== null : !(range?.low > 0 && range.high >= range.low);
    });
    expect(unreadable.map((office) => office.id)).toEqual([]);
  });

  it("is the same for both Speakers, who share one salary card", () => {
    expect(offices.senate.salary_ksh_monthly_gross).toBe(offices.national_assembly.salary_ksh_monthly_gross);
  });
});

// These catch an entry that was only half updated: a new name in one field and the old one in another.
describe("wording that repeats a fact from the same file", () => {
  it("has short names made only of words from the full name", () => {
    const words = (name: string) => name.replace(/\(.*?\)/g, "").split(/[\s,]+/).filter((word) => word && !word.endsWith("."));
    const outdated = list
      .filter((office) => !office.tree_caption)
      .flatMap((office) => [office.tree_name, office.card_name]
        .filter((name) => name && !words(name).every((word) => office.current_officeholder.includes(word)))
        .map((name) => `${office.id}: "${name}" is not "${office.current_officeholder}"`));
    expect(outdated).toEqual([]);
  });

  it("names the same Chief Justice and Speaker wherever they are mentioned", () => {
    const chiefJustice = surname(offices.chief_justice.current_officeholder);
    expect(offices.jsc.current_officeholder).toContain(chiefJustice);
    expect(offices.judiciary.current_officeholder).toContain(chiefJustice);
    expect(offices.parliamentary_service_commission.current_officeholder).toContain(surname(offices.national_assembly.current_officeholder));
  });

  it("has quiz explanations that match the current Deputy President and village elder stipend", () => {
    expect(offices.deputy_president.quiz_explanation).toContain(cardName(offices.deputy_president));
    expect(offices.village_elders.quiz_explanation).toContain(`KSh ${withCommas(payRange(offices.village_elders).low)}`);
  });

  it("has the same numbers in the screen wording as in the rest of the entry", () => {
    const numbers = (...texts: string[]): string[] =>
      texts.join(" ").replace(/Constitution \d{4}/g, "").match(/\d+(,\d{3})*/g) ?? [];
    const outdated = list.filter((office) => {
      const { position, current_officeholder, appointment_method, constitutional_basis, notes } = office;
      const full = numbers(position, current_officeholder, appointment_method, constitutional_basis, notes);
      return numbers(office.tree_label, office.tree_caption, office.card_name).some((number) => !full.includes(number));
    });
    expect(outdated.map((office) => office.id)).toEqual([]);
  });

  it("has written counts that match the lists", () => {
    expect(offices.cabinet.tree_label).toContain(`(${offices.cabinet.children.length} Cabinet Secretaries)`);
    expect(offices.mps.tree_label).toContain(`(${mps.length})`);
    expect(offices.iebc.tree_name).toContain(`(+ ${offices.iebc.members.length - 1} Commissioners)`);
  });
});

describe("Constitution", () => {
  it("has all 264 articles, each with its text and an explanation", () => {
    const articles = readArticles();
    const incomplete = articles.filter(({ title, clauses, simple_explanation }) =>
      !isFilled(title) || !isFilled(simple_explanation) || clauses.length === 0 || !clauses.every((clause) => isFilled(clause.text)));
    expect(articles.map((article) => article.number)).toEqual(oneTo(264));
    expect(incomplete.map((article) => article.number)).toEqual([]);
  });
});
