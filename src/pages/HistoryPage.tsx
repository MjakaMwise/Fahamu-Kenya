import { Fragment, useDeferredValue, useEffect, useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { Landmark } from "lucide-react";
import HistoryOffices from "@/components/HistoryOffices";
import HistoryServices from "@/components/HistoryServices";
import HistoryTimeline from "@/components/HistoryTimeline";
import ReadingLayout from "@/components/ReadingLayout";
import { useScrollToHash } from "@/hooks/useScrollToHash";
import { HistoryData, PostsByPerson, SourceTitles, postsByPerson, searchHistory } from "@/lib/history";
import { loadData } from "@/lib/loadData";

// ─── Parts of the page ────────────────────────────────────────────────────────

const PARTS = [
  { path: "/history", title: "What happened" },
  { path: "/history/offices", title: "Who led" },
  { path: "/history/services", title: "What was built" },
];

/** The sections of each part, in the order of PARTS */
function sectionsOf({ eras, offices, governors, sectors }: HistoryData) {
  return [
    eras.map((era) => ({ id: `era-${era.id}`, title: era.title, years: era.years })),
    [
      ...offices.map((office) => ({ id: `office-${office.id}`, title: office.title, years: "" })),
      ...(governors.counties.length > 0 ? [{ id: "office-governors", title: "County governors", years: "" }] : []),
    ],
    sectors.map((sector) => ({ id: `service-${sector.id}`, title: sector.title, years: "" })),
  ];
}

/** Number of entries in each part, in the order of PARTS */
function entriesIn({ eras, offices, governors, sectors }: HistoryData): number[] {
  // A section without entries is there for the text at its top, which matches the search
  const sum = (counts: number[]) => counts.reduce((a, b) => a + Math.max(b, 1), 0);
  return [
    sum(eras.map((era) => era.events.length)),
    sum(offices.map((office) => office.holders.length)) + governors.counties.length,
    sum(sectors.map((sector) => sector.milestones.length + sector.assets.length)),
  ];
}

function matches(n: number): string {
  return `${n} match${n === 1 ? "" : "es"}`;
}

// ─── Navigation ───────────────────────────────────────────────────────────────

interface NavigationProps {
  found: HistoryData;
  current: number;
  onNavigate: () => void;
}

function HistoryNavigation({ found, current, onNavigate }: NavigationProps) {
  return (
    <>
      {sectionsOf(found).map((sections, i) => (
        <div key={PARTS[i].path} className="pb-2 border-b border-fk-white/[0.05] last:border-0">
          <Link
            to={PARTS[i].path}
            onClick={onNavigate}
            className={`block px-4 pt-3.5 pb-1.5 font-display text-[15px] no-underline transition-colors hover:text-fk-white ${
              i === current ? "text-green-400" : "text-fk-white/80"
            }`}
          >
            {PARTS[i].title}
          </Link>
          {sections.map(({ id, title, years }) => (
            <Link
              key={id}
              to={`${PARTS[i].path}#${id}`}
              onClick={onNavigate}
              className="block px-4 py-1.5 no-underline text-[12px] leading-snug text-fk-white/60 hover:bg-green-900/20 hover:text-fk-white/90 transition-colors"
            >
              {title}
              {years && <span className="block font-mono-custom text-[10px] text-fk-white/60">{years}</span>}
            </Link>
          ))}
        </div>
      ))}
    </>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

const HistoryPage = () => {
  const { part } = useParams();
  const current = PARTS.findIndex(({ path }) => path === (part ? `/history/${part}` : "/history"));
  const [data, setData] = useState<HistoryData | null>(null);
  const [failed, setFailed] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  // The results may lag behind the typing, so that the search box stays quick
  const query = useDeferredValue(searchQuery.trim());
  const [navigationOpen, setNavigationOpen] = useState(false);

  useEffect(() => {
    loadData<HistoryData>("kenya_history.json").then(setData, () => setFailed(true));
  }, []);

  useScrollToHash(data !== null);

  const found = useMemo(() => data && searchHistory(data, query), [data, query]);
  const posts = useMemo(() => (data ? postsByPerson(data) : new Map()), [data]);

  if (current === -1) return <Navigate to="/history" replace />;

  if (!found) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background gap-3">
        {failed ? (
          <p className="text-destructive text-sm">Failed to load the history. Please refresh.</p>
        ) : (
          <>
            <Landmark size={32} className="text-green-700 animate-pulse" />
            <p className="font-mono-custom text-sm text-fk-slate">Loading the history…</p>
          </>
        )}
      </div>
    );
  }

  const counts = entriesIn(found);
  const total = counts.reduce((a, b) => a + b, 0);
  const elsewhere = PARTS.map((p, i) => ({ ...p, count: counts[i], index: i })).filter(
    ({ count, index }) => count > 0 && index !== current
  );
  const contents = [
    `${counts[0]} events`,
    `${found.offices.length} offices, ${found.governors.counties.length} counties`,
    `${found.sectors.length} services`,
  ];

  return (
    <SourceTitles.Provider value={found.sources}>
      <ReadingLayout
        title="History of Kenya"
        searchPlaceholder="Search the history…"
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchSummary={query ? (total === 0 ? "Nothing matched" : matches(total)) : null}
        navigationLabel="Parts and sections of the history"
        navigation={
          <HistoryNavigation found={found} current={current} onNavigate={() => setNavigationOpen(false)} />
        }
        navigationOpen={navigationOpen}
        onNavigationOpenChange={setNavigationOpen}
        intro={
          <div className="mb-9">
            <h1
              className="font-display text-foreground leading-[1.08] tracking-tight"
              style={{ fontSize: "clamp(32px, 5vw, 54px)" }}
            >
              The history of Kenya
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-fk-slate max-w-[62ch]">
              What happened, who held public office and what they did, and how roads, schools, hospitals and other
              services have changed since independence. Checked up to {found.as_of}; every entry links to its source.
            </p>
            <nav aria-label="Parts of the history" className="mt-7 grid grid-cols-3 gap-x-3 sm:gap-x-6">
              {PARTS.map(({ path, title }, i) => (
                <Link
                  key={path}
                  to={path}
                  aria-current={i === current ? "page" : undefined}
                  className={`block border-t-[3px] pt-2.5 no-underline transition-colors ${
                    i === current
                      ? "border-green-700 text-foreground"
                      : "border-border text-fk-slate hover:border-green-700/50 hover:text-foreground"
                  }`}
                >
                  <span className="block font-display text-[17px] sm:text-[23px] leading-tight">{title}</span>
                  <span className="block mt-1 font-mono-custom text-[10.5px] sm:text-[11.5px] leading-snug text-fk-slate">
                    {query ? (counts[i] === 0 ? "no match" : matches(counts[i])) : contents[i]}
                  </span>
                </Link>
              ))}
            </nav>
          </div>
        }
      >
        {query && (
          <p className="font-mono-custom text-xs text-fk-slate mb-8" role="status">
            {total === 0 && `Nothing in the history matches “${query}”.`}
            {counts[current] > 0 && `${matches(counts[current])} for “${query}” in this part`}
            {total > 0 && counts[current] === 0 && `No match for “${query}” in this part, but `}
            {counts[current] > 0 && elsewhere.length > 0 && ", and "}
            {elsewhere.map(({ path, title, count }, i) => (
              <Fragment key={path}>
                {i > 0 && " and "}
                {count} in{" "}
                <Link
                  to={path}
                  className="text-green-700 font-semibold underline decoration-dotted underline-offset-2 hover:text-green-900 transition-colors"
                >
                  {title}
                </Link>
              </Fragment>
            ))}
          </p>
        )}

        {current === 0 && <HistoryTimeline eras={found.eras} query={query} />}
        {current === 1 && (
          <PostsByPerson.Provider value={posts}>
            <HistoryOffices offices={found.offices} governors={found.governors} asOf={found.as_of} query={query} />
          </PostsByPerson.Provider>
        )}
        {current === 2 && <HistoryServices sectors={found.sectors} query={query} />}

        <footer className="mt-16 pt-6 border-t border-border">
          <p className="text-[12px] leading-relaxed text-fk-slate max-w-[70ch]">
            The entries are short summaries in our own words. Where sources disagree on something important, such as a
            number of deaths, the text usually says so. Wikipedia’s articles are published under the CC BY-SA 4.0 licence.
          </p>
        </footer>
      </ReadingLayout>
    </SourceTitles.Provider>
  );
};

export default HistoryPage;
