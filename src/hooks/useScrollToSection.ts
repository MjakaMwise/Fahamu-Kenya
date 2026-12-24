import { useEffect } from "react";

/**
 * Opens the page at the section that the address names, such as “#quiz”. Browsers look for it before React has
 * drawn it. The sections above it grow when their data or the web fonts arrive, so the page is held there until
 * the reader scrolls or clicks.
 */
export function useScrollToSection() {
  useEffect(() => {
    const section = document.getElementById(window.location.hash.slice(1));
    if (!section) return;

    // After a reload, the browser returns readers to where they were, so leave that to it ("auto").
    // It is "manual" if they were still held at this section: the browser would miss it on a page that grows
    const [visit] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    if (["reload", "back_forward"].includes(visit?.type) && history.scrollRestoration === "auto") return;

    let heldAt = window.scrollY;
    const hold = new ResizeObserver(() => {
      section.scrollIntoView({ behavior: "instant" });
      heldAt = window.scrollY;
    });
    const onScroll = () => {
      if (Math.abs(window.scrollY - heldAt) > 1) release();
    };
    const release = () => {
      hold.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("click", release, true);
      document.body.style.overflowAnchor = "";
      history.scrollRestoration = "auto";
    };

    hold.observe(document.body);
    window.addEventListener("scroll", onScroll);
    // Before a link is followed, so that the Back button works as usual
    window.addEventListener("click", release, true);
    // The browser must not move the page as well: it would look as if the reader had scrolled
    document.body.style.overflowAnchor = "none";
    history.scrollRestoration = "manual";
    return release;
  }, []);
}
