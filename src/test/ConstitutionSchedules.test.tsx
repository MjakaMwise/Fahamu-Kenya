import { readFileSync } from "node:fs";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ConstitutionPage from "@/pages/ConstitutionPage";
import { ConstitutionData } from "@/lib/constitution";

const data: ConstitutionData = JSON.parse(readFileSync("public/data/constitution.json", "utf8"));

const schedule = (n: number) => document.getElementById(`schedule-${n}`);
const sectionIds = () => Array.from(document.querySelectorAll("main section[id]"), (s) => s.id);

/** Every text in the data, except list markers such as “a” and “ii” */
function textsIn(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, child]) =>
    key === "letter" || key === "roman" ? [] : textsIn(child)
  );
}

beforeEach(async () => {
  vi.stubGlobal("fetch", async () => ({ json: async () => data }));
  vi.stubGlobal("scrollTo", vi.fn());
  render(
    <MemoryRouter>
      <ConstitutionPage />
    </MemoryRouter>
  );
  await waitFor(() => expect(schedule(1)).toBeInTheDocument());
});

afterEach(() => vi.unstubAllGlobals());

describe("the schedules on the Constitution page", () => {
  it("come after Chapter 18, in order", () => {
    expect(sectionIds().slice(-7)).toEqual([
      "chapter-18",
      "schedule-1",
      "schedule-2",
      "schedule-3",
      "schedule-4",
      "schedule-5",
      "schedule-6",
    ]);
  });

  it("show every text in the data, unchanged", () => {
    data.schedules.forEach((s) => {
      // The longest first, and each one only once, so that no text can stand in for a missing one
      let shown = schedule(s.number).textContent;
      textsIn(s)
        .sort((a, b) => b.length - a.length)
        .forEach((text) => {
          expect(shown, `schedule ${s.number}`).toContain(text);
          shown = shown.replace(text, () => "");
        });
    });
  });

  it("keep the official numbers, which skip 27 in the Fourth Schedule", () => {
    expect(schedule(1)).toHaveTextContent("46.Nyamira47.Nairobi City");
    expect(schedule(4)).toHaveTextContent("26.National elections.28.Health policy.");
  });

  it("open the articles they cite, each one in a list too", () => {
    // “… in accordance with Articles 177 and 180 of this Constitution”
    fireEvent.click(within(schedule(6)).getByLabelText("Article 180"));
    const { title } = data.chapters.flatMap((ch) => ch.articles).find((a) => a.number === 180);
    expect(screen.getByText(title, { selector: "h2" })).toBeInTheDocument();
  });

  it("do not link the articles of the former Constitution", () => {
    const cited = within(schedule(6)).getByText(/^acquired citizenship under Article 87 or 88/);
    expect(cited.querySelector("button")).toBeNull();
  });

  it("are linked from the sidebar", () => {
    const links = screen.getByText("SCHEDULES").parentElement;
    data.schedules.forEach((s, i) => {
      fireEvent.click(within(links).getByText(s.title));
      expect(window.scrollTo).toHaveBeenCalledTimes(i + 1);
    });
  });

  it("are searched, and the page says so when only a schedule matches", () => {
    const [search] = screen.getAllByPlaceholderText("Search the Constitution…");
    fireEvent.change(search, { target: { value: "peppercorn" } });
    expect(screen.getByText(/No articles match “peppercorn”, but 1 schedule does/)).toBeInTheDocument();
    expect(screen.getByText("Only 1 schedule matched")).toBeInTheDocument();
    expect(sectionIds()).toEqual(["schedule-6"]);
    expect(within(schedule(6)).getByText("peppercorn").tagName).toBe("MARK");
  });
});
