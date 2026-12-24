import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { ChevronRight, Search } from "lucide-react";
import DataStatus from "@/components/DataStatus";
import OfficeWindow from "@/components/OfficeWindow";
import { useGovernmentData } from "@/hooks/useGovernmentData";
import { useReveal } from "@/hooks/useReveal";
import {
  ARMS,
  findOffices,
  headcountLine,
  holderLine,
  matchingMembers,
  officeLabel,
  payLine,
  type Arm,
  type Government,
  type Office,
} from "@/lib/government";
import { isSearch } from "@/lib/search";

const OPEN_AT_START = [
  "president", "cabinet", "national_security_council", "parliament", "judiciary", "county_governments", "independent_offices",
];

const LEGEND: { arm: Arm | null; label: string; color: string }[] = [
  { arm: null, label: "All", color: "#888" },
  ...(Object.keys(ARMS) as Arm[]).map((arm) => ({ arm, label: ARMS[arm].label, color: ARMS[arm].color })),
];

interface TreeView {
  /** The offices that fit the search and the filter, or null when all are shown */
  results: Set<string> | null;
  query: string;
  isOpen: (id: string) => boolean;
  onToggle: (id: string) => void;
  onDetails: (office: Office) => void;
}

const Branch = ({ office, view }: { office: Office; view: TreeView }) => {
  const { color, background } = ARMS[office.arm];
  const isRoot = office.id === "president";
  const children = office.children.filter(({ id }) => !view.results || view.results.has(id));
  const isOpen = view.isOpen(office.id);
  const facts = [headcountLine(office), payLine(office)].filter(Boolean);
  const people = matchingMembers(office, view.query);

  const title = (
    <span
      className={`border font-semibold text-left rounded-[20px] ${isRoot ? "px-[18px] py-2 text-[15px]" : "px-3 py-1 text-[12.5px]"}`}
      style={{ background, color, borderColor: color }}
    >
      {officeLabel(office)}
    </span>
  );

  return (
    <li className={isRoot ? "" : "relative pl-[22px] max-md:pl-[15px]"}>
      {!isRoot && (
        <>
          <span aria-hidden className="absolute left-[7px] top-0 bottom-0 border-l-[1.5px] border-fk-sand" />
          <span aria-hidden className="absolute left-[7px] top-[18px] w-[15px] max-md:w-2 border-t-[1.5px] border-fk-sand" />
        </>
      )}

      {children.length > 0 ? (
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => view.onToggle(office.id)}
          className="flex items-center gap-2 pt-1 cursor-pointer hover:opacity-85 transition-opacity"
        >
          <span
            aria-hidden
            className="w-5 h-5 rounded-[5px] border-[1.5px] flex items-center justify-center shrink-0"
            style={{ borderColor: color, background: isOpen ? color : "transparent", color: isOpen ? "white" : color }}
          >
            <ChevronRight size={14} strokeWidth={3} className={`transition-transform duration-200 ${isOpen ? "rotate-90" : ""}`} />
          </span>
          {title}
        </button>
      ) : (
        <div className="flex pt-1 pl-7">{title}</div>
      )}

      <div className="pl-7 pt-1 pb-1.5 text-[11.5px] text-fk-slate leading-relaxed">
        {/* Each dot is tied to the words before it, so that none starts a line or stands alone */}
        {holderLine(office)}&nbsp;·{" "}
        {facts.map((fact) => (
          <Fragment key={fact}>
            <span className="inline-block font-mono-custom text-[10.5px]">{fact}&nbsp;·</span>{" "}
          </Fragment>
        ))}
        <button
          type="button"
          aria-label={`Details: ${office.position}`}
          onClick={() => view.onDetails(office)}
          // The padding makes it easier to hit with a finger, and the margins keep the text where it was
          className="-m-1.5 p-1.5 font-semibold text-kenya-green underline underline-offset-2 cursor-pointer"
        >
          Details
        </button>
        {office.open_court_case && (
          <>
            {" "}
            <span className="inline-block rounded-full bg-amber-100 px-2 text-[10.5px] font-semibold text-amber-900">
              Open court case
            </span>
          </>
        )}
        {people.slice(0, 3).map(({ name, role, state_department }) => (
          <span key={name} className="block text-foreground">
            {name}, {state_department ?? role}
          </span>
        ))}
        {people.length > 3 && <span className="block">and {people.length - 3} more in the details</span>}
      </div>

      {children.length > 0 && isOpen && (
        <ul>
          {children.map((child) => <Branch key={child.id} office={child} view={view} />)}
        </ul>
      )}
    </li>
  );
};

/** An arm chosen in another section. It is an object, so that choosing the same arm again counts as new */
export interface ArmPick {
  arm: Arm;
}

