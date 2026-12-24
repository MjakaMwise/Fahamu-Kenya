import {
  asParagraph,
  findOffices,
  formatPay,
  headcountLine,
  holderLine,
  matchesSearch,
  matchingMembers,
  naturalName,
  officeLabel,
  officePay,
  payLine,
  plainName,
  seatTags,
  type Office,
} from "@/lib/government";
import { governmentData } from "@/test/dataFiles";

const makeOffice = (fields: Partial<Office>): Office => ({
  id: "office",
  arm: "executive",
  position: "Office",
  current_officeholder: "Holder",
  appointment_method: "Appointed",
  children: [],
  ...fields,
});

describe("readGovernment", () => {
  const gov = governmentData();

  it("finds an office by its id and refuses an unknown one", () => {
    expect(gov.office("cs_health").position).toBe("Cabinet Secretary, Health");
    expect(() => gov.office("cs_magic")).toThrow('no office "cs_magic"');
  });

  it("gives every Cabinet Secretary the pay set on the Cabinet", () => {
    const cabinet = gov.office("cabinet");
    for (const secretary of cabinet.children) {
      expect(officePay(secretary)).toEqual(officePay(cabinet));
      expect(secretary.salary_source).toBe(cabinet.salary_source);
      expect(payLine(secretary)).not.toContain("each");
    }
  });
});

describe("pay", () => {
  it("reads one figure, a range, basic pay and a stipend", () => {
    expect(officePay(makeOffice({ salary_ksh_monthly_gross: 957000 }))).toEqual({ kind: "gross", min: 957000, max: 957000 });
    expect(officePay(makeOffice({ salary_ksh_monthly_gross: "990000–1327888" }))).toEqual({ kind: "gross", min: 990000, max: 1327888 });
    expect(officePay(makeOffice({ salary_ksh_monthly_basic: "24350–30250" }))).toEqual({ kind: "basic", min: 24350, max: 30250 });
    expect(officePay(makeOffice({ stipend_ksh_monthly: 3000 }))).toEqual({ kind: "stipend", min: 3000, max: 3000 });
    expect(officePay(makeOffice({}))).toBeNull();
  });

  it("is written out in one short line", () => {
    const line = (fields: Partial<Office>) => payLine(makeOffice(fields)).replace("KSh\u00A0", "KSh ");
    expect(line({ salary_ksh_monthly_gross: 957000, salary_for: "each governor" })).toBe("KSh 957,000/mo each");
    expect(line({ salary_ksh_monthly_gross: 1185327, salary_for: "Speaker", holder_title: "Speaker" })).toBe("KSh 1,185,327/mo");
    expect(line({ salary_ksh_monthly_basic: "24350–30250", salary_note: "entry grade" })).toBe("Basic KSh 24,350–30,250/mo (entry grade)");
    expect(line({ stipend_ksh_monthly: 3000 })).toBe("KSh 3,000/mo stipend");
    expect(line({ salary_note: "No official figure found" })).toBe("");
    expect(formatPay({ kind: "gross", min: 990000, max: 1327888 })).toBe("KSh\u00A0990,000–1,327,888");
  });
});

describe("wording", () => {
  it("names the office, its holder and its size", () => {
    expect(officeLabel(makeOffice({ position: "Cabinet Secretary, Health" }))).toBe("Health");
    expect(officeLabel(makeOffice({ position: "President of the Republic of Kenya", short_title: "President" }))).toBe("President");
    expect(holderLine(makeOffice({ holder_title: "Chair", current_officeholder: "Francis Meja" }))).toBe("Chair: Francis Meja");
    expect(headcountLine(makeOffice({ headcount: 2172, headcount_unit: "members" }))).toBe("2,172 members");
    expect(headcountLine(makeOffice({ headcount: 450, headcount_unit: "members", headcount_approx: true }))).toBe("about 450 members");
    expect(headcountLine(makeOffice({}))).toBe("");
  });

  it("says where a seat is, without repeating the county of a Women Representative", () => {
    expect(seatTags({ constituency: "Kikuyu", county: "Kiambu", party: "UDA" })).toEqual(["Kikuyu", "Kiambu County", "UDA"]);
    expect(seatTags({ constituency: "Kiambu (CWR)", county: "Kiambu", party: "UDA" })).toEqual(["Kiambu County", "UDA"]);
    expect(seatTags({ constituency: "Nominated", county: null, party: "ODM" })).toEqual(["Nominated", "ODM"]);
  });

  it("shortens and turns names", () => {
    expect(plainName("Prof. Kithure Kindiki, E.G.H.")).toBe("Prof. Kithure Kindiki");
    expect(naturalName("Achieng, Phelister")).toBe("Phelister Achieng");
    expect(naturalName("VACANT")).toBe("VACANT");
  });

  it("ends a paragraph with a full stop, once", () => {
    expect(asParagraph("Elected by the voters")).toBe("Elected by the voters.");
    expect(asParagraph("Elected by the voters.")).toBe("Elected by the voters.");
  });
});

describe("matchesSearch", () => {
  it.each([
    ["moses wetangula", "Dr. Moses M. Wetang'ula, E.G.H."],
    ["Wetang’ula", "Dr. Moses M. Wetang'ula, E.G.H."],
    ["ndakwa david", "Ndakwa, David Athman"],
    ["muranga", "Murang'a"],
    ["trans nzoia", "Trans-Nzoia"],
    ["tharaka-nithi", "Tharaka Nithi"],
    ["cooperatives", "Co-operatives and MSMEs"],
    ["957,000", "KSh 957,000/mo"],
    ["kir", "Kirinyaga"],
    ["  ", "anything"],
  ])("%s finds %s", (query, text) => expect(matchesSearch(query, text)).toBe(true));

  it.each([
    ["eric", "America"],
    ["moses kingi", "Dr. Moses M. Wetang'ula, E.G.H."],
  ])("%s does not find %s", (query, text) => expect(matchesSearch(query, text)).toBe(false));
});

describe("findOffices", () => {
  const { root, office } = governmentData();
  const search = (query: string, arm: Office["arm"] | null = null) => [...findOffices(root, query, arm)].sort();

  it("keeps the offices above a match, so that it still hangs on the tree", () => {
    const pathTo = (id: string, from = root): string[] =>
      from.id === id ? [id] : from.children.map((o) => pathTo(id, o)).filter((path) => path.length).map((path) => [from.id, ...path])[0] ?? [];
    expect(pathTo("village_elders").length).toBeGreaterThan(5);
    expect(search("village elder")).toEqual(pathTo("village_elders").sort());
  });

  it("finds the holder of an office by first and last name", () => {
    expect(search("william ruto")).toEqual(["president"]);
  });

  it("finds a Principal Secretary by name and by State Department", () => {
    const [first] = matchingMembers(office("principal_secretaries"), "internal security");
    expect(first.state_department).toContain("Internal Security");
    expect(search(first.name)).toContain("principal_secretaries");
    expect(matchingMembers(office("principal_secretaries"), "")).toEqual([]);
  });

  it("combines the search with an arm of government", () => {
    expect(search("", "judiciary")).toContain("chief_justice");
    expect(search("", "judiciary")).not.toContain("parliament");
    expect(search("speaker", "legislature")).not.toContain("county_assembly_speakers");
    expect(search("speaker", "county")).toContain("county_assembly_speakers");
  });

  it("finds nothing for words that no office has", () => {
    expect(search("xyzzy")).toEqual([]);
  });
});
