import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { formatNumber, naturalName, officeLabel, plainName } from "@/lib/government";
import Index from "@/pages/Index";
import { governmentData, serveDataFiles } from "@/test/dataFiles";

vi.mock("@/components/LoadingScreen", () => ({ default: () => null }));
// jsdom has no layout, so a chart has no space to draw in. The figures have tests of their own
vi.mock("recharts", async (original) => ({
  ...(await original<typeof import("recharts")>()),
  ResponsiveContainer: () => null,
}));

const gov = governmentData();

const renderPage = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter>
        <Index />
      </MemoryRouter>
    </QueryClientProvider>,
  );

/** Opens the home page, waits for its data and looks inside one section */
async function openSection(id: string) {
  renderPage();
  await screen.findByText("County Explorer");
  return within(document.getElementById(id));
}

const typeInto = (box: HTMLElement, value: string) => fireEvent.change(box, { target: { value } });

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

  it("names the same highest and lowest pay in its introduction as in the data", async () => {
    const why = await openSection("why");
    const president = gov.office("president").salary_ksh_monthly_gross as number;
    expect(why.getByText(new RegExp(`President's KSh ${(president / 1e6).toFixed(1)}M a month`))).toHaveTextContent(
      `Village Elder's KSh ${formatNumber(gov.office("village_elders").stipend_ksh_monthly)} stipend`,
    );
  });
});

describe("command tree", () => {
  it("opens and closes a branch", async () => {
    const tree = await openSection("structure");
    const interior = tree.getByRole("button", { name: "Interior and National Administration" });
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

  it("opens a window with the details and gives the focus back", async () => {
    const tree = await openSection("structure");
    const { position, salary_source, open_court_case, term } = gov.office("deputy_president");
    const details = tree.getByRole("button", { name: `Details: ${position}` });
    details.focus();
    fireEvent.click(details);
    const window = within(screen.getByRole("dialog", { name: position }));
    for (const text of [salary_source, open_court_case, term]) {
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
    fireEvent.click(explorer.getByRole("button", { name: "Choose a county…" }));
    typeInto(explorer.getByPlaceholderText("Search counties…"), "muranga");
    fireEvent.click(explorer.getByRole("button", { name: new RegExp(`^${county}`) }));
    const { senator } = gov.senators.find((s) => s.county === county);
    for (const name of [governor, deputy_governor, senator]) {
      expect(explorer.getByRole("heading", { name })).toBeInTheDocument();
    }
  });

  it("shows how a senator came in after a by-election", async () => {
    const explorer = await openSection("counties-explorer");
    const { county, notes } = gov.senators.find((s) => s.notes);
    fireEvent.click(explorer.getByRole("button", { name: "Choose a county…" }));
    fireEvent.click(explorer.getByRole("button", { name: new RegExp(`^${county}`) }));
    expect(explorer.getByText(notes)).toBeInTheDocument();
  });
});

describe("MP explorer", () => {
  it("lists the members of a county and opens one of them", async () => {
    const explorer = await openSection("mca-explorer");
    const members = gov.mps.filter(({ county }) => county === "Kakamega");
    fireEvent.click(explorer.getByRole("button", { name: /^Choose a county/ }));
    fireEvent.click(explorer.getByRole("button", { name: `Kakamega ${members.length} MPs` }));
    for (const { name } of members) expect(explorer.getByText(name)).toBeInTheDocument();

    const [first, second] = members;
    typeInto(explorer.getByPlaceholderText(/^Search MPs/), naturalName(first.name));
    expect(explorer.queryByText(second.name)).not.toBeInTheDocument();
    fireEvent.click(explorer.getByText(first.name));
    const window = within(screen.getByRole("dialog", { name: naturalName(first.name) }));
    expect(window.getByText(`KSh ${formatNumber(gov.office("mps").salary_ksh_monthly_gross as number)}`)).toBeInTheDocument();
  });

  it("lists the 12 nominated members apart from the counties", async () => {
    const explorer = await openSection("mca-explorer");
    fireEvent.click(explorer.getByRole("button", { name: /^Choose a county/ }));
    fireEvent.click(explorer.getByRole("button", { name: "Nominated 12 MPs" }));
    expect(explorer.getByRole("button", { name: "Nominated members" })).toBeInTheDocument();
  });
});

describe("payroll", () => {
  it("opens an institution to show each position", async () => {
    const payroll = await openSection("payroll");
    expect(payroll.queryByText("County Governors")).not.toBeInTheDocument();
    fireEvent.click(payroll.getByRole("button", { name: /County Governments/ }));
    expect(payroll.getByText("County Governors")).toBeInTheDocument();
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
