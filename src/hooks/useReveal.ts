import { useCallback, useRef, useState } from "react";

/**
 * Turns `visible` on when an element first scrolls into view, for the fade-in of each section.
 * `ref` is a callback, so it also works for an element that appears later, such as a section
 * that waits for its data.
 */
export function useReveal() {
  const [visible, setVisible] = useState(false);
  const observer = useRef<IntersectionObserver>();

  const ref = useCallback((element: Element | null) => {
    observer.current?.disconnect();
    if (!element) return;
    observer.current = new IntersectionObserver(
      (entries) => {
        // A busy browser can report "not in view" and "in view" together
        if (!entries.some(({ isIntersecting }) => isIntersecting)) return;
        setVisible(true);
        observer.current?.disconnect();
      },
      // Counts from the edge of the screen. A share of the element would never be reached by a
      // section that is many screens high, as they are at a high zoom
      { rootMargin: "0px 0px -10% 0px" },
    );
    observer.current.observe(element);
  }, []);

  return { ref, visible };
}
