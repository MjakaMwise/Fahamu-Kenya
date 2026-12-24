import { fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import type { Office } from "@/hooks/useGovernmentData";
import { allOffices, byId, readGovernment, surname, withCommas } from "./files";

/** Loads the screens afresh with the data file, after an optional change to it */
async function open(change?: (offices: Record<string, Office>) => void) {
  const file = readGovernment();
  const offices = byId(file.tree);
  change?.(offices);
  const fetch = vi.fn(async () => ({ json: async () => file }));
  return { offices, fetch, ...(await load(fetch)) };
}

async function load(fetch: () => Promise<unknown>) {
  vi.stubGlobal("fetch", fetch);
  vi.resetModules(); // the app keeps the file it has loaded
  const component = async (name: string) => (await import(`../components/${name}.tsx`)).default;
  return {
    CommandTree: await component("CommandTree"),
    SalaryInsights: await component("SalaryInsights"),
    Quiz: await component("Quiz"),
    Features: await component("Features"),
    ArmsStrip: await component("ArmsStrip"),
    ParastatalPayroll: await component("ParastatalPayroll"),
    CountyExplorer: await component("CountyExplorer"),
    MCAExplorer: await component("MCAExplorer"),
    ...(await import("@/hooks/useGovernmentData")),
    ...(await import("@/hooks/usePayrollData")),
  };
}

const textOf = (element: Element) => element.textContent;

/** Answers the first question, then returns the options of the one about the Deputy President */
async function openDeputyPresidentQuestion(container: HTMLElement) {
  fireEvent.click(await screen.findByText("47"));
  fireEvent.click(screen.getByText("Next Question →"));
  expect(textOf(container)).toContain("Who is the current Deputy President");
  return screen.getAllByRole("button");
}

afterEach(() => vi.unstubAllGlobals());

describe("screens", () => {
  it("show every office-holder and pay figure of the data file on the command tree", async () => {
    const { offices, CommandTree, payRange } = await open();
    const { container } = render(<CommandTree />);
    await screen.findByText("Deputy President");
    fireEvent.click(screen.getByText("Expand All"));

    const text = textOf(container);
    const onTree = allOffices(offices.president).filter((office) => !office.tree_hidden);
    const missing = onTree.filter((office) => {
      const name = office.tree_caption ?? surname(office.current_officeholder);
      const pay = payRange(office);
      return !text.includes(name) || (pay && !text.includes(withCommas(pay.low)));
    });
    expect(missing.map((office) => office.id)).toEqual([]);
  });

  it("all follow one change in the data file", async () => {
    const before = byId(readGovernment().tree).deputy_president;
    const { fetch, cardName, CommandTree, SalaryInsights, Quiz, Features, usePayrollData } = await open((offices) => {
      Object.assign(offices.deputy_president, {
        current_officeholder: "Dr. Amina Example, E.G.H.",
        tree_name: undefined,
        card_name: "Dr. Amina Example",
        quiz_explanation: "Dr. Amina Example was sworn in as Deputy President.",
        salary_ksh_monthly_gross: 1300001,
      });
      offices.president.salary_ksh_monthly_gross = 1600000;
      offices.county_governor.salary_ksh_monthly_gross = 970001;
      offices.village_elders.salary_ksh_monthly_gross = 4000;
    });
    const tree = render(<CommandTree />).container;
    const cards = render(<SalaryInsights />).container;
    const features = render(<Features />).container;
    const quiz = render(<Quiz />).container;
    const payroll = renderHook(() => usePayrollData()).result;

    await waitFor(() => expect(textOf(tree)).toContain("Dr. Amina Example, E.G.H. · KSh 1,300,001/mo"));
    fireEvent.click(screen.getByText("Expand All"));
    expect(textOf(tree)).toContain("KSh 970,001/mo");
    expect(textOf(cards)).toContain("Dr. Amina ExampleKSh 1,300,001 /month");
    expect(textOf(cards)).toContain("47 GovernorsKSh 970,001 /month");
    expect(textOf(features)).toContain("from the President's KSh 1.6M a month to a Village Elder's KSh 4,000 stipend");
    const pay = Object.fromEntries(payroll.current.groups.flatMap((g) => g.entries).map((e) => [e.position, e.salary]));
    expect(pay).toMatchObject({ "Deputy President": 1300001, "County Governors": 970001 });

    await openDeputyPresidentQuestion(quiz);
    fireEvent.click(screen.getByText("Dr. Amina Example", { selector: "button" }));
    expect(textOf(quiz)).toContain("Dr. Amina Example was sworn in as Deputy President.");

    expect(textOf(tree)).not.toContain(before.tree_name ?? before.current_officeholder);
    for (const section of [cards, quiz]) expect(textOf(section)).not.toContain(cardName(before));
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("offer the current Deputy President once in the quiz, and only as the right answer", async () => {
    const { offices, Quiz } = await open();
    const options = await openDeputyPresidentQuestion(render(<Quiz />).container);
    const holder = offices.deputy_president.current_officeholder;
    expect(options.map(textOf).filter((option) => option.split(" ").every((word) => holder.includes(word)))).toHaveLength(1);
  });

  it("read every county, senator and MP, and leave no payroll row empty", async () => {
    const { useGovernmentData, usePayrollData } = await open();
    const { result } = renderHook(() => ({ data: useGovernmentData(), payroll: usePayrollData() }));
    await waitFor(() => expect(result.current.data.loading).toBe(false));

    const { counties, senators, mps } = result.current.data;
    expect([counties.length, senators.length, mps.length]).toEqual([47, 47, 349]);
    const rows = result.current.payroll.groups.flatMap((group) => group.entries);
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.filter((row) => !(row.count > 0 && row.salary > 0))).toEqual([]);
  });

  it("have typed head counts that match the data file", async () => {
    const { offices, ArmsStrip, usePayrollData } = await open();
    const { result } = renderHook(() => usePayrollData());
    await waitFor(() => expect(result.current.loading).toBe(false));

    const count = Object.fromEntries(result.current.groups.flatMap((group) => group.entries).map((row) => [row.position, row.count]));
    expect(offices.court_of_appeal.position).toContain(`(${count["Court of Appeal Judges"]} judges)`);
    expect(offices.high_court.position).toContain(`(${count["High Court Judges"]} judges)`);
    expect(offices.employment_labour_court.position).toContain(`(${count["Employment and Labour Relations Court Judges"]} judges)`);
    expect(offices.environment_land_court.position).toContain(`(${count["Environment and Land Court Judges"]} judges)`);
    expect(offices.senators.notes).toContain(`= ${count["Other Senators"] + 3} total`);
    expect(offices.cecms.tree_caption).toContain(`about ${count["County Executive Committee Members"]} in all`);
    expect(offices.mcas.notes).toContain(`${withCommas(count["Members of County Assembly (MCAs)"])} in office`);

    const strip = textOf(render(<ArmsStrip />).container);
    const judges = result.current.groups.find((group) => group.id === "judiciary").entries.reduce((sum, row) => sum + row.count, 0);
    expect(strip).toContain(`${offices.cabinet.children.length} CSs`);
    expect(strip).toContain(`${judges} Judges`);
    expect(strip).toContain(`${offices.independent_offices.children.length} Offices`);
  });

  it("fade in when scrolled to, even if the data arrives later", async () => {
    vi.stubGlobal("IntersectionObserver", class {
      constructor(private report: (entries: { isIntersecting: boolean }[]) => void) {}
      observe() { this.report([{ isIntersecting: true }]); }
      disconnect() {}
    });
    const { CommandTree, SalaryInsights, ParastatalPayroll, CountyExplorer, MCAExplorer, Quiz } = await open();
    const sections = [CommandTree, SalaryInsights, ParastatalPayroll, CountyExplorer, MCAExplorer, Quiz];
    const { container } = render(<>{sections.map((Section, i) => <Section key={i} />)}</>);
    await waitFor(() => expect(container.querySelectorAll("h2")).toHaveLength(sections.length));

    const hidden = [...container.querySelectorAll("h2")].filter((heading) => heading.closest(".opacity-0"));
    expect(hidden.map(textOf)).toEqual([]);
  });

  it("say so when the data file cannot be loaded", async () => {
    const { CommandTree, SalaryInsights, Quiz, Features } = await load(() => Promise.reject(new Error("offline")));
    const { container } = render(<><Features /><CommandTree /><SalaryInsights /><Quiz /></>);
    await waitFor(() => expect(screen.getAllByText(/could not be loaded/)).toHaveLength(3));
    expect(textOf(container)).toContain("Knowing how much they earn is your constitutional right.");
  });
});
