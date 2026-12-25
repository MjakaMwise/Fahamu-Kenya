import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useNavigationType } from "react-router-dom";
import { useGovernmentData } from "@/hooks/useGovernmentData";

/** A section and how far from the top of the screen it starts */
interface Place {
  section: string;
  top: number;
}

/** Where a section starts after a link to it: scroll-padding-top in index.css */
const LINK_TOP = 74;

const sectionInAddress = (): Place => ({ section: window.location.hash.slice(1), top: LINK_TOP });

/**
 * The section that the reader looks at: the one at the top of the screen, or the next one if that starts within 200
 * pixels. All that a section says while it waits for the data is then above the screen or behind the menu bar
 */
function currentPlace(): Place {
  const tops = [...document.querySelectorAll("section[id]")].map((s) => ({ section: s.id, top: s.getBoundingClientRect().top }));
  return tops.filter(({ top }) => top <= 200).pop();
}

/** Every entry of the browser's history keeps its own place. In browsers without `navigation`, every address does */
function storedAs() {
  const { navigation } = window as { navigation?: { currentEntry: { key: string } } };
  return `place ${navigation?.currentEntry.key ?? window.location.href}`;
}

function storePlace(place: Place) {
  try {
    sessionStorage.setItem(storedAs(), JSON.stringify(place));
  } catch {
    // Some readers block storage. For them, a reload opens the page at the section in the address
  }
}

/** Where the reader left the page that they now come back to */
function placeBefore(): Place | undefined {
  try {
    return JSON.parse(sessionStorage.getItem(storedAs()));
  } catch {
    // As above
  }
}

/** After a reload, or after Back from another website */
function isOpenedAgain() {
  const [visit] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  return ["reload", "back_forward"].includes(visit?.type);
}

/**
 * Opens the home page at the section that the address names, such as “#quiz”, and after a reload or Back where the
 * reader was. Browsers do this before React has drawn the page, and after Back they only go to the start of the section.
 *
 * The sections grow when the data and the web fonts arrive. So the page is held at that place until the reader
 * scrolls. A reader who scrolls before the data has come keeps the place where they are then.
 */
export function useScrollToSection() {
  const action = useNavigationType();
  const { gov } = useGovernmentData();
  // Only a reader who comes from another page of this site finds the data there at once
  const [fromThisSite] = useState(Boolean(gov));
  const [place, setPlace] = useState(() => {
    const comesBack = action === "POP" && (fromThisSite || isOpenedAgain());
    return (comesBack && placeBefore()) || sectionInAddress();
  });
  const heldPlace = useRef<Place>(null);

  // The data has come. Read the place now, before React draws the data and the sections grow
  const [drawn, setDrawn] = useState(gov);
  if (gov !== drawn) {
    setDrawn(gov);
    setPlace(heldPlace.current ?? currentPlace());
  }

  useLayoutEffect(() => {
    const section = place && document.getElementById(place.section);
    if (!section) return;
    heldPlace.current = place;
    // The browser must not move the page as well: it would look as if the reader had scrolled
    document.body.style.overflowAnchor = "none";

    let heldAt: number;
    let width: number;
    const hold = () => {
      const shift = section.getBoundingClientRect().top - place.top;
      // Even a scroll by 0 would stop a smooth scroll that has just begun, as after a click on a pillar
      if (Math.abs(shift) > 1) window.scrollBy({ top: shift, behavior: "instant" });
      heldAt = window.scrollY;
      width = window.innerWidth;
    };
    const onScroll = () => {
      // The page also moves when the reader turns the phone
      if (window.innerWidth !== width) hold();
      else if (Math.abs(window.scrollY - heldAt) > 1) release();
    };
    const listen = () => {
      hold();
      window.addEventListener("scroll", onScroll);
    };
    const size = new ResizeObserver(hold);
    let frame: number;
    const release = () => {
      heldPlace.current = null;
      document.body.style.overflowAnchor = "";
      size.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };

    hold();
    size.observe(document.body);
    if (gov && !fromThisSite) listen();
    // After Back, Chrome scrolls by itself. It does so in the next frame, and that is not the reader
    else frame = requestAnimationFrame(() => (frame = requestAnimationFrame(listen)));
    return release;
  }, [place, gov, fromThisSite]);

  // Until the data is there, a link to a section jumps. A smooth scroll would end too early if the page grew meanwhile.
  // Chrome's own scroll after Back should not glide through the whole page either
  useLayoutEffect(() => {
    const { style } = document.documentElement;
    style.scrollBehavior = "auto";
    let frame: number;
    if (gov) frame = requestAnimationFrame(() => (frame = requestAnimationFrame(() => (style.scrollBehavior = ""))));
    return () => {
      cancelAnimationFrame(frame);
      style.scrollBehavior = "";
    };
  }, [gov]);

  useEffect(() => {
    const store = () => storePlace(heldPlace.current ?? currentPlace());
    // There is no "pagehide" when a phone drops a page in the background, nor on the way to another page of this site
    const events = ["pagehide", "visibilitychange", "click", "scrollend"];
    events.forEach((type) => window.addEventListener(type, store, true));
    return () => events.forEach((type) => window.removeEventListener(type, store, true));
  }, []);
}
