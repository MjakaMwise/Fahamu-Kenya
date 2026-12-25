import { fireEvent, render, screen } from "@testing-library/react";
import { useNavigationType } from "react-router-dom";
import indexHtml from "../../index.html?raw";
import { useGovernmentData } from "@/hooks/useGovernmentData";
import { useScrollToSection } from "@/hooks/useScrollToSection";

vi.mock("@/hooks/useGovernmentData");
vi.mock("react-router-dom");

const Page = () => {
  useScrollToSection();
  const { gov } = useGovernmentData();
  return (
    <>
      <section id="why">{gov && "The data"}</section>
      <section id="quiz">
        <button>An answer</button>
      </section>
    </>
  );
};

/** Where the menu bar ends and a section starts after a link to it */
const LINK_TOP = 74;

const visitIs = (type: "navigate" | "reload" | "back_forward") => {
  performance.getEntriesByType = () => [{ type } as PerformanceNavigationTiming];
};

const closePage = () => fireEvent(window, new Event("pagehide"));

beforeEach(() => {
  sessionStorage.clear();
  window.location.hash = "";
  visitIs("navigate");
});

afterEach(() => vi.restoreAllMocks());

describe("useScrollToSection", () => {
  // jsdom has no layout, so this is a small one: a window of 800 pixels and two sections. The first one gets 3000 pixels
  // longer when React has drawn the data in it, and a little longer when the web fonts arrive
  let fonts: number;
  let reportSize: () => void;

  const quizStart = () => 2000 + fonts + (screen.queryByText("The data") ? 3000 : 0);
  const quizTop = () => quizStart() - window.scrollY;
  const scrollTo = (y: number) => vi.stubGlobal("scrollY", Math.min(Math.max(y, 0), quizStart() + 1000));
  const scrollBy = vi.fn(({ top, behavior }: ScrollToOptions) => behavior === "instant" && scrollTo(window.scrollY + top));

  const dataIs = (state: "there" | "missing") =>
    vi.mocked(useGovernmentData).mockReturnValue({ gov: state === "there" ? {} : undefined } as ReturnType<typeof useGovernmentData>);

  const nextFrame = () => vi.advanceTimersToNextFrame();

  function open(hash: string, action = "POP") {
    fonts = 0;
    scrollTo(0);
    window.location.hash = hash;
    vi.mocked(useNavigationType).mockReturnValue(action as ReturnType<typeof useNavigationType>);
    const page = render(<Page />);
    const dataArrives = () => {
      dataIs("there");
      page.rerender(<Page />);
    };
    nextFrame();
    nextFrame();
    return { ...page, dataArrives };
  }

  const fontsArrive = () => {
    fonts += 40;
    reportSize();
  };

  /** To a place that is so many pixels below the start of the quiz */
  const scrollInQuiz = (y: number) => {
    scrollTo(quizStart() + y);
    fireEvent.scroll(window);
  };

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] });
    reportSize = () => {};
    dataIs("missing");
    vi.stubGlobal("navigation", undefined);
    scrollBy.mockClear();
    vi.stubGlobal("scrollBy", scrollBy);
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
      return { top: this.id === "quiz" ? quizTop() : 500 - window.scrollY } as DOMRect;
    });
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(private callback: () => void) {}
        observe() {
          reportSize = this.callback;
        }
        disconnect() {
          reportSize = () => {};
        }
      },
    );
  });

  afterEach(() => vi.useRealTimers());

  it("opens the page at the section in the address, and stays there while the page grows", () => {
    const { dataArrives } = open("#quiz");
    expect(quizTop()).toBe(LINK_TOP);
    // The browser also reports a scroll that the page has made itself
    fireEvent.scroll(window);
    fontsArrive();
    expect(quizTop()).toBe(LINK_TOP);
    dataArrives();
    expect(quizTop()).toBe(LINK_TOP);
    fireEvent.scroll(window);
    fontsArrive();
    expect(quizTop()).toBe(LINK_TOP);
    expect(document.body.style.overflowAnchor).toBe("none");
  });

  it("stays at the top without a section in the address", () => {
    const { dataArrives } = open("");
    dataArrives();
    fontsArrive();
    expect(window.scrollY).toBe(0);
  });

  it("does not scroll when the section is where it should be", () => {
    open("#quiz");
    scrollBy.mockClear();
    reportSize();
    expect(scrollBy).not.toHaveBeenCalled();
  });

  it.each([
    ["down", 300],
    ["up", -700],
  ])("lets go when the reader scrolls %s", (_, y) => {
    open("#quiz").dataArrives();
    expect(document.body.style.overflowAnchor).toBe("none");
    scrollInQuiz(y);
    expect(document.body.style.overflowAnchor).toBe("");
    const place = window.scrollY;
    fontsArrive();
    expect(window.scrollY).toBe(place);
  });

  it("stays at the section when the reader turns the phone, which can make the page too short for its place", () => {
    vi.stubGlobal("innerWidth", 390);
    open("#quiz").dataArrives();
    vi.stubGlobal("innerWidth", 844);
    scrollInQuiz(-500);
    expect(quizTop()).toBe(LINK_TOP);
    scrollInQuiz(300);
    const place = window.scrollY;
    fontsArrive();
    expect(window.scrollY).toBe(place);
  });

  it.each([
    ["has scrolled", 300],
    ["has followed a link", -LINK_TOP],
    ["still sees the end of the section above", -200],
  ])("keeps the place of a reader who %s before the data comes", (_, y) => {
    const { dataArrives } = open("");
    scrollInQuiz(y);
    dataArrives();
    expect(quizTop()).toBe(-y);
    fontsArrive();
    expect(quizTop()).toBe(-y);
  });

  it("keeps the place of a reader who waits for a short section while the next one is in view", () => {
    const { dataArrives } = open("");
    scrollInQuiz(-280);
    const place = window.scrollY;
    dataArrives();
    expect(window.scrollY).toBe(place);
  });

  it.each([
    ["reload", "the page closes", closePage],
    ["reload", "the page goes to the background", () => fireEvent(document, new Event("visibilitychange"))],
    ["back_forward", "the reader clicks", () => fireEvent.click(screen.getByRole("button"))],
    ["back_forward", "the reader stops scrolling", () => fireEvent(document, new Event("scrollend"))],
  ] as const)("returns to the place after a visit of type %s if it was stored when %s", (visit, _, leave) => {
    const { unmount } = open("#quiz");
    scrollInQuiz(300);
    leave();
    unmount();
    visitIs(visit);
    const { dataArrives } = open("#quiz");
    expect(quizTop()).toBe(-300);
    dataArrives();
    expect(quizTop()).toBe(-300);
  });

  it("returns to a place inside the data, although the data is not there at first", () => {
    const { dataArrives, unmount } = open("");
    dataArrives();
    scrollTo(3000);
    closePage();
    unmount();
    visitIs("reload");
    dataIs("missing");
    const reloaded = open("");
    reloaded.dataArrives();
    expect(window.scrollY).toBe(3000);
  });

  it("still opens at the section after a reload that comes before the page is long enough", () => {
    const { unmount } = open("#quiz");
    // The reader has not scrolled, but the section is not where it should be yet
    scrollTo(window.scrollY - 400);
    closePage();
    unmount();
    visitIs("reload");
    open("#quiz");
    expect(quizTop()).toBe(LINK_TOP);
  });

  it.each([
    ["on a new visit", "navigate", "#quiz", LINK_TOP],
    ["at another address", "reload", "", 2000],
  ] as const)("does not return to an old place %s", (_, visit, hash, top) => {
    const { unmount } = open("#quiz");
    scrollInQuiz(300);
    closePage();
    unmount();
    visitIs(visit);
    open(hash);
    expect(quizTop()).toBe(top);
  });

  it("keeps a place for every visit, where the browser can tell them apart", () => {
    for (const [visit, y] of [["first", 300], ["second", 600]] as const) {
      vi.stubGlobal("navigation", { currentEntry: { key: visit } });
      const { unmount } = open("");
      scrollInQuiz(y);
      closePage();
      unmount();
    }
    visitIs("back_forward");
    vi.stubGlobal("navigation", { currentEntry: { key: "first" } });
    open("");
    expect(quizTop()).toBe(-300);
  });

  it("opens at the section after a reload when no place is stored", () => {
    visitIs("reload");
    open("#quiz");
    expect(quizTop()).toBe(LINK_TOP);
  });

  it("opens at the section when the browser blocks storage", () => {
    const blocked = () => {
      throw new DOMException("Access is denied", "SecurityError");
    };
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(blocked);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(blocked);
    // An error in a listener does not reach the test by itself
    const onError = vi.fn();
    window.addEventListener("error", onError, { once: true });
    visitIs("reload");
    open("#quiz");
    closePage();
    expect(quizTop()).toBe(LINK_TOP);
    expect(onError).not.toHaveBeenCalled();
  });

  it.each([
    ["Back to the place", "POP", -300],
    ["to the section that a link names", "PUSH", LINK_TOP],
  ])("takes a reader who comes from another page of this site %s", (_, action, top) => {
    dataIs("there");
    const { unmount } = open("#quiz");
    scrollInQuiz(300);
    fireEvent.click(screen.getByRole("button"));
    unmount();
    open("#quiz", action);
    expect(quizTop()).toBe(top);
  });

  it.each([
    ["the data is still there", "there", "navigate"],
    // Then the home page is short again
    ["a reload of the other page has lost the data", "missing", "reload"],
  ] as const)("does not take the browser's own scroll after Back for the reader's if %s", (_, data, visit) => {
    const { unmount } = open("#quiz");
    scrollInQuiz(300);
    closePage();
    unmount();

    dataIs(data);
    visitIs(visit);
    scrollTo(0);
    const { rerender } = render(<Page />);
    nextFrame();
    scrollInQuiz(900);
    nextFrame();
    expect(quizTop()).toBe(-300);
    dataIs("there");
    rerender(<Page />);
    expect(quizTop()).toBe(-300);
  });

  it("makes links to a section jump until the data is there", () => {
    const { dataArrives } = open("");
    expect(document.documentElement.style.scrollBehavior).toBe("auto");
    dataArrives();
    nextFrame();
    nextFrame();
    expect(document.documentElement.style.scrollBehavior).toBe("");
  });

  it("does not let the browser glide through the whole page on the way Back", () => {
    dataIs("there");
    open("").unmount();
    render(<Page />);
    nextFrame();
    expect(document.documentElement.style.scrollBehavior).toBe("auto");
    nextFrame();
    expect(document.documentElement.style.scrollBehavior).toBe("");
  });

  it("leaves nothing behind on the next page", () => {
    open("#quiz").unmount();
    // This time, the reader goes on at once
    render(<Page />).unmount();
    expect(document.body.style.overflowAnchor).toBe("");
    expect(document.documentElement.style.scrollBehavior).toBe("");

    scrollBy.mockClear();
    scrollTo(0);
    nextFrame();
    nextFrame();
    fontsArrive();
    fireEvent.scroll(window);
    closePage();
    expect(scrollBy).not.toHaveBeenCalled();
    expect(sessionStorage).toHaveLength(0);
  });
});

describe("index.html", () => {
  const [, script] = indexHtml.match(/<script>(.*?)<\/script>/s);
  const run = () => new Function(script)();

  beforeEach(() => {
    history.scrollRestoration = "auto";
  });

  it.each(["reload", "back_forward"] as const)("keeps the browser from scrolling by itself while the home page loads (%s)", (visit) => {
    vi.useFakeTimers();
    visitIs(visit);
    run();
    expect(history.scrollRestoration).toBe("manual");
    // Browsers scroll just before or just after this event
    fireEvent(window, new Event("load"));
    expect(history.scrollRestoration).toBe("manual");
    vi.runAllTimers();
    expect(history.scrollRestoration).toBe("auto");
    vi.useRealTimers();
  });

  it("leaves a new visit and the other pages alone", () => {
    run();
    expect(history.scrollRestoration).toBe("auto");
    visitIs("reload");
    history.pushState(null, "", "/constitution");
    run();
    expect(history.scrollRestoration).toBe("auto");
    history.pushState(null, "", "/");
  });
});
