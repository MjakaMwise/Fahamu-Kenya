import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { BrowserRouter, MemoryRouter } from "react-router-dom";
import Hero from "@/components/Hero";
import { formatNumber, formatPay, naturalName, officeLabel, officePay, plainName, readGovernment, type Office } from "@/lib/government";
import { payrollGroups } from "@/lib/payroll";
import Index from "@/pages/Index";
import { governmentData, serveDataFiles } from "@/test/dataFiles";

// The opening screen is over at once
vi.mock("@/components/LoadingScreen", async () => {
  const { useEffect } = await import("react");
  const LoadingScreen = ({ onDone }: { onDone: () => void }) => {
    useEffect(onDone, [onDone]);
    return null;
  };
  return { default: LoadingScreen };
});
// jsdom has no layout, so a chart has no space to draw in. The figures have tests of their own
vi.mock("recharts", async (original) => ({
  ...(await original<typeof import("recharts")>()),
  ResponsiveContainer: () => null,
}));

// Counts how often the page is drawn
vi.mock("@/components/Hero", async (original) => {
  const { default: Hero } = await original<typeof import("@/components/Hero")>();
  return { default: vi.fn(Hero) };
});

const gov = governmentData();

const renderPage = (Router = MemoryRouter) =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <Router>
        <Index />
      </Router>
    </QueryClientProvider>,
  );

/** Opens the home page, waits for its data and looks inside one section */
async function openSection(id: string) {
  renderPage();
  await screen.findByText("County Explorer");
  return within(document.getElementById(id));
}

const typeInto = (box: HTMLElement, value: string) => fireEvent.change(box, { target: { value } });

/** Opens the list of counties in a section and picks the county that a search finds */
function chooseCounty(section: ReturnType<typeof within>, county: string, query = county) {
  fireEvent.click(section.getByRole("button", { name: /^Choose a county/ }));
  const list = within(screen.getByRole("dialog", { name: "Counties" }));
  typeInto(list.getByRole("textbox"), query);
  fireEvent.click(list.getByRole("button", { name: new RegExp(`^${county}`) }));
}

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(serveDataFiles));
});

describe("home page", () => {
  it("fades every section in, also the ones that wait for the data", async () => {
    // Tailwind is not loaded here. This one rule lets toBeVisible() notice a section that stays hidden
    const style = document.head.appendChild(document.createElement("style"));
    style.textContent = ".opacity-0 { opacity: 0 }";

    await openSection("structure");
    const headings = screen.getAllByRole("heading", { level: 2 });
    expect(headings.length).toBeGreaterThanOrEqual(10);
    for (const heading of headings) expect(heading).toBeVisible();
    style.remove();
  });

  it("has no gaps in its sentences", async () => {
    await openSection("structure");
    expect(document.body.textContent.match(/.{0,60}(undefined|NaN|\[object).{0,20}/g) ?? []).toEqual([]);
  });

  it("loads the data once for all sections", async () => {
    await openSection("structure");
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("offers another try when the data does not load", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response("", { status: 500 }));
    renderPage();
    const buttons = await screen.findAllByRole("button", { name: "try again" });
    expect(buttons).toHaveLength(5);
    fireEvent.click(buttons[0]);
    expect(await screen.findByText("County Explorer")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "try again" })).not.toBeInTheDocument();
  });

  it("opens at the section that the address names and keeps the place when the data arrives", async () => {
    // jsdom has no layout. In this one, the quiz starts lower once the data is drawn, and other sections do not matter
    const quizStart = () => (screen.queryByText("County Explorer") ? 9000 : 6000);
    const start = (id: string) => ({ hero: 0, quiz: quizStart() })[id] ?? 20_000;
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
      return { top: start(this.id) - window.scrollY } as DOMRect;
    });
    let dataArrives: () => void;
    vi.stubGlobal("fetch", async (url: string) => {
      await new Promise<void>((resolve) => (dataArrives = resolve));
      return serveDataFiles(url);
    });
    vi.stubGlobal("scrollY", 0);
    vi.stubGlobal("scrollBy", ({ top, behavior }: ScrollToOptions) => {
      expect(behavior).toBe("instant");
      vi.stubGlobal("scrollY", window.scrollY + top);
    });
    const scrollIntoView = vi.spyOn(Element.prototype, "scrollIntoView");
    window.location.hash = "#quiz";
    renderPage();
    // Just under the menu bar
    expect(quizStart() - window.scrollY).toBe(57);
    expect(window.scrollY).toBe(5943);

    // The reader scrolls on, but not within the first two frames: until then, Chrome may scroll by itself
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
    vi.stubGlobal("scrollY", 6200);
    fireEvent.scroll(window);
    dataArrives();
    await screen.findByText("County Explorer");
    expect(window.scrollY).toBe(9200);
    // Another jump to the section, such as after the opening screen, would move readers away after a reload
    expect(scrollIntoView).not.toHaveBeenCalled();
    window.location.hash = "";
    vi.stubGlobal("scrollY", 0);
    vi.restoreAllMocks();
  });

  it("does not draw everything again when the reader follows a link to a section", async () => {
    renderPage(BrowserRouter);
    await screen.findByText("County Explorer");
    vi.mocked(Hero).mockClear();
    history.pushState(null, "", "#quiz");
    fireEvent.popState(window);
    expect(Hero).not.toHaveBeenCalled();
    history.replaceState(null, "", "/");
  });

  it("names the same highest and lowest pay in its introduction as in the data", async () => {
    const why = await openSection("why");
    const president = gov.office("president").salary_ksh_monthly_gross as number;
    expect(why.getByText(new RegExp(`President's KSh ${(president / 1e6).toFixed(1)}M a month`))).toHaveTextContent(
      `Village Elder's KSh ${formatNumber(gov.office("village_elders").stipend_ksh_monthly)} stipend`,
    );
  });

  it("does not claim more offices than the tree has", async () => {
    const hero = await openSection("hero");
    const count = (office: Office): number => office.children.reduce((sum, child) => sum + count(child), 1);
    const claim = hero.getByText("Offices Mapped").previousElementSibling.textContent;
    expect(count(gov.root)).toBeGreaterThanOrEqual(parseInt(claim));
  });
});

