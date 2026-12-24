import { memo, useContext } from "react";
import { Link } from "react-router-dom";
import Fold from "@/components/Fold";
import { Highlight, MarkedText } from "@/components/Highlight";
import { SourceIcons, Sources } from "@/components/HistorySources";
import {
  County,
  HistoryData,
  Holder,
  Office,
  OfficeGroup,
  PostsByPerson,
  decimalYear,
  holderId,
  isLoose,
  period,
} from "@/lib/history";
import { findMatches } from "@/lib/search";

/** The colours that the rest of the site uses for each arm of government */
const GROUP_COLOR: Record<OfficeGroup | "Counties", string> = {
  Leaders: "hsl(var(--executive))",
  Parliament: "hsl(var(--legislature))",
  "Courts and law": "hsl(var(--judiciary))",
  Security: "hsl(var(--security))",
  "Money and oversight": "hsl(var(--independent))",
  // Darker than --admin, which is too light behind white text
  Ministers: "hsl(24 100% 30%)",
  Counties: "hsl(var(--county))",
};

const GROUPS: OfficeGroup[] = ["Leaders", "Parliament", "Courts and law", "Security", "Money and oversight", "Ministers"];

/** The present holder, or the last one of an office that no longer exists */
function present(holders: Holder[]): string {
  const { name, acting, from, to } = holders[holders.length - 1];
  const person = acting ? `${name} (acting)` : name;
  return to ? `Last held by ${person}, until ${to}` : `Now ${person}, since ${from}`;
}

// ─── Succession ───────────────────────────────────────────────────────────────

const FIRST_YEAR = 1963.9;
const DECADES = [1970, 1980, 1990, 2000, 2010, 2020];
const ROW_HEIGHT = 36; // px

interface SuccessionProps {
  holders: Holder[];
  color: string;
  /** Today as a year, such as 2026.98 */
  today: number;
}

interface Term {
  start: number;
  end: number;
}

/** Puts each term into the first row that is free, so that two people in office at the same time are both seen */
function inRows(terms: Term[]): (Term & { row: number })[] {
  const endOfRow: number[] = [];
  return terms.map(({ start, end }) => {
    // Many dates are only known to the year, so terms that follow each other can seem to overlap a little
    const free = endOfRow.findIndex((rowEnd) => rowEnd <= start + 0.6);
    const row = free === -1 ? endOfRow.length : free;
    const term = { row, start: Math.max(start, endOfRow[row] ?? start), end };
    endOfRow[row] = Math.max(term.start, end);
    return term;
  });
}

