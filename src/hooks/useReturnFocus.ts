import { useRef } from "react";

/**
 * Puts the keyboard focus back on the card, link or button that opened a window once the window
 * closes. Radix does this by itself only for a window with a trigger button of its own.
 */
export function useReturnFocus() {
  const openedFrom = useRef<Element | null>(null);

  return {
    onOpenAutoFocus: () => {
      openedFrom.current = document.activeElement;
    },
    onCloseAutoFocus: (event: Event) => {
      event.preventDefault();
      if (openedFrom.current instanceof HTMLElement) openedFrom.current.focus({ preventScroll: true });
    },
  };
}
