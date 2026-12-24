import { useCallback, useRef, useState } from "react";

/**
 * Turns `visible` on when an element first scrolls into view, for the fade-in of each section.
 * `ref` is a callback, so it also works for an element that appears later, such as a section
 * that waits for its data.
 */
export function useReveal(options: IntersectionObserverInit = { threshold: 0.1 }) {
  const [visible, setVisible] = useState(false);
  const observer = useRef<IntersectionObserver>();
  const settings = useRef(options);

  const ref = useCallback((element: Element | null) => {
    observer.current?.disconnect();
    if (!element) return;
    observer.current = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setVisible(true);
      observer.current?.disconnect();
    }, settings.current);
    observer.current.observe(element);
  }, []);

  return { ref, visible };
}
