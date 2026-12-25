import { ARMS, officePay, plainName, type Office, type OfficeMember } from "@/lib/government";
import { constitutionData, governmentData } from "@/test/dataFiles";

// Checks that public/data/kenya_government_structure.json agrees with itself and with the numbers
// the Constitution fixes. Run it after every update. It cannot tell whether a name or a figure is
// still true, only whether the file is complete and consistent.

const { root, office, counties, senators, mps } = governmentData();

const offices: Office[] = [];
const collect = (o: Office) => {
  offices.push(o);
  o.children.forEach(collect);
};
collect(root);

/** Constituencies of each county, in the order of the First Schedule (IEBC boundaries of 2012) */
const CONSTITUENCIES = {
  "Mombasa": 6, "Kwale": 4, "Kilifi": 7, "Tana River": 3, "Lamu": 2, "Taita Taveta": 4, "Garissa": 6, "Wajir": 6,
  "Mandera": 6, "Marsabit": 4, "Isiolo": 2, "Meru": 9, "Tharaka-Nithi": 3, "Embu": 4, "Kitui": 8, "Machakos": 8,
  "Makueni": 6, "Nyandarua": 5, "Nyeri": 6, "Kirinyaga": 4, "Murang'a": 7, "Kiambu": 12, "Turkana": 6,
  "West Pokot": 4, "Samburu": 3, "Trans Nzoia": 5, "Uasin Gishu": 6, "Elgeyo Marakwet": 4, "Nandi": 6,
  "Baringo": 6, "Laikipia": 3, "Nakuru": 11, "Narok": 6, "Kajiado": 5, "Kericho": 6, "Bomet": 5, "Kakamega": 12,
  "Vihiga": 5, "Bungoma": 9, "Busia": 7, "Siaya": 6, "Kisumu": 7, "Homa Bay": 8, "Migori": 8, "Kisii": 9,
  "Nyamira": 4, "Nairobi City": 17,
};

/** Every field an office may have. The app leaves a misspelled one out without a word */
const FIELDS = [
  "id", "position", "short_title", "also_called", "level", "arm", "current_officeholder", "holder_title", "party", "constituency",
  "county", "since", "headcount", "headcount_unit", "headcount_approx", "salary_ksh_monthly_gross", "salary_ksh_monthly_basic",
  "stipend_ksh_monthly", "salary_for", "salary_note", "salary_breakdown", "salary_source", "appointment_method",
  "constitutional_basis", "term", "open_court_case", "notes", "members", "children",
];

const repeated = (names: string[]) => names.filter((name, i) => names.indexOf(name) !== i);
const isVacant = (name: string) => /vacant/i.test(name);
const lettersOf = (text: string) => text.toLowerCase().replace(/[^a-z]/g, "");

describe("offices", () => {
  it("have an id of their own", () => {
    expect(repeated(offices.map(({ id }) => id))).toEqual([]);
  });

  it.each(offices.map((o) => [o.id, o] as const))("%s says what it is, who holds it and how it is filled", (_, o) => {
    expect(ARMS).toHaveProperty(o.arm);
    expect(o.position).toBeTruthy();
    expect(o.current_officeholder).toBeTruthy();
    expect(o.appointment_method).toBeTruthy();
    if ("headcount" in o) expect([typeof o.headcount, !!o.headcount_unit]).toEqual(["number", true]);
    expect(Object.keys(o).filter((key) => !FIELDS.includes(key))).toEqual([]);
  });

  it("list as many members as they count", () => {
    const listed = offices.filter(({ id, members, headcount }) => members && headcount && id !== "senators");
    for (const { id, members, headcount } of listed) expect([id, members.length]).toEqual([id, headcount]);
    // Only the 47 elected senators are listed. The other 20 are nominated (Art. 98)
    expect([senators.length, office("senators").headcount]).toEqual([47, 67]);
    expect(office("cabinet").children).toHaveLength(office("cabinet").headcount);
  });

  it.each(["county_governments", "governors", "deputy_governors", "county_assembly_structure", "county_assembly_speakers"])(
    "%s counts one for each county",
    (id) => expect(office(id).headcount).toBe(counties.length),
  );

  it("name each listed person once, with a role or a State Department", () => {
    const people = offices
      .filter(({ id }) => !["mps", "senators", "county_governments"].includes(id))
      .flatMap(({ id, members }) => ((members ?? []) as OfficeMember[]).map((member) => ({ id, ...member })));
    expect(people.filter(({ name, role, state_department }) => !name || !(role || state_department))).toEqual([]);
    expect(repeated(people.flatMap(({ state_department }) => state_department ?? []))).toEqual([]);
    expect(repeated(office("cabinet").children.map((o) => o.current_officeholder).filter((name) => !isVacant(name)))).toEqual([]);
  });

  it("have the same chair at the top and in the list of members", () => {
    for (const { current_officeholder, members } of offices) {
      const chair = ((members ?? []) as OfficeMember[]).find(({ role }) => /^Chair/.test(role));
      if (chair) expect(chair.name).toBe(current_officeholder);
    }
  });
});

describe("pay", () => {
  const paid = offices.filter(officePay);

  it.each(paid.map((o) => [o.id, o] as const))("of %s is a sound figure with a source", (_, o) => {
    const { min, max } = officePay(o);
    expect(min).toBeGreaterThan(0);
    expect(max).toBeGreaterThanOrEqual(min);
    expect(o.salary_source).toBeTruthy();
    // The pay is for the named holder, for each member of a group, or for the person who heads the body
    if (o.holder_title || o.headcount) expect(o.salary_for).toMatch(new RegExp(`^(each .+|${o.holder_title})$`));
    if (o.salary_breakdown) {
      const { basic, house_allowance, market_adjustment } = o.salary_breakdown;
      expect(basic + house_allowance + market_adjustment).toBe(o.salary_ksh_monthly_gross);
    }
  });

  it("is the same for both Speakers, who share a card", () => {
    expect(officePay(office("national_assembly"))).toEqual(officePay(office("senate")));
  });
});

