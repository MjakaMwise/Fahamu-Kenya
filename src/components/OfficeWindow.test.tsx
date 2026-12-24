import { render, screen } from "@testing-library/react";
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
    expect(window.textContent).not.toMatch(/undefined|null|NaN|\[object|\.\./);
  });

  it("lists the State Departments with their Principal Secretaries", () => {
    const ps = office("principal_secretaries");
    open(ps);
    expect(screen.getAllByRole("definition").length).toBeGreaterThanOrEqual(ps.headcount);
  });

  it("leaves the pay out for a group that has none of its own", () => {
    expect(open(office("parliament"))).not.toHaveTextContent("Monthly pay");
  });

  it("says so when no figure was found", () => {
    expect(open(office("state_house_comptroller"))).toHaveTextContent("No official figure found.");
  });
});