/** The search, the filter and the tree */
const OfficeExplorer = ({ gov, pick }: { gov: Government; pick?: ArmPick }) => {
  const [query, setQuery] = useState("");
  const [arm, setArm] = useState<Arm | null>(null);
  const [open, setOpen] = useState(() => new Set(OPEN_AT_START));
  // A search opens every branch that holds a result. The reader can close some of them again
  const [closedInResults, setClosedInResults] = useState(() => new Set<string>());
  const [shown, setShown] = useState<Office | null>(null);
  const body = useRef<HTMLDivElement>(null);

  const results = useMemo(
    () => (isSearch(query) || arm ? findOffices(gov.root, query, arm) : null),
    [gov, query, arm],
  );

  // New results are open and start at the top
  useEffect(() => {
    setClosedInResults(new Set());
    body.current.scrollTo({ top: 0, behavior: "instant" });
  }, [query, arm, pick]);

  useEffect(() => {
    if (!pick) return;
    setQuery("");
    setArm(pick.arm);
  }, [pick]);

  const toggle = (id: string) => {
    const flip = (ids: Set<string>) => {
      const next = new Set(ids);
      if (!next.delete(id)) next.add(id);
      return next;
    };
    if (results) setClosedInResults(flip);
    else setOpen(flip);
  };

  const setAll = (expand: boolean) => {
    const branches: string[] = [];
    const visit = (office: Office) => {
      if (office !== gov.root) branches.push(office.id);
      office.children.forEach(visit);
    };
    visit(gov.root);
    if (results) setClosedInResults(new Set(expand ? [] : branches));
    else setOpen(new Set([gov.root.id, ...(expand ? branches : [])]));
  };

  const view: TreeView = {
    results,
    query,
    isOpen: (id) => (results ? !closedInResults.has(id) : open.has(id)),
    onToggle: toggle,
    onDetails: setShown,
  };

  return (
    <div className="max-w-[1000px] mx-auto bg-card rounded-lg-custom border border-fk-black/[0.06] shadow-fk-lg overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between p-4 px-6 border-b border-fk-black/[0.06] flex-wrap gap-3">
        <div className="flex items-center gap-2 bg-background border border-fk-sand rounded-pill px-4 py-2 flex-1 max-w-[360px] focus-within:border-kenya-green focus-within:ring-[3px] focus-within:ring-kenya-green/[0.08] transition-all max-md:max-w-full">
          <Search size={16} className="text-muted-foreground shrink-0" />
          <input
            type="search"
            aria-label="Search leaders, offices and ministries"
            placeholder="Search leaders, offices, ministries…"
            className="border-none bg-transparent font-body text-sm outline-none w-full text-foreground placeholder:text-muted-foreground"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-1.5 max-[480px]:hidden">
          {[{ label: "Expand All", expand: true }, { label: "Collapse All", expand: false }].map(({ label, expand }) => (
            <button
              key={label}
              type="button"
              onClick={() => setAll(expand)}
              className="px-3.5 py-[7px] rounded-pill border border-fk-sand bg-card text-[12.5px] font-medium text-fk-slate cursor-pointer transition-all hover:bg-fk-charcoal hover:text-fk-white hover:border-fk-charcoal"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 px-6 py-3.5 border-b border-fk-black/[0.04] bg-fk-black/[0.01]">
        {LEGEND.map((item) => (
          <button
            key={item.label}
            type="button"
            aria-pressed={arm === item.arm}
            onClick={() => setArm(item.arm)}
            className={`flex items-center gap-1.5 text-xs text-fk-slate cursor-pointer px-2.5 py-[3px] pl-[3px] rounded-pill transition-all hover:bg-fk-black/[0.04] ${arm === item.arm ? "bg-fk-black/[0.06] font-semibold" : ""}`}
          >
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: item.color }} />
            {item.label}
          </button>
        ))}
      </div>

      {/* Tree body */}
      <div ref={body} tabIndex={-1} className="p-4 px-6 max-h-[70vh] overflow-y-auto tree-scroll max-md:px-4 focus:outline-none">
        {results?.size === 0 ? (
          <p role="status" className="py-6 text-center text-sm text-fk-slate">
            {arm ? (
              <>
                No office under {ARMS[arm].label} matches “{query.trim()}”.{" "}
                <button
                  type="button"
                  onClick={() => {
                    setArm(null);
                    // This button goes away with its message, so the keyboard moves on to the results
                    body.current.focus();
                  }}
                  className="underline cursor-pointer"
                >
                  Search all offices
                </button>
                .
              </>
            ) : (
              <>
                No office here matches “{query.trim()}”. Look for{" "}
                <a href="#counties-explorer" className="underline">governors and senators</a> or{" "}
                <a href="#mca-explorer" className="underline">MPs</a> by county.
              </>
            )}
          </p>
        ) : (
          <ul>
            <Branch office={gov.root} view={view} />
          </ul>
        )}
      </div>

      {shown && <OfficeWindow office={shown} onClose={() => setShown(null)} />}
    </div>
  );
};

const CommandTree = ({ pick }: { pick?: ArmPick }) => {
  const { gov, failed, retry } = useGovernmentData();
  const { ref, visible } = useReveal();
  const section = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!pick) return;
    section.current.scrollIntoView({ behavior: "smooth" });
    // The keyboard follows, so that the next Tab goes to the search box of the tree
    heading.current.focus({ preventScroll: true });
  }, [pick]);

  return (
    <section className="py-[100px] px-8 bg-card max-md:py-16 max-md:px-5" id="structure" ref={section}>
      <div ref={ref} className={`transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-[30px]"}`}>
        <div className="text-center max-w-[700px] mx-auto mb-16">
          <div className="font-mono-custom text-xs font-medium uppercase tracking-[.12em] text-kenya-green mb-4">Interactive Explorer</div>
          <h2 ref={heading} tabIndex={-1} className="font-display leading-[1.1] tracking-tight mb-5 focus:outline-none" style={{ fontSize: "clamp(32px, 4.5vw, 52px)" }}>
            The Full<br />Command Tree
          </h2>
          <p className="text-[17px] text-fk-slate leading-relaxed">
            Open a branch to see the offices under it, or search by name, position or ministry. Details show how each office is filled, what it pays and the law behind it.
            {gov && ` Checked ${gov.asOf}.`}
          </p>
        </div>

        {gov ? <OfficeExplorer gov={gov} pick={pick} /> : <DataStatus failed={failed} onRetry={retry} />}
      </div>
    </section>
  );
};

export default CommandTree;