describe("command tree", () => {
  it("opens and closes a branch", async () => {
    const tree = await openSection("structure");
    const interior = tree.getByRole("button", { name: officeLabel(gov.office("cs_interior")) });
    const below = officeLabel(gov.office("cs_interior").children[0]);
    expect(tree.queryByText(below)).not.toBeInTheDocument();
    fireEvent.click(interior);
    expect(interior).toHaveAttribute("aria-expanded", "true");
    expect(tree.getByText(below)).toBeInTheDocument();
    fireEvent.click(interior);
    expect(tree.queryByText(below)).not.toBeInTheDocument();
  });

  it("finds a Principal Secretary by name and shows the State Department", async () => {
    const tree = await openSection("structure");
    const { name, state_department } = gov.office("principal_secretaries").members[0] as Record<string, string>;
    typeInto(tree.getByRole("searchbox"), name);
    expect(tree.getByText(`${name}, ${state_department}`)).toBeInTheDocument();
    expect(tree.queryByText("Attorney General")).not.toBeInTheDocument();
  });

  it("says so when nothing matches", async () => {
    const tree = await openSection("structure");
    typeInto(tree.getByRole("searchbox"), "xyzzy");
    expect(tree.getByRole("status")).toHaveTextContent("No office here matches “xyzzy”");
  });

  it("shows the group picked in the overview, also when it is picked twice", async () => {
    const tree = await openSection("structure");
    const judiciary = within(document.getElementById("arms")).getByRole("button", { name: /Judiciary/ });
    for (let i = 0; i < 2; i++) {
      fireEvent.click(judiciary);
      expect(tree.getByText("High Court")).toBeInTheDocument();
      expect(tree.queryByText("Attorney General")).not.toBeInTheDocument();
      fireEvent.click(tree.getByRole("button", { name: "All" }));
      expect(tree.getByText("Attorney General")).toBeInTheDocument();
    }
  });

  it("opens a group again when it is picked a second time after Collapse All", async () => {
    const tree = await openSection("structure");
    const judiciary = within(document.getElementById("arms")).getByRole("button", { name: /Judiciary/ });
    fireEvent.click(judiciary);
    fireEvent.click(tree.getByRole("button", { name: "Collapse All" }));
    expect(tree.queryByText("High Court")).not.toBeInTheDocument();
    fireEvent.click(judiciary);
    expect(tree.getByText("High Court")).toBeInTheDocument();
  });

  it("offers to search all offices when a group has no match", async () => {
    const tree = await openSection("structure");
    fireEvent.click(tree.getByRole("button", { name: "Judiciary" }));
    const president = plainName(gov.office("president").current_officeholder);
    typeInto(tree.getByRole("searchbox"), president);
    expect(tree.getByRole("status")).toHaveTextContent(`No office under Judiciary matches “${president}”`);
    fireEvent.click(tree.getByRole("button", { name: "Search all offices" }));
    expect(tree.getByText("President")).toBeInTheDocument();
    expect(document.body).not.toHaveFocus();
  });

  it("leaves the tree alone when only a punctuation mark is typed", async () => {
    const tree = await openSection("structure");
    const offices = () => tree.getAllByRole("button", { name: /^Details:/ }).length;
    const before = offices();
    typeInto(tree.getByRole("searchbox"), ".");
    expect(offices()).toBe(before);
  });

  it("opens a window with the details and gives the focus back", async () => {
    const tree = await openSection("structure");
    const { position, salary_source, term } = gov.office("deputy_president");
    const details = tree.getByRole("button", { name: `Details: ${position}` });
    details.focus();
    fireEvent.click(details);
    const window = within(screen.getByRole("dialog", { name: position }));
    for (const text of [salary_source, term]) {
      expect(window.getByText(text, { exact: false })).toBeInTheDocument();
    }
    fireEvent.click(window.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await waitFor(() => expect(details).toHaveFocus());
  });
});

describe("County Explorer", () => {
  it("shows who leads a county, found without its apostrophe", async () => {
    const explorer = await openSection("counties-explorer");
    const { county, governor, deputy_governor } = gov.counties.find((c) => c.county === "Murang'a");
    chooseCounty(explorer, county, "muranga");
    const { senator } = gov.senators.find((s) => s.county === county);
    for (const name of [governor, deputy_governor, senator]) {
      expect(explorer.getByRole("heading", { name })).toBeInTheDocument();
    }
  });

  it("shows how a senator came in after a by-election", async () => {
    const file = await (await serveDataFiles("/data/kenya_government_structure.json")).json();
    const [senator] = readGovernment(file).senators;
    const { county } = senator;
    const notes = (senator.notes = "Elected in the 27 November 2025 by-election");
    vi.mocked(fetch).mockResolvedValueOnce(new Response(JSON.stringify(file)));
    const explorer = await openSection("counties-explorer");
    chooseCounty(explorer, county);
    expect(explorer.getByText(notes, { exact: false })).toBeInTheDocument();
  });

  it("finds a county by its governor, and closes the list with Escape", async () => {
    const explorer = await openSection("counties-explorer");
    const selector = explorer.getByRole("button", { name: "Choose a county…" });
    selector.focus();
    fireEvent.click(selector);
    const list = within(screen.getByRole("dialog", { name: "Counties" }));
    const { county, governor } = gov.counties[0];
    typeInto(list.getByRole("textbox"), governor);
    expect(list.getAllByRole("button").map(({ textContent }) => textContent)).toEqual([`${county}#001`]);
    fireEvent.keyDown(list.getByRole("textbox"), { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await waitFor(() => expect(selector).toHaveFocus());
  });
});

describe("MP explorer", () => {
  it("lists the members of a county and opens one of them", async () => {
    const explorer = await openSection("mca-explorer");
    const members = gov.mps.filter(({ county }) => county === "Kakamega");
    chooseCounty(explorer, `Kakamega ${members.length} seats`, "kakamega");
    for (const { name } of members) expect(explorer.getByText(name)).toBeInTheDocument();

    const [first, second] = members;
    typeInto(explorer.getByPlaceholderText(/^Search MPs/), naturalName(first.name));
    expect(explorer.queryByText(second.name)).not.toBeInTheDocument();
    fireEvent.click(explorer.getByText(first.name));
    const window = within(screen.getByRole("dialog", { name: naturalName(first.name) }));
    expect(window.getByText(`KSh ${formatNumber(gov.office("mps").salary_ksh_monthly_gross as number)}`)).toBeInTheDocument();
  });

  it.each(["dsp_na", "majority_leader_na", "minority_leader_na"])("gives %s the pay of that post, not of the seat", async (id) => {
    const post = gov.office(id);
    if (/^vacant/i.test(post.current_officeholder)) return;
    const explorer = await openSection("mca-explorer");
    const { name } = gov.mps.find((mp) => mp.constituency === post.constituency && (mp.county || mp.notes === post.position));
    if (post.county) chooseCounty(explorer, post.county);
    else chooseCounty(explorer, "Nominated 12 seats", "nominated");
    fireEvent.click(explorer.getByText(name));
    expect(screen.getByRole("dialog")).toHaveTextContent(formatPay(officePay(post)).replace("\u00A0", " "));
    expect(officePay(post).min).toBeGreaterThan(officePay(gov.office("mps")).min);
  });

  it("lists the 12 nominated members apart from the counties", async () => {
    const explorer = await openSection("mca-explorer");
    chooseCounty(explorer, "Nominated 12 seats", "nominated");
    expect(explorer.getByRole("button", { name: "Nominated members" })).toBeInTheDocument();
  });
});

describe("figures", () => {
  it("shows on each pay card what the data file says", async () => {
    const cards = await openSection("salaries");
    for (const [title, id] of [["President", "president"], ["County Governor", "governors"], ["Deputy Governor", "deputy_governors"], ["Attorney General", "attorney_general"]]) {
      expect(cards.getByText(title).parentElement).toHaveTextContent(formatPay(officePay(gov.office(id))).replace("\u00A0", " "));
    }
  });

  it("counts in the overview what the data file counts", async () => {
    const arms = await openSection("arms");
    const { count } = payrollGroups(gov).find(({ arm }) => arm === "judiciary");
    expect(arms.getByRole("button", { name: /Judiciary/ })).toHaveTextContent(`${count} Judges`);
  });
});

describe("payroll", () => {
  it("opens an institution to show each position", async () => {
    const payroll = await openSection("payroll");
    expect(payroll.queryByText("County Governors")).not.toBeInTheDocument();
    fireEvent.click(payroll.getByRole("button", { name: /County Governments/ }));
    expect(payroll.getByText("County Governors")).toBeInTheDocument();
    for (const [title, id] of [["County Governors", "governors"], ["Deputy Governors", "deputy_governors"], ["County Assembly Speakers", "county_assembly_speakers"]]) {
      const { min: pay } = officePay(gov.office(id));
      const yearly = `${((gov.office(id).headcount * pay * 12) / 1e6).toFixed(1)}M`;
      expect(payroll.getByText(title).closest("tr")).toHaveTextContent(new RegExp(`${formatNumber(pay)}.*${yearly}$`));
    }
    const monthly = payrollGroups(gov).reduce((sum, group) => sum + group.monthly, 0);
    expect(payroll.getByText("Per Month").nextElementSibling).toHaveTextContent(`KSh ${(monthly / 1e9).toFixed(2)}B`);
    expect(payroll.getByText("Per Year").nextElementSibling).toHaveTextContent(`KSh ${((monthly * 12) / 1e9).toFixed(2)}B`);
  });
});

describe("quiz", () => {
  it("gives full marks to answers that agree with the data", async () => {
    const quiz = await openSection("quiz");
    const answers = [
      String(gov.counties.length),
      plainName(gov.office("deputy_president").current_officeholder),
      "Salaries & Remuneration Commission (SRC)",
      String(gov.mps.length),
      gov.office("village_elders").position,
    ];
    for (const answer of answers) {
      fireEvent.click(quiz.getByRole("button", { name: answer }));
      // The explanation names the Deputy President too
      if (answer === answers[1]) expect(quiz.getByText((text) => text.startsWith(`${answer} `))).toBeInTheDocument();
      fireEvent.click(quiz.getByRole("button", { name: /Next Question|See Results/ }));
    }
    expect(quiz.getByText("5/5")).toBeInTheDocument();
  });

  it("explains the stipend with the amount in the data", async () => {
    const quiz = await openSection("quiz");
    for (let question = 1; question < 5; question++) {
      fireEvent.click(quiz.getAllByRole("button")[0]);
      fireEvent.click(quiz.getByRole("button", { name: /Next Question/ }));
    }
    fireEvent.click(quiz.getAllByRole("button")[0]);
    const stipend = formatNumber(gov.office("village_elders").stipend_ksh_monthly);
    expect(quiz.getByText(new RegExp(`KSh ${stipend} monthly stipend`))).toBeInTheDocument();
  });
});
