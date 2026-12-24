import { render, screen, within } from "@testing-library/react";
import OfficeWindow from "@/components/OfficeWindow";
import type { Office } from "@/lib/government";
import { governmentData } from "@/test/dataFiles";

const { root, office } = governmentData();
const all = (o: Office): Office[] => [o, ...o.children.flatMap(all)];

const open = (o: Office) => {
  render(<OfficeWindow office={o} onClose={() => {}} />);
  return screen.getByRole("dialog");
};

describe("OfficeWindow", () => {
  it.each(all(root).map((o) => [o.id, o] as const))("reads well for %s", (_, o) => {
    const window = open(o);
    expect(window).toHaveAccessibleName(o.position);
    for (const text of [o.current_officeholder, o.notes, o.appointment_method, o.constitutional_basis, o.term, o.since, o.open_court_case, o.salary_source]) {
      if (text) expect(window).toHaveTextContent(text);
    }
    // "annulled", "nullified" and "null and void" are normal words in a court case
    expect(window.textContent).not.toMatch(/undefined|(?<![a-z])null(?![a-z]| and void)|NaN|\[object|\.\./);
  });

  it("lists the State Departments with their Principal Secretaries", () => {
    const ps = office("principal_secretaries");
    open(ps);
    const list = screen.getByRole("heading", { name: "State Departments" }).closest("section");
    expect(within(list).getAllByRole("definition")).toHaveLength(ps.headcount);
  });

  it("leaves the pay out for a group that has none of its own", () => {
    expect(open(office("parliament"))).not.toHaveTextContent("Monthly pay");
  });

  it("says so when no figure was found", () => {
    expect(open({ ...office("parliament"), salary_note: "No official figure found" })).toHaveTextContent("No official figure found.");
  });
});
