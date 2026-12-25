import { act, render, screen } from "@testing-library/react";
import { useReveal } from "@/hooks/useReveal";

const Section = () => {
  const { ref, visible } = useReveal();
  return <div ref={ref}>{visible ? "shown" : "hidden"}</div>;
};

describe("useReveal", () => {
  let report: (...inView: boolean[]) => void;

  beforeEach(() => {
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
          report = (...inView) => act(() => callback(inView.map((isIntersecting) => ({ isIntersecting }))));
        }
        observe() {}
        disconnect() {}
      },
    );
  });

  it("shows a section when it comes into view", () => {
    render(<Section />);
    report(false);
    expect(screen.getByText("hidden")).toBeInTheDocument();
    report(true);
    expect(screen.getByText("shown")).toBeInTheDocument();
  });

  it("also when a busy browser reports it together with an older notice", () => {
    render(<Section />);
    report(false, true);
    expect(screen.getByText("shown")).toBeInTheDocument();
  });
});
