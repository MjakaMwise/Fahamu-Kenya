import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { matchSummary, searchConstitution } from "@/lib/constitution";
import ConstitutionPage from "@/pages/ConstitutionPage";
import { constitutionData, serveDataFiles } from "@/test/dataFiles";

const data = constitutionData();

const cards = (kind: "article" | "schedule") => document.querySelectorAll(`article[id^="${kind}-"]`);
const card = (id: string) => document.getElementById(id);
const marksIn = (id: string) => Array.from(card(id).querySelectorAll("mark"), (mark) => mark.textContent);

const renderPage = (address = "/constitution") =>
  render(
    <MemoryRouter initialEntries={[address]}>
      <ConstitutionPage />
    </MemoryRouter>,
  );

/** Counting the cards is quick. Looking for a text among all 264 articles is not */
const showsCards = (articles: number, schedules: number) =>
  waitFor(() => expect([cards("article").length, cards("schedule").length]).toEqual([articles, schedules]));

const openPage = async (address?: string) => {
  renderPage(address);
  await showsCards(264, 6);
};

const searchFor = (words: string) =>
  fireEvent.change(screen.getAllByLabelText("Search the Constitution…")[0], { target: { value: words } });

/** Every text in the data, except list markers such as “a” and “ii” */
function textsIn(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, child]) => (key === "letter" || key === "roman" ? [] : textsIn(child)));
}

