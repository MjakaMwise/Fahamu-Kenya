import { readFileSync } from "node:fs";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import History from "@/components/History";
import HistoryPage from "@/pages/HistoryPage";
import { HistoryData, Holder, decimalYear, isLoose, postsByPerson, searchHistory } from "@/lib/history";

const data: HistoryData = JSON.parse(readFileSync("public/data/kenya_history.json", "utf8"));

const main = () => document.querySelector("main");
const openLists = () => Array.from(document.querySelectorAll("details[open]"), (d) => d.closest("section").id);

/** Every text in the data that a reader should see */
function textsIn(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, child]) => (["id", "group", "sources"].includes(key) ? [] : textsIn(child)));
}

/** Everything in the data that names its sources */
function sourced(value: unknown): { sources: string[] }[] {
  if (typeof value !== "object" || value === null) return [];
  const own = "sources" in value && Array.isArray(value.sources) ? [value as { sources: string[] }] : [];
  return [...own, ...Object.values(value).flatMap(sourced)];
}

async function open(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/history/:part?" element={<HistoryPage />} />
      </Routes>
    </MemoryRouter>
  );
  await waitFor(() => expect(main()).toBeInTheDocument());
}

beforeEach(() => {
  vi.stubGlobal("fetch", async () => ({ ok: true, json: async () => data }));
  vi.stubGlobal("scrollTo", vi.fn());
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => vi.unstubAllGlobals());

describe("the history data", () => {
  it("names a source for every entry, and a title for every source", () => {
    const { eras, offices, governors, sectors } = data;
    const used = new Set(sourced({ eras, offices, governors, sectors }).flatMap((x) => x.sources));
    expect([...used].sort()).toEqual(Object.keys(data.sources).sort());
    // and is shown under a name that says what it is
    expect(Object.entries(data.sources).filter(([, title]) => !/\p{L}{3}/u.test(String(title).split(": ").pop()!))).toEqual([]);
    // A governor without a note of their own stands in the lists that the whole section names
    const plain = governors.counties.flatMap((c) => c.governors).filter((g) => !g.did && !g.end);
    const entries = sourced({ eras, offices, governors, sectors }).filter((x) => !plain.includes(x as Holder));
    expect(entries.filter((x) => x.sources.length === 0)).toEqual([]);
  });

  it("lists the holders of each office in order, and only the last can be in office", () => {
    const lists = [
      ...data.offices.map(({ id, holders }) => ({ id, holders })),
      ...data.governors.counties.map(({ name, governors }) => ({ id: name, holders: governors })),
    ];
    lists.forEach(({ id, holders }) => {
      expect(holders.slice(0, -1).filter((h) => !h.to).map((h) => h.name), id).toEqual([]);
      // A start such as “1967 or later” says nothing about the order
      const starts = holders.filter((h) => !/later/.test(h.from)).map((h) => Math.floor(decimalYear(h.from)));
      expect(starts, id).toEqual([...starts].sort((a, b) => a - b));
    });
    expect(data.governors.counties.filter((c) => c.governors[c.governors.length - 1].to)).toEqual([]);
  });
});

describe("the history page", () => {
  it.each([
    ["/history", () => data.eras],
    ["/history/offices", () => [data.offices, data.governors]],
    ["/history/services", () => data.sectors],
  ])("shows everything that the data has for %s, with links to its sources", async (path, part) => {
    await open(path);
    // The spaces inside the dates of a term do not break
    const shown = main().textContent.replace(/\u00a0/g, " ");
    // Figures such as “1,811 km (1963)” are shown in two pieces, but in the same order
    expect(textsIn(part()).filter((text) => !shown.includes(text))).toEqual([]);
    const links = new Set(Array.from(main().querySelectorAll("a"), (a) => a.getAttribute("href")));
    expect(sourced(part()).flatMap((x) => x.sources).filter((url) => !links.has(url))).toEqual([]);
  });

  it("says where else the search found something, and shows it there unfolded", async () => {
    await open("/history");
    const { title, holders } = data.offices.find((o) => o.id === "attorney-general");
    const name = holders[0].name;
    fireEvent.change(screen.getAllByPlaceholderText("Search the history…")[0], { target: { value: name } });
    const status = await screen.findByRole("status");
    fireEvent.click(await within(status).findByRole("link", { name: "Who led" }));
    expect(await within(main()).findByRole("heading", { name: title })).toBeInTheDocument();
    expect(openLists()).toContain("office-attorney-general");
    expect(within(main()).getAllByText(name, { selector: "mark" }).length).toBeGreaterThan(0);
  });

  it("finds a section by the text at its top, and shows no empty list then", async () => {
    await open("/history");
    const search = screen.getAllByPlaceholderText("Search the history…")[0];
    const { id, summary } = data.eras[0];
    fireEvent.change(search, { target: { value: summary } });
    await within(main()).findByText(summary, { selector: "mark" });
    expect(Array.from(main().querySelectorAll("section"), (s) => s.id)).toEqual([`era-${id}`]);
    expect(main().querySelector("section ol")).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("1 match for");

    data.offices.forEach(({ id, about, gaps = about }) => {
      [about, gaps].forEach((text) => expect(searchHistory(data, text).offices.map((o) => o.id)).toContain(id));
    });
  });

  it("draws a term dashed when its exact dates are not known, and explains the dashes", async () => {
    expect(isLoose({ from: "1967 or later", to: "1999 or earlier" })).toBe(true);
    expect(isLoose({ from: "1990", to: "1992 or earlier" })).toBe(true);
    // In office at least from 2014 to 2015
    expect(isLoose({ from: "2014 or earlier", to: "2015" })).toBe(false);
    expect(isLoose({ from: "October 2022 or earlier" })).toBe(false);

    await open("/history/offices");
    data.offices.forEach(({ id, holders }) => {
      const section = document.getElementById(`office-${id}`);
      const loose = holders.filter(isLoose);
      expect(section.querySelectorAll(".border-dashed").length, id).toBe(loose.length);
      expect(section.textContent.includes("Dashed: "), id).toBe(loose.length > 0);
    });
  });

  it("unfolds only the office that a link leads to", async () => {
    await open("/history/offices#office-attorney-general");
    expect(openLists()).toEqual(["office-attorney-general"]);
  });

  it("links the other posts that someone has held", async () => {
    await open("/history/offices");
    const entries = Array.from(document.querySelectorAll("main li[id]"), (li) => li.id);
    expect(new Set(entries).size).toBe(entries.length);
    postsByPerson(data).forEach((posts, name) => {
      posts.forEach(({ id, section }) => {
        const elsewhere = posts.filter((post) => post.section !== section).map((post) => `/history/offices#${post.id}`);
        const links = document.getElementById(id).querySelectorAll('a[href^="/history/offices#"]');
        expect(Array.from(links, (a) => a.getAttribute("href")), name).toEqual(elsewhere);
      });
    });
  });
});

describe("the turning points on the home page", () => {
  it("are events of the timeline and lead to their era", () => {
    vi.stubGlobal("IntersectionObserver", class { observe() {} disconnect() {} });
    render(
      <MemoryRouter>
        <History />
      </MemoryRouter>
    );
    const links = within(screen.getByRole("list")).getAllByRole("link");
    expect(links).toHaveLength(5);
    links.forEach((link) => {
      const era = data.eras.find((e) => link.getAttribute("href") === `/history#era-${e.id}`);
      const [year, title] = Array.from(link.children, (c) => c.textContent);
      const event = era.events.find((e) => e.title === title);
      expect(event?.date, title).toContain(year);
      expect(event.landmark, title).toBe(true);
    });
  });
});