/** Who held the office when, drawn to scale. The list below it says the same in words. */
function Succession({ holders, color, today }: SuccessionProps) {
  const position = (year: number) => ((Math.max(year, FIRST_YEAR) - FIRST_YEAR) / (today - FIRST_YEAR)) * 100;
  const terms = inRows(holders.map((h) => ({ start: decimalYear(h.from), end: h.to ? decimalYear(h.to) : today })));
  return (
    <div aria-hidden className="mt-5">
      <div className="relative bg-fk-charcoal/[0.07]" style={{ height: (Math.max(...terms.map((t) => t.row)) + 1) * ROW_HEIGHT }}>
        {holders.map((h, i) => {
          const left = position(terms[i].start);
          const width = Math.max(position(terms[i].end) - left, 0.4);
          // The name to print where there is room for it: about 6.4px a letter, on a track of 340px or 640px
          const surname = h.name.replace(/ Jr\.$/, "").split(" ").pop();
          const fits = (name: string, track: number) => name.length * 6.4 + 12 <= (width / 100) * track;
          const wide = [h.name, surname].find((name) => fits(name, 640));
          const narrow = [h.name, surname].find((name) => fits(name, 340));
          const loose = isLoose(h);
          // Every second term is lighter, an acting one lighter still, and a loose one only a tint
          const lighter = loose ? 0.9 : h.acting ? 0.45 : i % 2 ? 0.18 : 0;
          return (
            <div
              key={h.name + h.from}
              title={`${h.name}, ${period(h)}`}
              className={`absolute flex flex-wrap text-[11px] font-medium whitespace-nowrap overflow-hidden ${
                loose ? "border border-dashed border-current" : "border-r-2 border-b border-background text-fk-white"
              }`}
              style={{
                left: `${left}%`,
                width: `${width}%`,
                top: terms[i].row * ROW_HEIGHT,
                height: ROW_HEIGHT,
                lineHeight: `${ROW_HEIGHT}px`,
                color: loose ? color : undefined,
                backgroundColor: color,
                backgroundImage: `linear-gradient(hsl(var(--background) / ${lighter}) 0 0)`,
              }}
            >
              {/* A name that does not fit beside this strut moves to a second line, out of sight, and is not cut off */}
              <span className="h-full" />
              {narrow && <span className="h-full px-1.5 sm:hidden">{narrow}</span>}
              {wide && <span className="h-full px-1.5 hidden sm:block">{wide}</span>}
            </div>
          );
        })}
      </div>
      <div className="relative h-5 font-mono-custom text-[10px] text-fk-slate">
        {DECADES.map((year) => (
          <span key={year} className="absolute top-0 border-l border-fk-slate/50 pl-1 leading-[1.6]" style={{ left: `${position(year)}%` }}>
            {year}
          </span>
        ))}
      </div>
      {holders.some(isLoose) && (
        <p className="mt-1.5 text-[12px] leading-relaxed text-fk-slate">
          Dashed: in office at some time between these years. Our sources do not give the exact dates.
        </p>
      )}
    </div>
  );
}

// ─── Offices ──────────────────────────────────────────────────────────────────

const linkCls =
  "text-green-700 font-semibold underline decoration-dotted underline-offset-2 hover:text-green-900 transition-colors";

/** “Also held: Minister for Health, 1988 – 1991; Governor of Kisumu, since 2017” */
function OtherPosts({ name, section, className }: { name: string; section: string; className: string }) {
  const posts = useContext(PostsByPerson).get(name) ?? [];
  const others = posts.filter((post) => post.section !== section);
  if (others.length === 0) return null;
  return (
    <p className={`text-[13px] leading-relaxed text-fk-slate ${className}`}>
      Also held:{" "}
      {others.map(({ title, id, holder }, i) => (
        <span key={id}>
          {i > 0 && "; "}
          <Link to={`/history/offices#${id}`} className={linkCls}>
            {title}
          </Link>
          , {period(holder)}
          {holder.acting && " (acting)"}
        </span>
      ))}
    </p>
  );
}

/** The dates of a term. A line may break between the two dates, but not inside one. */
function Dates({ holder, query }: { holder: Holder; query: string }) {
  const text = period(holder);
  const unbroken = text.replace(/(\d|[A-Z][a-z]+) (?=[A-Z]|\d{4}|–)/g, "$1\u00a0");
  return <MarkedText text={unbroken} matches={findMatches(text, query)} />;
}

interface HolderEntryProps {
  holder: Holder;
  /** The id of the office's section */
  section: string;
  query: string;
}

