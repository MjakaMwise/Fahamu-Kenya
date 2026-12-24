import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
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

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(serveDataFiles));
});

describe("Constitution page", () => {
  it("shows every text in the data, unchanged", async () => {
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
    }
  });

  it("keeps the official numbers, which skip 27 in the Fourth Schedule", async () => {
    await openPage();
    expect(card("schedule-1")).toHaveTextContent("46.Nyamira47.Nairobi City");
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
    goTo.mockRestore();

    fireEvent.click(within(card("article-104")).getByRole("button", { name: /^Open Article 104/ }));
    expect(screen.getByRole("dialog").querySelector("h2 mark")).toHaveTextContent("recall");
  });

  it("marks a match that runs over the end of a link or a line", async () => {
    await openPage();
    searchFor("article 6(1)");
    await waitFor(() => expect(cards("article").length).toBeLessThan(264));
    expect(marksIn("schedule-1").join("")).toBe("Article 6(1)");
    searchFor("baraka kwetu. haki iwe");
    await showsCards(0, 1);
    expect(marksIn("schedule-2")).toEqual(["baraka kwetu.", "Haki iwe"]);
  });

  it("opens at the place that the address names", async () => {
    const goTo = vi.spyOn(Element.prototype, "scrollIntoView");
    await openPage("/constitution#schedule-4");
    expect(goTo.mock.contexts).toEqual([card("schedule-4")]);
    goTo.mockRestore();
  });

  it("goes to an article or a schedule from the sidebar", async () => {
    await openPage();
    const sidebar = within(screen.getByRole("navigation", { name: "Chapters and schedules" }));
    const goTo = vi.spyOn(Element.prototype, "scrollIntoView");
    fireEvent.click(sidebar.getByRole("button", { name: /National symbols and national days/ }));
    fireEvent.click(sidebar.getByRole("button", { name: "SCHEDULES" }));
    fireEvent.click(sidebar.getByRole("button", { name: /National oaths and affirmations/ }));
    expect(goTo.mock.contexts).toEqual([card("article-9"), card("schedule-3")]);
    goTo.mockRestore();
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
    await openPage();
    const scrollTo = vi.spyOn(window, "scrollTo");
    fireEvent.click(screen.getByRole("link", { name: "Home" }));
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "instant" });
    scrollTo.mockRestore();
  });

  it("says so when the text does not load", async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new Error("offline"));
    renderPage();
    expect(await screen.findByText(/Failed to load/)).toBeInTheDocument();
  });
});
