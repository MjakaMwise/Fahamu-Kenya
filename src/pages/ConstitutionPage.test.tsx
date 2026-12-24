import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { findMatches, matchSummary } from "@/lib/constitution";
import ConstitutionPage from "@/pages/ConstitutionPage";
import { constitutionData, serveDataFiles } from "@/test/dataFiles";

const cards = (kind: "article" | "schedule") => document.querySelectorAll(`article[id^="${kind}-"]`);

const renderPage = () =>
  render(
    <MemoryRouter>
      <ConstitutionPage />
    </MemoryRouter>,
  );

/** Counting the cards is quick. Looking for a text among all 264 articles is not */
const showsCards = (articles: number, schedules: number) =>
  waitFor(() => expect([cards("article").length, cards("schedule").length]).toEqual([articles, schedules]));

const openPage = async () => {
  renderPage();
  await showsCards(264, 6);
};

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(serveDataFiles));
});

describe("Constitution page", () => {
  it("shows all articles and schedules, and only the matches of a search", async () => {
    await openPage();
    const matches = findMatches(constitutionData(), "recall");
    fireEvent.change(screen.getAllByLabelText("Search the Constitution")[0], { target: { value: "recall" } });
    await showsCards(matches.articles.size, matches.schedules.size);
    expect(screen.getByText(new RegExp(`${matchSummary(matches)} matching “recall”`))).toBeInTheDocument();
  });

  it("opens a schedule and follows a link in it to an article", async () => {
    await openPage();
    fireEvent.click(document.querySelector('#schedule-5 [role="button"]'));
    const window = screen.getByRole("dialog", { name: /^Fifth Schedule/ });
    fireEvent.click(within(window).getAllByRole("link", { name: "Article 104" })[0]);
    expect(screen.getByRole("dialog", { name: /^Article 104/ })).toBeInTheDocument();
  });

  it("says so when the text does not load", async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new Error("offline"));
    renderPage();
    expect(await screen.findByText(/Failed to load/)).toBeInTheDocument();
  });
});