function HolderEntry({ holder, section, query }: HolderEntryProps) {
  const { name, acting, did, acts = [], end, sources } = holder;
  // One line of sources for the whole entry
  const urls = [...new Set([...sources, ...acts.flatMap((a) => a.sources)])];
  return (
    <li id={holderId(section, holder)} className="py-5 sm:grid sm:grid-cols-[136px_1fr] sm:gap-x-6 scroll-mt-[58px]">
      <div className="font-mono-custom text-[11.5px] leading-[1.55] text-fk-slate sm:pt-[3px] first-letter:uppercase">
        <Dates holder={holder} query={query} />
      </div>
      <div className="min-w-0">
        <h4 className="text-[16px] font-semibold leading-snug text-foreground">
          <Highlight text={name} query={query} />
          {acting && <span className="ml-2 text-[12px] font-normal text-fk-slate">acting</span>}
        </h4>
        {did && (
          <p className="mt-1 text-[14px] leading-relaxed text-foreground/85">
            <Highlight text={did} query={query} />
          </p>
        )}
        {acts.length > 0 && (
          <ul className="mt-2.5 space-y-1.5 border-l-2 border-border pl-3.5">
            {acts.map((act) => (
              <li key={act.date + act.text} className="text-[13.5px] leading-relaxed text-foreground/80">
                <span className="font-mono-custom text-[11px] text-fk-slate mr-2">
                  <Highlight text={act.date} query={query} />
                </span>
                <Highlight text={act.text} query={query} />
              </li>
            ))}
          </ul>
        )}
        {end && (
          <p className="mt-2 text-[13px] leading-relaxed text-fk-slate">
            <Highlight text={end} query={query} />
          </p>
        )}
        {/* A search for a name already shows all of someone's posts, and may hide the entries that these links lead to */}
        {!query && <OtherPosts name={name} section={section} className="mt-2" />}
        <Sources urls={urls} className="mt-1.5" />
      </div>
    </li>
  );
}

interface ArticleLinksProps {
  articles: number[];
  /** The id of the section with these links */
  section: string;
}

function ArticleLinks({ articles, section }: ArticleLinksProps) {
  return (
    <p className="mt-1.5 text-[13px] text-fk-slate">
      In the Constitution:{" "}
      {articles.map((n, i) => (
        <span key={n}>
          {i > 0 && ", "}
          <Link
            to={`/constitution#article-${n}`}
            // The browser's back button then leads to this section, not to the top of the page
            onClick={() => window.history.replaceState(window.history.state, "", `#${section}`)}
            className={linkCls}
          >
            Article {n}
          </Link>
        </span>
      ))}
    </p>
  );
}

interface OfficeSectionProps {
  office: Office;
  /** Today as a year, such as 2026.98 */
  today: number;
  query: string;
}

function OfficeSection({ office, today, query }: OfficeSectionProps) {
  const { id, group, title, about, sources, articles, gaps, holders } = office;
  const missing = gaps && (
    <p className="mt-1 text-[13px] leading-relaxed text-fk-slate italic">
      <Highlight text={gaps} query={query} />
    </p>
  );
  return (
    <section id={`office-${id}`} className="py-8 border-t border-border scroll-mt-[58px]">
      <h3 className="font-display text-foreground leading-tight" style={{ fontSize: "clamp(22px, 2.8vw, 29px)" }}>
        <Highlight text={title} query={query} />
      </h3>
      {/* During a search the holders shown are not all of them, and the last one may not be the present one */}
      {!query && <p className="mt-1 text-[14px] font-medium text-foreground">{present(holders)}</p>}
      <p className="mt-1.5 text-[14px] leading-relaxed text-foreground/85 max-w-[72ch]">
        <Highlight text={about} query={query} />
      </p>
      {articles && <ArticleLinks articles={articles} section={`office-${id}`} />}
      <Sources urls={sources} className="mt-1.5" />
      {!query && <Succession holders={holders} color={GROUP_COLOR[group]} today={today} />}
      {holders.length > 0 ? (
        <Fold
          label={
            query
              ? "Matching holders and what they did"
              : holders.length === 1
                ? "What the holder did"
                : `All ${holders.length} holders and what they did`
          }
          open={query !== ""}
        >
          <ol className="mt-2 divide-y divide-border">
            {holders.map((holder) => (
              <HolderEntry key={holder.name + holder.from} holder={holder} section={`office-${id}`} query={query} />
            ))}
          </ol>
          {missing}
        </Fold>
      ) : (
        missing
      )}
    </section>
  );
}

// ─── Counties ─────────────────────────────────────────────────────────────────