describe("counties", () => {
  it("are the 47 of the First Schedule, in its order", () => {
    const [firstSchedule] = constitutionData().schedules;
    if (firstSchedule.number !== 1) throw new Error("The First Schedule should come first");
    expect(counties.map(({ county }) => lettersOf(county))).toEqual(firstSchedule.counties.map(({ name }) => lettersOf(name)));
    expect(counties.map(({ county_code }) => county_code)).toEqual(firstSchedule.counties.map(({ number }) => number));
    expect(counties.map(({ county }) => county)).toEqual(Object.keys(CONSTITUENCIES));
  });

  it("each have a governor, a deputy governor and a senator of their own", () => {
    for (const role of ["governor", "deputy_governor"] as const) {
      const names = counties.map((c) => c[role]);
      expect(counties.filter((c) => !c[role]).map(({ county }) => `${county}: no ${role}`)).toEqual([]);
      expect(repeated(names.filter((name) => !isVacant(name)))).toEqual([]);
    }
    expect(senators.map(({ county }) => county)).toEqual(counties.map(({ county }) => county));
    expect(senators.map(({ county_code }) => county_code)).toEqual(counties.map(({ county_code }) => county_code));
    expect(repeated(senators.map(({ senator }) => senator).filter((name) => !isVacant(name)))).toEqual([]);
    expect([...counties, ...senators].filter(({ party }) => !party)).toEqual([]);
  });
});

describe("National Assembly", () => {
  const nominated = mps.filter(({ county }) => county === null);
  const women = mps.filter(({ constituency }) => constituency?.includes("(CWR)"));
  const constituencies = mps.filter((mp) => !nominated.includes(mp) && !women.includes(mp));

  it("gives each member a name as Parliament writes it, a constituency and a party", () => {
    const named = ({ name = "" }: { name: string }) => isVacant(name) || /^[^,]+, [^,]+$/.test(name);
    expect(mps.filter((mp) => !named(mp) || !mp.constituency || !mp.party)).toEqual([]);
  });

  it("has 290 constituency seats, 47 for women and 12 for nominated members (Art. 97)", () => {
    expect([constituencies.length, women.length, nominated.length]).toEqual([290, 47, 12]);
    expect(nominated.every(({ constituency }) => constituency === "Nominated")).toBe(true);
  });

  it("lists each seat and each member once", () => {
    expect(repeated([...constituencies, ...women].map(({ constituency }) => constituency))).toEqual([]);
    expect(repeated(mps.map(({ name }) => name).filter((name) => !isVacant(name)))).toEqual([]);
  });

  it("has the right number of seats in each county", () => {
    const seats = counties.map(({ county }) => [county, constituencies.filter((mp) => mp.county === county).length]);
    expect(Object.fromEntries(seats)).toEqual(CONSTITUENCIES);
    expect(women.map(({ county }) => `${county} (CWR)`)).toEqual(women.map(({ constituency }) => constituency));
    expect(women.map(({ county }) => county).sort()).toEqual(counties.map(({ county }) => county).sort());
  });
});

describe("people with two roles", () => {
  /** Whether two names share two words. Titles and middle names do not matter: "Prof. Junet Mohamed" is "Nuh, Junet Mohamed" */
  const samePerson = (one: string, other: string) => {
    const [a, b] = [one, other].map((name) => name.toLowerCase().split(/[^a-z']+/).filter((word) => word.length > 2));
    return a.filter((word) => b.includes(word)).length >= 2;
  };

  /** Whether a note still gives a member the post that someone else holds */
  const outdated = ({ position, current_officeholder }: Office, name: string, note: string) =>
    new RegExp(`(?<!Deputy )${position.split(",")[0]}`).test(note) && !samePerson(name, current_officeholder);

  it.each(["dsp_na", "majority_leader_na", "minority_leader_na"])("%s holds the seat the list of MPs gives them", (id) => {
    const { current_officeholder, constituency, county = null, party } = office(id);
    expect(mps.filter(({ name, notes }) => outdated(office(id), name, notes))).toEqual([]);
    if (isVacant(current_officeholder)) return;
    const mp = mps.find((m) => m.constituency === constituency && samePerson(m.name, current_officeholder));
    expect([current_officeholder, mp?.county, mp?.party]).toEqual([current_officeholder, county, party]);
  });

  it.each(["dsp_senate", "majority_leader_senate", "minority_leader_senate"])("%s is the senator of their county", (id) => {
    const { current_officeholder, county, party } = office(id);
    expect(senators.filter(({ senator, notes }) => outdated(office(id), senator, notes))).toEqual([]);
    // The file does not list the 20 nominated senators
    if (isVacant(current_officeholder) || !county) return;
    const senator = senators.find((s) => s.county === county && samePerson(s.senator, current_officeholder));
    expect([current_officeholder, senator?.party]).toEqual([current_officeholder, party]);
  });

  it("the commissions of the Judiciary and of Parliament have the right chair (Art. 127 and 171)", () => {
    const nameOf = (id: string) => plainName(office(id).current_officeholder).split(" ").slice(-2).join(" ");
    expect(nameOf("jsc")).toBe(nameOf("chief_justice"));
    expect(nameOf("parliamentary_service_commission")).toBe(nameOf("national_assembly"));
  });
});
