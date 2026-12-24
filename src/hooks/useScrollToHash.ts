import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Scrolls to the element that the address names, such as “#article-43”, or to the top without one,
 * and unfolds what is folded in it or around it. Browsers do this by themselves, but not for content that is loaded later.
 */
export function useScrollToHash(contentReady: boolean) {
  // The key changes on every navigation, also when the same link is clicked again
  const { hash, key } = useLocation();
  useEffect(() => {
    if (!contentReady) return;
    const target = document.getElementById(hash.slice(1));
    if (!target) {
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    for (const details of [target.closest("details"), ...target.querySelectorAll("details")]) {
      if (details) details.open = true;
    }
    const scroll = () => target.scrollIntoView({ behavior: "instant" });
    scroll();

    // Web fonts that arrive later change the height of everything above the target.
    // Scroll again then, unless the reader has moved on.
    const movedOn = new AbortController();
    for (const type of ["wheel", "touchstart", "pointerdown", "keydown"]) {
      window.addEventListener(type, () => movedOn.abort(), { signal: movedOn.signal, passive: true });
    }
    document.fonts?.ready.then(() => {
      if (!movedOn.signal.aborted) scroll();
      movedOn.abort();
    });
    return () => movedOn.abort();
  }, [contentReady, hash, key]);
}
