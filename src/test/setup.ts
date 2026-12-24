import "@testing-library/jest-dom";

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

window.scrollTo = () => {};
Element.prototype.scrollTo = () => {};
Element.prototype.scrollIntoView = () => {};
