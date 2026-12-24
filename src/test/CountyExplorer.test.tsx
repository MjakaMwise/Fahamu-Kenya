import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import CountyExplorer from "@/components/CountyExplorer";

const file = JSON.parse(readFileSync("public/data/kenya_government_structure.json", "utf8"));

/** Reports every element as visible as soon as it is observed */
class AlwaysVisibleObserver {
  constructor(private report: (entries: { isIntersecting: boolean }[]) => void) {}
  observe() {
    this.report([{ isIntersecting: true }]);
  }
  disconnect() {}
}

beforeEach(() => {
  vi.stubGlobal("IntersectionObserver", AlwaysVisibleObserver);
  vi.stubGlobal("fetch", async () => ({ json: async () => file }));
});

afterEach(() => vi.unstubAllGlobals());

it("fades the County Explorer in after the data has loaded", async () => {
  render(<CountyExplorer />);
  expect(screen.getByText("Loading county data…")).toBeInTheDocument();

  await screen.findByRole("heading", { name: "County Explorer" });
  expect(document.querySelector("#counties-explorer > div")).toHaveClass("opacity-100");
});
