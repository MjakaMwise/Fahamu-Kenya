import { createContext } from "react";
import { anyMatches } from "@/lib/search";

// ─── Types (public/data/kenya_history.json) ──────────────────────────────────

/** Every fact names the pages it was taken from. Their titles are in HistoryData.sources. */
interface Sourced {
  /** Full addresses */
  sources: string[];
}

export interface HistoryEvent extends Sourced {
  /** As exact as the sources: “12 December 1963”, “December 1963” or “1952–1960” */
  date: string;
  title: string;
  text: string;
  /** One of the few turning points that stand out in the timeline */
  landmark?: boolean;
}

export interface Era extends Sourced {
  id: string;
  title: string;
  years: string;
  summary: string;
  /** From independence on */
  independent: boolean;
  events: HistoryEvent[];
}

export interface Act extends Sourced {
  date: string;
  text: string;
}

export interface Holder extends Sourced {
  name: string;
  from: string;
  /** Left out for the present holder */
  to?: string;
  acting?: boolean;
  /** How the term ended */
  end?: string;
  did?: string;
  acts?: Act[];
}

export type OfficeGroup = "Leaders" | "Parliament" | "Courts and law" | "Security" | "Money and oversight" | "Ministers";

export interface Office extends Sourced {
  id: string;
  group: OfficeGroup;
  title: string;
  about: string;
  /** Articles of the Constitution on this office */
  articles?: number[];
  /** What the list of holders does not cover */
  gaps?: string;
  holders: Holder[];
}

export interface County {
  number: number;
  name: string;
  governors: Holder[];
}

export interface Situation extends Sourced {
  text: string;
}

export interface Figure {
  label: string;
  then: string;
  now: string;
}

export interface Asset extends Sourced {
  name: string;
  opened: string;
  what: string;
}

export interface Sector {
  id: string;
  title: string;
  /** The same things counted at independence and now */
  figures?: Figure[];
  then: Situation;
  now: Situation;
  milestones: HistoryEvent[];
  assets: Asset[];
  /** What the dates in the list of assets stand for, when it is not the day something opened */
  assets_note?: string;
}

export interface HistoryData {
  /** The day up to which the data was checked */
  as_of: string;
  /** Title of each source by its address */
  sources: Record<string, string>;
  eras: Era[];
  offices: Office[];
  governors: { about: string; sources: string[]; counties: County[] };
  sectors: Sector[];
}

/** Title of each source by its address, for the source lines under the entries */
export const SourceTitles = createContext<HistoryData["sources"]>({});

// ─── People ──────────────────────────────────────────────────────────────────

export function period({ from, to }: Holder): string {
  if (!to) return `since ${from}`;
  return from === to ? from : `${from} – ${to}`;
}

/** “1967 or later – 1999 or earlier”: the term lies somewhere between these years */
export function isLoose({ from, to = "" }: Pick<Holder, "from" | "to">): boolean {
  return /later|not certain/.test(from) || /earlier|not certain/.test(to);
}

/** The id of someone's entry in the section of an office, for links to it */
export function holderId(section: string, { name, from }: Holder): string {
  return `${section}-${`${name} ${from}`.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
}

export interface Post {
  title: string;
  /** The section and the entry on the page */
  section: string;
  id: string;
  holder: Holder;
}

/** Every post that each person in the data has held, oldest first */
export function postsByPerson({ offices, governors }: HistoryData): Map<string, Post[]> {
  const posts = [
    ...offices.flatMap(({ id, group, title, holders }) =>
      holders.map((holder) => ({
        title: group === "Ministers" ? `Minister for ${title}` : title,
        section: `office-${id}`,
        holder,
      }))
    ),
    ...governors.counties.flatMap(({ name, governors }) =>
      governors.map((holder) => ({ title: `Governor of ${name}`, section: "office-governors", holder }))
    ),
  ].sort((a, b) => decimalYear(a.holder.from) - decimalYear(b.holder.from));

  const byPerson = new Map<string, Post[]>();
  for (const post of posts) {
    const { name } = post.holder;
    byPerson.set(name, [...(byPerson.get(name) ?? []), { ...post, id: holderId(post.section, post.holder) }]);
  }
  return byPerson;
}

export const PostsByPerson = createContext<Map<string, Post[]>>(new Map());

// ─── Search ──────────────────────────────────────────────────────────────────

/**
 * What matches the query. When the title of a section matches, all of the section stays,
 * so that “roads” finds the whole section on roads. When only the text at its top matches,
 * the section stays without entries.
 */
export function searchHistory(data: HistoryData, query: string): HistoryData {
  if (!query) return data;
  const matches = (...texts: (string | undefined)[]) => anyMatches(texts.filter(Boolean), query);
  const holderMatches = (h: Holder) =>
    matches(h.name, h.from, h.to, h.end, h.did, ...(h.acts ?? []).flatMap((a) => [a.date, a.text]));
  const eventMatches = (e: HistoryEvent) => matches(e.date, e.title, e.text);

  const eras = data.eras
    .map((era) => (matches(era.title, era.years) ? era : { ...era, events: era.events.filter(eventMatches) }))
    .filter((era) => era.events.length > 0 || matches(era.summary));

  const offices = data.offices
    .map((office) => (matches(office.title) ? office : { ...office, holders: office.holders.filter(holderMatches) }))
    .filter((office) => office.holders.length > 0 || matches(office.about, office.gaps));

  const counties = matches("County governors")
    ? data.governors.counties
    : data.governors.counties.filter((c) => matches(c.name) || c.governors.some(holderMatches));

  const sectors = data.sectors
    .map((sector) =>
      matches(sector.title)
        ? sector
        : {
            ...sector,
            milestones: sector.milestones.filter(eventMatches),
            assets: sector.assets.filter((a) => matches(a.name, a.opened, a.what)),
          }
    )
    .filter(
      (s) =>
        s.milestones.length + s.assets.length > 0 ||
        matches(s.then.text, s.now.text, ...(s.figures ?? []).flatMap((f) => [f.label, f.then, f.now]))
    );

  return { ...data, eras, offices, governors: { ...data.governors, counties }, sectors };
}

// ─── Dates ───────────────────────────────────────────────────────────────────

const MONTHS = "January February March April May June July August September October November December".split(" ");

/** “22 August 1978” → 1978.64. A year alone stands for its middle. */
export function decimalYear(date: string): number {
  const [, day, month, year] = date.match(/(?:(\d{1,2}) )?(?:([A-Z][a-z]+) )?(\d{4})/);
  const monthIndex = MONTHS.indexOf(month);
  if (monthIndex === -1) return Number(year) + 0.5;
  return Number(year) + (monthIndex + (day ? Number(day) / 31 : 0.5)) / 12;
}