function CountyEntry({ county, query }: { county: County; query: string }) {
  return (
    <li className="py-4 grid grid-cols-[22px_1fr] sm:grid-cols-[22px_132px_1fr] gap-x-3 gap-y-2">
      <span className="font-mono-custom text-[11px] text-fk-slate pt-[4px] text-right">{county.number}</span>
      <h4 className="text-[15.5px] font-semibold leading-snug text-foreground">
        <Highlight text={county.name} query={query} />
      </h4>
      <ul className="col-start-2 sm:col-start-3 space-y-2.5">
        {county.governors.map((g) => (
          <li
            key={g.name + g.from}
            id={holderId("office-governors", g)}
            className="text-[13.5px] leading-relaxed text-foreground/85 scroll-mt-[72px]"
          >
            <span className="font-semibold text-foreground">
              <Highlight text={g.name} query={query} />
            </span>
            {g.acting && <span className="text-fk-slate"> (acting)</span>}
            <span className="font-mono-custom text-[11px] text-fk-slate ml-2">
              <Dates holder={g} query={query} />
            </span>
            <SourceIcons urls={g.sources} />
            {g.did && (
              <span className="block">
                <Highlight text={g.did} query={query} />
              </span>
            )}
            {g.end && (
              <span className="block text-[13px] text-fk-slate">
                <Highlight text={g.end} query={query} />
              </span>
            )}
            {!query && <OtherPosts name={g.name} section="office-governors" className="mt-0.5" />}
          </li>
        ))}
      </ul>
    </li>
  );
}

function Counties({ about, sources, counties, query }: HistoryData["governors"] & { query: string }) {
  return (
    <section id="office-governors" className="py-8 border-t border-border scroll-mt-[58px]">
      <h3 className="font-display text-foreground leading-tight" style={{ fontSize: "clamp(22px, 2.8vw, 29px)" }}>
        <Highlight text="County governors" query={query} />
      </h3>
      <p className="mt-1.5 text-[14px] leading-relaxed text-foreground/85 max-w-[72ch]">
        <Highlight text={about} query={query} />
      </p>
      <ArticleLinks articles={[179, 180, 181, 182]} section="office-governors" />
      <Sources urls={sources} className="mt-1.5" />
      <Fold label={query ? "Matching counties" : `The governors of all ${counties.length} counties`} open={query !== ""}>
        <ol className="mt-2 divide-y divide-border">
          {counties.map((county) => (
            <CountyEntry key={county.number} county={county} query={query} />
          ))}
        </ol>
      </Fold>
    </section>
  );
}

// ─── The whole part ───────────────────────────────────────────────────────────

function GroupHeading({ group }: { group: keyof typeof GROUP_COLOR }) {
  return (
    <h2
      className="font-mono-custom text-[12px] font-semibold uppercase tracking-widest pb-3"
      style={{ color: GROUP_COLOR[group] }}
    >
      {group}
    </h2>
  );
}

interface HistoryOfficesProps {
  offices: Office[];
  governors: HistoryData["governors"];
  asOf: string;
  query: string;
}

function HistoryOffices({ offices, governors, asOf, query }: HistoryOfficesProps) {
  const today = decimalYear(asOf);
  return (
    <>
      {GROUPS.map((group) => {
        const inGroup = offices.filter((office) => office.group === group);
        if (inGroup.length === 0) return null;
        return (
          <div key={group} className="mb-12">
            <GroupHeading group={group} />
            {inGroup.map((office) => (
              <OfficeSection key={office.id} office={office} today={today} query={query} />
            ))}
          </div>
        );
      })}
      {governors.counties.length > 0 && (
        <div className="mb-12">
          <GroupHeading group="Counties" />
          <Counties {...governors} query={query} />
        </div>
      )}
      {!query && (
        <p className="text-[14px] leading-relaxed text-fk-slate max-w-[72ch]">
          Not listed here: the other ministries, Principal Secretaries, judges, ambassadors, heads of state
          corporations, Members of Parliament, deputy governors and members of the county assemblies. For the people
          who hold public posts today, see the{" "}
          <Link to="/#structure" className={linkCls}>
            government structure
          </Link>
          .
        </p>
      )}
    </>
  );
}

// The page renders again on every key press in the search box
export default memo(HistoryOffices);
