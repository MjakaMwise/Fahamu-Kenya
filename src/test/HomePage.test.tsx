import { readFileSync } from "node:fs";
import { render, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Index from "@/pages/Index";

const data = JSON.parse(readFileSync("public/data/kenya_government_structure.json", "utf8"));

describe("home page", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", async () => ({ ok: true, json: async () => data }));
    // Reports every observed element as visible
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(private callback: (entries: { isIntersecting: boolean }[]) => void) {}
        observe() {
          this.callback([{ isIntersecting: true }]);
        }
        disconnect() {}
      },
    );
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(private callback: () => void) {}
        observe(element: Element) {
          if (element === document.body) this.callback();
        }
        disconnect() {}
      },
    );
  });

  it("fades every section in, also the ones that wait for the data", async () => {
    render(<Index />, { wrapper: MemoryRouter });
    await waitFor(() => {
      // A section that shows figures from the data file has no heading until they have loaded
      for (const section of document.querySelectorAll("section")) {
        expect(section.querySelector("h1, h2")).toBeInTheDocument();
      }
    });
    const hidden = [...document.querySelectorAll(".opacity-0 :is(h2, h3)")];
    expect(hidden.map((heading) => heading.textContent)).toEqual([]);
  });

  it("opens at the section that the address names, even before its data has loaded", () => {
    vi.stubGlobal("fetch", () => new Promise(() => {}));
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    window.location.hash = "#counties-explorer";
    render(<Index />, { wrapper: MemoryRouter });
    expect(scrollIntoView.mock.contexts).toEqual([document.getElementById("counties-explorer")]);
  });
});
