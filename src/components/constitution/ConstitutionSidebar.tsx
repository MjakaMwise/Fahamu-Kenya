import { type ReactNode, useRef } from "react";
import { ChevronRight, Search, X } from "lucide-react";
import {
  type Article,
  type ConstitutionData,
  type ProvisionRef,
  type SearchMatches,
  matchSummary,
} from "@/lib/constitution";
import { Highlight } from "./ProvisionText";

/** A group in the sidebar: a chapter by its number, or the schedules */
export type SidebarGroup = number | "schedules";

interface ConstitutionSidebarProps {
  data: ConstitutionData;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  expanded: Set<SidebarGroup>;
  onToggle: (group: SidebarGroup) => void;
  matches: SearchMatches | null;
  onSelect: (ref: ProvisionRef) => void;
}

interface GroupProps {
  marker?: ReactNode;
  title: string;
  expanded: boolean;
  onToggle: () => void;
  children: ReactNode;
}

function Group({ marker, title, expanded, onToggle, children }: GroupProps) {
  return (
    <div className="border-b border-fk-white/[0.05] last:border-0">
      <button
        onClick={onToggle}
        aria-expanded={expanded}
        className="w-full flex items-center gap-2 px-4 py-2.5 text-left hover:bg-fk-white/[0.04] transition-colors group cursor-pointer"
      >
        <ChevronRight
          size={12}
          className="text-fk-white/25 shrink-0 transition-transform duration-150"
          style={{ transform: expanded ? "rotate(90deg)" : "rotate(0deg)" }}
        />
        {marker !== undefined && (
          <span className="font-mono-custom text-[9px] text-green-400/60 shrink-0 uppercase tracking-wider">
            {marker}
          </span>
        )}
        <span className="text-[11.5px] font-medium text-fk-white/65 group-hover:text-fk-white/90 leading-snug flex-1 min-w-0 truncate transition-colors">
          {title}
        </span>
      </button>
      {expanded && <div className="pb-1">{children}</div>}
    </div>
  );
}

function Item({
  number,
  title,
  query,
  onClick,
}: {
  number: number;
  title: string;
  query: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-baseline gap-2 px-4 pl-9 py-1.5 text-left hover:bg-green-900/20 group transition-colors cursor-pointer"
    >
      <span className="font-mono-custom text-[9.5px] text-green-400/50 shrink-0 group-hover:text-green-400 transition-colors">
        {number}
      </span>
      <span className="text-[11.5px] text-fk-white/50 group-hover:text-fk-white/85 leading-snug transition-colors">
        <Highlight text={title} query={query} />
      </span>
    </button>
  );
}

export function ConstitutionSidebar({
  data,
  searchQuery,
  onSearchChange,
  expanded,
  onToggle,
  matches,
  onSelect,
}: ConstitutionSidebarProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const query = searchQuery.trim();
  const schedules = data.schedules.filter((s) => !matches || matches.schedules.has(s.number));

  const articleItems = (articles: Article[]) =>
    articles.map((art) => (
      <Item
        key={art.number}
        number={art.number}
        title={art.title}
        query={query}
        onClick={() => onSelect({ kind: "article", number: art.number })}
      />
    ));

  return (
    <div className="flex flex-col h-full">
      {/* Search */}
      <div className="px-4 py-3 border-b border-fk-white/[0.08] shrink-0">
        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-fk-white/35 pointer-events-none" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search the Constitution…"
            aria-label="Search the Constitution"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-fk-white/[0.07] border border-fk-white/[0.12] rounded-lg pl-8 pr-7 py-2 text-[13px] text-fk-white placeholder:text-fk-white/25 focus:outline-none focus:border-green-500/50 transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => { onSearchChange(""); inputRef.current?.focus(); }}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-fk-white/35 hover:text-fk-white cursor-pointer transition-colors"
            >
              <X size={12} />
            </button>
          )}
        </div>
        {matches && (
          <p className="font-mono-custom text-[10px] text-fk-white/30 mt-1.5 pl-1">
            {matchSummary(matches)} matched
          </p>
        )}
      </div>

      {/* Chapters and schedules */}
      <nav className="flex-1 overflow-y-auto py-1" aria-label="Chapter navigation">
        {data.chapters.map((ch) => {
          const articles = ch.articles.filter((a) => !matches || matches.articles.has(a.number));
          if (articles.length === 0) return null;
          return (
            <Group
              key={ch.number}
              marker={ch.number}
              title={ch.title}
              expanded={expanded.has(ch.number)}
              onToggle={() => onToggle(ch.number)}
            >
              {ch.parts && ch.parts.length > 0
                ? ch.parts.map((pt) => {
                    const inPart = articles.filter((a) => a.part === pt.number);
                    if (inPart.length === 0) return null;
                    return (
                      <div key={pt.number}>
                        <div className="px-9 pt-2 pb-0.5">
                          <span className="font-mono-custom text-[9px] uppercase tracking-wider text-fk-white/20">
                            Part {pt.number} — {pt.title}
                          </span>
                        </div>
                        {articleItems(inPart)}
                      </div>
                    );
                  })
                : articleItems(articles)}
            </Group>
          );
        })}

        {schedules.length > 0 && (
          <Group title="SCHEDULES" expanded={expanded.has("schedules")} onToggle={() => onToggle("schedules")}>
            {schedules.map((s) => (
              <Item
                key={s.number}
                number={s.number}
                title={s.title}
                query={query}
                onClick={() => onSelect({ kind: "schedule", number: s.number })}
              />
            ))}
          </Group>
        )}
      </nav>

      <div className="px-4 py-3 border-t border-fk-white/[0.06] shrink-0">
        <p className="font-mono-custom text-[9px] text-fk-white/20 leading-relaxed">
          264 articles · 18 chapters · 6 schedules
          <br />
          Source: kenyalaw.org · CC BY-NC-SA 4.0
        </p>
      </div>
    </div>
  );
}
