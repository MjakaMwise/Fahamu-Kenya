import "@testing-library/jest-dom";
import { configure } from "@testing-library/react";

// How long to wait for something to appear. A busy machine can need seconds to draw a page
configure({ asyncUtilTimeout: 15_000 });

// jsdom has no layout and leaves out the browser features below, so the tests get stand-ins

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  }),
});

/** Reports an element as in view as soon as something observes it */
class InstantIntersectionObserver {
  constructor(private callback: (entries: { isIntersecting: boolean; target: Element }[]) => void) {}
  observe(target: Element) {
    this.callback([{ isIntersecting: true, target }]);
  }
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal("IntersectionObserver", InstantIntersectionObserver);

class IdleResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal("ResizeObserver", IdleResizeObserver);

// Current browsers return a promise from these, which must not end up as the clean-up of an effect
const scroll = () => Promise.resolve() as unknown as void;
window.scrollTo = scroll;
window.scrollBy = scroll;
Element.prototype.scrollTo = scroll;
Element.prototype.scrollIntoView = scroll;
