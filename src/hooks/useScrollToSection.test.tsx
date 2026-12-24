import { fireEvent, render } from "@testing-library/react";
import { useScrollToSection } from "@/hooks/useScrollToSection";

const Page = () => {
  useScrollToSection();
  return <section id="quiz" />;
};

describe("useScrollToSection", () => {
  let pageGrows: () => void;
  const scrollIntoView = vi.fn();

  const open = (hash: string, visit = "navigate", scrollRestoration: ScrollRestoration = "auto") => {
    window.location.hash = hash;
    history.scrollRestoration = scrollRestoration;
    performance.getEntriesByType = () => [{ type: visit } as PerformanceNavigationTiming];
    render(<Page />);
    pageGrows();
  };

  beforeEach(() => {
    pageGrows = () => {};
    scrollIntoView.mockClear();
    Element.prototype.scrollIntoView = scrollIntoView;
    vi.stubGlobal("scrollY", 0);
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(private callback: () => void) {}
        observe() {
          pageGrows = this.callback;
        }
        disconnect() {
          pageGrows = () => {};
        }
      },
    );
  });

  it("opens the page at the section in the address, and again when the page grows", () => {
    // Going to the section also makes the browser report a scroll
    scrollIntoView.mockImplementationOnce(() => vi.stubGlobal("scrollY", 900));
    open("#quiz");
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    fireEvent.scroll(window);
    pageGrows();
    expect(scrollIntoView).toHaveBeenCalledTimes(2);
    expect(history.scrollRestoration).toBe("manual");
  });

  it("stays at the top without a section in the address", () => {
    open("");
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it.each([
    ["scrolls", () => fireEvent.scroll(window, { target: { scrollY: 1500 } })],
    ["clicks", () => fireEvent.click(document.body)],
  ])("lets go when the reader %s", (_, act) => {
    open("#quiz");
    act();
    pageGrows();
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(history.scrollRestoration).toBe("auto");
  });

  it("leaves readers who had scrolled away where they were after a reload", () => {
    open("#quiz", "reload");
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it("goes back to the section after a reload if they were still there", () => {
    open("#quiz", "reload", "manual");
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
  });
});