/** What the page adds to the official text: the badge at the start of a card, labels and numbers */
const OWN_WORDS =
  /^(Art\. \d+|\w+ Schedule)|See (it on page \d+ \(PDF\))?|Part \d — |(Description|Note)—|Kiswahili|English|Chapter and Article|Time Specification|\d+\.?|\(\w+\)|[“” ]/g;

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(serveDataFiles));
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Constitution page", () => {
  it("shows every text in the data, unchanged and once", async () => {
    await openPage();
    const provisions = [
      ...data.chapters.flatMap((c) => c.articles).map((a) => [`article-${a.number}`, a] as const),
      ...data.schedules.map((s) => [`schedule-${s.number}`, s] as const),
    ];
    for (const [id, provision] of provisions) {
      // The longest first, and each one only once, so that no text can stand in for a missing one
      let shown = card(id).textContent;
      for (const text of textsIn(provision).sort((a, b) => b.length - a.length)) {
        if (!shown.includes(text)) expect(shown, id).toContain(text);
        shown = shown.replace(text, () => "");
      }
      expect(shown.replace(OWN_WORDS, ""), id).toBe("");
    }
  });

  it("keeps the official labels and numbers, which skip 27 in the Fourth Schedule", async () => {
    await openPage();
    expect(card("schedule-1")).toHaveTextContent("46.Nyamira47.Nairobi City");
    expect(card("schedule-2")).toHaveTextContent("Description—Three major strips");
    expect(card("schedule-4")).toHaveTextContent("26.National elections.28.Health policy.");
  });

  it("shows only the matches of a search, marks them and links the schedules among them", async () => {
    await openPage();
    const matches = searchConstitution(data, "recall");
    searchFor("recall");
    await showsCards(matches.articles.size, matches.schedules.size);
    const summary = screen.getByText(new RegExp(`${matchSummary(matches)} matching “recall”`));
    expect(marksIn("article-104")).toContain("recall");

    const goTo = vi.spyOn(Element.prototype, "scrollIntoView");
    fireEvent.click(within(summary).getByRole("button", { name: "Fifth Schedule" }));
    expect(goTo.mock.contexts).toEqual([card("schedule-5")]);

    fireEvent.click(within(card("article-104")).getByRole("button", { name: /^Open Article 104/ }));
    const window = screen.getByRole("dialog", { name: /^Article 104/ });
    expect(window.querySelector("h2 mark")).toHaveTextContent("recall");
    expect(within(window).getByText("Plain Language").nextElementSibling.querySelector("mark")).toBeInTheDocument();
  });

  it("goes to the first match when it is far below the top of its card", async () => {
    await openPage();
    searchFor("recall");
    const link = await screen.findByRole("button", { name: "Fifth Schedule" });
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
      return { top: this.tagName === "MARK" ? 5000 : 0 } as DOMRect;
    });
    const goTo = vi.spyOn(Element.prototype, "scrollIntoView");
    fireEvent.click(link);
    expect(goTo.mock.contexts).toEqual([card("schedule-5").querySelector("tbody mark")]);
  });

  it("can be searched and navigated on a phone", async () => {
    await openPage();
    fireEvent.click(screen.getByRole("button", { name: "Open navigation" }));
    fireEvent.change(within(screen.getByRole("main")).getByRole("textbox"), { target: { value: "recall" } });
    const { articles, schedules } = searchConstitution(data, "recall");
    await showsCards(articles.size, schedules.size);

    // The second copy of the navigation lies over the page. A search opens its groups and leaves out the rest
    const buttons = within(screen.getAllByRole("navigation")[1]).getAllByRole("button");
    const entries = buttons.filter((button) => !button.hasAttribute("aria-expanded"));
    expect(entries.map((entry) => parseInt(entry.textContent))).toEqual([...articles, ...schedules]);
    fireEvent.click(entries[0]);
    expect(screen.getAllByRole("navigation")).toHaveLength(1);
  });

  it("does not search for a hyphen alone", async () => {
    await openPage();
    searchFor("baraka");
    await showsCards(0, 1);
    searchFor("-");
    await showsCards(264, 6);
    expect(screen.queryByText(/matching/)).not.toBeInTheDocument();
  });

  it("marks a match that runs over the end of a link, a line or a term", async () => {
    await openPage();
    searchFor("article 6(1)");
    await waitFor(() => expect(cards("article").length).toBeLessThan(264));
    expect(marksIn("schedule-1").join("")).toBe("Article 6(1)");
    expect(card("schedule-1")).toHaveTextContent("See Article 6(1)1.Mombasa");
    searchFor("baraka kwetu. haki iwe");
    await showsCards(0, 1);
    expect(marksIn("schedule-2")).toEqual(["baraka kwetu.", "Haki iwe"]);
    searchFor('"youth" means');
    await showsCards(1, 0);
    expect(marksIn("article-260")).toEqual(["“youth”", " means"]);
  });

  it("says so when only a schedule matches, and explains every schedule in full", async () => {
    await openPage();
    for (const { number, simple_explanation } of data.schedules) {
      const explanation = within(card(`schedule-${number}`)).getByText(simple_explanation);
      expect(explanation.className).not.toMatch(/line-clamp/);
    }
    searchFor("peppercorn");
    await showsCards(0, 1);
    expect(screen.getByText(/^No articles match “peppercorn”, but 1 schedule does:/)).toHaveTextContent("Sixth Schedule");
  });

  it("marks the name of a schedule", async () => {
    await openPage();
    searchFor("sixth schedule");
    await waitFor(() => expect(cards("article").length).toBeLessThan(264));
    expect(marksIn("schedule-6")[0]).toBe("Sixth Schedule");
  });

  it("opens at the place that the address names", async () => {
    const goTo = vi.spyOn(Element.prototype, "scrollIntoView");
    await openPage("/constitution#schedule-4");
    expect(goTo.mock.contexts).toEqual([card("schedule-4")]);
  });

  it("goes to an article or a schedule from the sidebar", async () => {
    await openPage();
    const sidebar = within(screen.getByRole("navigation", { name: "Chapters and schedules" }));
    const goTo = vi.spyOn(Element.prototype, "scrollIntoView");
    fireEvent.click(sidebar.getByRole("button", { name: /National symbols and national days/ }));
    fireEvent.click(sidebar.getByRole("button", { name: "SCHEDULES" }));
    fireEvent.click(sidebar.getByRole("button", { name: /National oaths and affirmations/ }));
    expect(goTo.mock.contexts).toEqual([card("article-9"), card("schedule-3")]);
  });

  it("hides the explanation at the pointer when a search takes its card away", async () => {
    await openPage();
    const { simple_explanation } = data.chapters.flatMap((c) => c.articles).find((a) => a.number === 9);
    fireEvent.mouseEnter(within(card("article-9")).getByRole("button", { name: /^Open Article 9/ }));
    expect(screen.getAllByText(simple_explanation)).toHaveLength(2);
    searchFor("baraka");
    await showsCards(0, 1);
    expect(screen.queryByText(simple_explanation)).not.toBeInTheDocument();
  });

  it("lists the schedules in order and opens one from its card", async () => {
    await openPage();
    expect(Array.from(cards("schedule"), ({ id }) => id)).toEqual(data.schedules.map((s) => `schedule-${s.number}`));
    fireEvent.click(within(card("schedule-5")).getByRole("button", { name: /^Open Fifth Schedule/ }));
    const window = within(screen.getByRole("dialog", { name: /^Fifth Schedule/ }));
    // Each chapter is the heading of the laws under it
    expect(window.getAllByRole("rowheader")).toHaveLength(data.schedules.find((s) => s.number === 5).chapters.length);
  });

  it("opens a schedule from an article, follows a link in it and gives the focus back", async () => {
    await openPage();
    const link = within(card("article-6")).getByRole("link", { name: "First Schedule" });
    link.focus();
    fireEvent.click(link);
    const window = screen.getByRole("dialog", { name: /^First Schedule/ });
    expect(window).toHaveTextContent("47.Nairobi City");
    fireEvent.click(within(window).getByRole("link", { name: "Article 6" }));
    expect(screen.getByRole("dialog", { name: /^Article 6/ })).toBeInTheDocument();
    fireEvent.keyDown(document.activeElement, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(link).toHaveFocus());
  });

  it("does not link the articles of the former Constitution", async () => {
    await openPage();
    const cited = within(card("schedule-6")).getByText(/^acquired citizenship under Article 87 or 88/);
    expect(cited.querySelector("a")).toBeNull();
  });

  it("opens the home page at its top", async () => {
    render(
      <MemoryRouter initialEntries={["/constitution"]}>
        <Routes>
          <Route path="/" element="The home page" />
          <Route path="/constitution" element={<ConstitutionPage />} />
        </Routes>
      </MemoryRouter>,
    );
    await showsCards(264, 6);
    const scrollTo = vi.spyOn(window, "scrollTo");
    fireEvent.click(screen.getByRole("link", { name: "Home" }));
    expect(screen.getByText("The home page")).toBeInTheDocument();
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "instant" });
  });

  it("says so when the text does not load", async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new Error("offline"));
    renderPage();
    expect(await screen.findByText(/Failed to load/)).toBeInTheDocument();
  });
});
