import { Fragment, useState, useEffect, useMemo, useCallback, useDeferredValue } from "react";
import { BookOpen, ChevronRight } from "lucide-react";
import ArticleCard from "@/components/ConstitutionArticle";
import ScheduleSection, { ScheduleBody } from "@/components/ConstitutionSchedules";
import { ClauseList, PlainLanguage } from "@/components/ConstitutionText";
import ReadingWindow from "@/components/ConstitutionWindow";
import { Highlight } from "@/components/Highlight";
import ReadingLayout from "@/components/ReadingLayout";
import { useScrollToHash } from "@/hooks/useScrollToHash";
import {
  ConstitutionData,
  Provision,
  Schedule,
  articleMatches,
  provisionName,
  scheduleMatches,
  scheduleName,
} from "@/lib/constitution";
import { loadData } from "@/lib/loadData";

// ─── Types ────────────────────────────────────────────────────────────────────

interface TooltipState {
  x: number;
  y: number;
  text: string;
}

// ─── Search results ───────────────────────────────────────────────────────────

function count(n: number, noun: string): string {
  return `${n} ${noun}${n === 1 ? "" : "s"}`;
}

/** The short form, for the sidebar */
function matchSummary(articleCount: number, scheduleCount: number): string {
  if (articleCount + scheduleCount === 0) return "Nothing matched";
  if (scheduleCount === 0) return `${count(articleCount, "article")} matched`;
  if (articleCount === 0) return `Only ${count(scheduleCount, "schedule")} matched`;
  return `${count(articleCount, "article")}, ${count(scheduleCount, "schedule")} matched`;
}

interface SearchResultLineProps {
  query: string;
  articleCount: number;
  schedules: Schedule[];
  onScheduleClick: (n: number) => void;
}

/** Names the schedules that match, because they come after all the matching articles */
function SearchResultLine({ query, articleCount, schedules, onScheduleClick }: SearchResultLineProps) {
  const quoted = `“${query}”`;
  let summary: string;
  if (schedules.length === 0) {
    summary = articleCount === 0 ? `No articles or schedules match ${quoted}` : `${count(articleCount, "article")} matching ${quoted}`;
  } else if (articleCount === 0) {
    summary = `No articles match ${quoted}, but ${count(schedules.length, "schedule")} ${schedules.length === 1 ? "does" : "do"}: `;
  } else {
    summary = `${count(articleCount, "article")} and ${count(schedules.length, "schedule")} matching ${quoted}: `;
  }
  return (
    <p className="font-mono-custom text-xs text-fk-slate mb-6">
      {summary}
      {schedules.map((s, i) => (
        <Fragment key={s.number}>
          {i > 0 && ", "}
          <button
            onClick={() => onScheduleClick(s.number)}
            className="text-green-700 font-semibold underline decoration-dotted underline-offset-2 hover:text-green-900 cursor-pointer transition-colors"
          >
            {scheduleName(s.number)}
          </button>
        </Fragment>
      ))}
    </p>
  );
}

// ─── Navigation ──────────────────────────────────────────────────────────────────

interface NavigationProps {
  data: ConstitutionData;
  searchQuery: string;
  expandedChapters: Set<number>;
  onToggleChapter: (n: number) => void;
  matchingArticleNumbers: Set<number> | null;
  onArticleClick: (n: number) => void;
  /** All six, or during a search the ones that match */
  schedules: Schedule[];
  onScheduleClick: (n: number) => void;
}

function ConstitutionNavigation({
  data,
  searchQuery,
  expandedChapters,
  onToggleChapter,
  matchingArticleNumbers,
  onArticleClick,
  schedules,
  onScheduleClick,
}: NavigationProps) {
  return (
    <>
      {data.chapters.map((ch) => {
        const visible = ch.articles.filter(
          (a) => !matchingArticleNumbers || matchingArticleNumbers.has(a.number)
        );
        if (searchQuery && visible.length === 0) return null;
        const isExpanded = expandedChapters.has(ch.number);

        return (
          <div key={ch.number} className="border-b border-fk-white/[0.05] last:border-0">
            {/* Chapter header */}
            <button
              onClick={() => onToggleChapter(ch.number)}
              className="w-full flex items-center gap-2 px-4 py-2.5 text-left hover:bg-fk-white/[0.04] transition-colors group cursor-pointer"
            >
              <ChevronRight
                size={12}
                className="text-fk-white/25 shrink-0 transition-transform duration-150"
                style={{ transform: isExpanded ? "rotate(90deg)" : "rotate(0deg)" }}
              />
              <span className="font-mono-custom text-[9px] text-green-400/60 shrink-0 uppercase tracking-wider">
                {ch.number}
              </span>
              <span className="text-[11.5px] font-medium text-fk-white/65 group-hover:text-fk-white/90 leading-snug flex-1 min-w-0 truncate transition-colors">
                {ch.title}
              </span>
            </button>

            {/* Articles (expanded) */}
            {isExpanded && (
              <div className="pb-1">
                {ch.parts && ch.parts.length > 0 ? (
                  ch.parts.map((pt) => {
                    const partArts = ch.articles.filter(
                      (a) =>
                        a.part === pt.number &&
                        (!matchingArticleNumbers || matchingArticleNumbers.has(a.number))
                    );
                    if (searchQuery && partArts.length === 0) return null;
                    return (
                      <div key={pt.number}>
                        <div className="px-9 pt-2 pb-0.5">
                          <span className="font-mono-custom text-[9px] uppercase tracking-wider text-fk-white/20">
                            Part {pt.number} — {pt.title}
                          </span>
                        </div>
                        {partArts.map((art) => (
                          <button
                            key={art.number}
                            onClick={() => onArticleClick(art.number)}
                            className="w-full flex items-baseline gap-2 px-4 pl-9 py-1.5 text-left hover:bg-green-900/20 group transition-colors cursor-pointer"
                          >
                            <span className="font-mono-custom text-[9.5px] text-green-400/50 shrink-0 group-hover:text-green-400 transition-colors">
                              {art.number}
                            </span>
                            <span className="text-[11.5px] text-fk-white/50 group-hover:text-fk-white/85 leading-snug transition-colors">
                              {searchQuery ? (
                                <Highlight text={art.title} query={searchQuery} />
                              ) : (
                                art.title
                              )}
                            </span>
                          </button>
                        ))}
                      </div>
                    );
                  })
                ) : (
                  visible.map((art) => (
                    <button
                      key={art.number}
                      onClick={() => onArticleClick(art.number)}
                      className="w-full flex items-baseline gap-2 px-4 pl-9 py-1.5 text-left hover:bg-green-900/20 group transition-colors cursor-pointer"
                    >
                      <span className="font-mono-custom text-[9.5px] text-green-400/50 shrink-0 group-hover:text-green-400 transition-colors">
                        {art.number}
                      </span>
                      <span className="text-[11.5px] text-fk-white/50 group-hover:text-fk-white/85 leading-snug transition-colors">
                        {searchQuery ? (
                          <Highlight text={art.title} query={searchQuery} />
                        ) : (
                          art.title
                        )}
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        );
      })}

      {schedules.length > 0 && (
        <div className="pb-1">
          <div className="px-4 pt-3 pb-1 text-[11.5px] font-medium text-fk-white/65">SCHEDULES</div>
          {schedules.map((s) => (
            <button
              key={s.number}
              onClick={() => onScheduleClick(s.number)}
              className="w-full flex items-baseline gap-2 px-4 pl-9 py-1.5 text-left hover:bg-green-900/20 group transition-colors cursor-pointer"
            >
              <span className="font-mono-custom text-[9.5px] text-green-400/50 shrink-0 group-hover:text-green-400 transition-colors">
                {s.number}
              </span>
              <span className="text-[11.5px] text-fk-white/50 group-hover:text-fk-white/85 leading-snug transition-colors">
                <Highlight text={s.title} query={searchQuery} />
              </span>
            </button>
          ))}
        </div>
      )}
    </>
  );
}

// ─── Main Page Component ──────────────────────────────────────────────────────

const ConstitutionPage = () => {
  const [data, setData] = useState<ConstitutionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  // The results may lag behind the typing, so that the search box stays quick
  const query = useDeferredValue(searchQuery.trim());
  const [expandedChapters, setExpandedChapters] = useState<Set<number>>(
    new Set([1, 2, 3])
  );
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [reading, setReading] = useState<Provision | null>(null);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  useEffect(() => {
    loadData<ConstitutionData>("constitution.json")
      .then((json) => {
        setData(json);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useScrollToHash(data !== null);

  // Auto-expand all chapters when searching
  useEffect(() => {
    if (searchQuery && data) {
      setExpandedChapters(new Set(data.chapters.map((c) => c.number)));
    }
  }, [searchQuery, data]);

  const matchingArticleNumbers = useMemo<Set<number> | null>(() => {
    if (!data || !query) return null;
    const set = new Set<number>();
    data.chapters.forEach((ch) =>
      ch.articles.forEach((a) => {
        if (articleMatches(a, query)) set.add(a.number);
      })
    );
    return set;
  }, [data, query]);

  /** All six, or during a search the ones that match */
  const schedules = useMemo<Schedule[]>(() => {
    if (!data) return [];
    return query ? data.schedules.filter((s) => scheduleMatches(s, query)) : data.schedules;
  }, [data, query]);

  const openWindow = useCallback((provision: Provision) => {
    setReading(provision);
    setSidebarOpen(false);
    setTooltip(null);
  }, []);

  const closeWindow = useCallback(() => setReading(null), []);

  const toggleChapter = useCallback((n: number) => {
    setExpandedChapters((prev) => {
      const next = new Set(prev);
      if (next.has(n)) next.delete(n);
      else next.add(n);
      return next;
    });
  }, []);

  // The default offset clears the fixed header (58px)
  const scrollTo = useCallback((el: Element | null, offset = 72) => {
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: y, behavior: "smooth" });
      setSidebarOpen(false);
    }
  }, []);

  const scrollToArticle = useCallback(
    (n: number) => scrollTo(document.getElementById(`article-${n}`)),
    [scrollTo]
  );

  // During a search, goes to the first match: a schedule can be many screens long
  const scrollToSchedule = useCallback(
    (n: number) => {
      const section = document.getElementById(`schedule-${n}`);
      const match = section?.querySelector("mark");
      if (match) scrollTo(match, window.innerHeight / 3);
      else scrollTo(section);
    },
    [scrollTo]
  );

  const showTooltip = useCallback((e: React.MouseEvent, text: string) => {
    setTooltip({ x: e.clientX, y: e.clientY, text });
  }, []);

  const moveTooltip = useCallback((e: React.MouseEvent) => {
    setTooltip((t) => (t ? { ...t, x: e.clientX, y: e.clientY } : null));
  }, []);

  const hideTooltip = useCallback(() => setTooltip(null), []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background gap-3">
        <BookOpen size={32} className="text-green-700 animate-pulse" />
        <p className="font-mono-custom text-sm text-muted-foreground">
          Loading constitution…
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <p className="text-destructive text-sm">
          Failed to load constitution data. Please refresh.
        </p>
      </div>
    );
  }

  const article =
    reading?.kind === "article"
      ? data.chapters.flatMap((ch) => ch.articles).find((a) => a.number === reading.number)
      : undefined;
  const schedule =
    reading?.kind === "schedule" ? data.schedules.find((s) => s.number === reading.number) : undefined;

  return (
    <ReadingLayout
      title="Constitution of Kenya, 2010"
      searchPlaceholder="Search the Constitution…"
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchSummary={
        searchQuery && matchingArticleNumbers ? matchSummary(matchingArticleNumbers.size, schedules.length) : null
      }
      navigationLabel="Chapters and schedules"
      navigation={
        <ConstitutionNavigation
          data={data}
          searchQuery={searchQuery}
          expandedChapters={expandedChapters}
          onToggleChapter={toggleChapter}
          matchingArticleNumbers={matchingArticleNumbers}
          onArticleClick={scrollToArticle}
          schedules={schedules}
          onScheduleClick={scrollToSchedule}
        />
      }
      navigationNote={
        <>
          264 articles · 18 chapters · 6 schedules
          <br />
          Source: kenyalaw.org · CC BY-NC-SA 4.0
        </>
      }
      navigationOpen={sidebarOpen}
      onNavigationOpenChange={setSidebarOpen}
      onMouseLeave={hideTooltip}
      intro={
        <div className="mb-10">
          <div className="font-mono-custom text-xs font-medium uppercase tracking-[.12em] text-green-700 mb-3">
            {data.gazette ?? "Kenya Gazette"} · Promulgated {data.promulgated ?? "2010-08-27"}
          </div>
          <h1
            className="font-display text-foreground leading-tight mb-4"
            style={{ fontSize: "clamp(26px, 3.5vw, 42px)" }}
          >
            {data.title}, {data.year}
          </h1>

          {data.preamble && (
            <details className="group mt-2">
              <summary className="list-none cursor-pointer text-[13.5px] text-muted-foreground hover:text-foreground flex items-center gap-1.5 select-none transition-colors">
                <ChevronRight
                  size={13}
                  className="transition-transform duration-150 group-open:rotate-90 shrink-0"
                />
                Read Preamble
              </summary>
              <blockquote className="mt-3 pl-4 border-l-2 border-green-300 text-[13.5px] text-fk-slate leading-relaxed italic">
                {data.preamble}
              </blockquote>
            </details>
          )}
        </div>
      }
      overlay={
        <>
          {/* ── Reading window ── */}
          {reading && (
            <ReadingWindow name={provisionName(reading)} title={(article ?? schedule).title} onClose={closeWindow}>
              {article && (
                <>
                  {article.simple_explanation && (
                    <div className="mx-6 mt-5">
                      <PlainLanguage text={article.simple_explanation} query={query} />
                    </div>
                  )}
                  <div className="px-6 py-5 space-y-3">
                    <ClauseList clauses={article.clauses} onOpen={openWindow} query={query} large />
                  </div>
                </>
              )}
              {schedule && (
                <div className="px-6 py-5">
                  <ScheduleBody schedule={schedule} onOpen={openWindow} query={query} />
                </div>
              )}
            </ReadingWindow>
          )}

          {/* ── Floating Tooltip ── */}
          {tooltip && (
            <div
              className="fixed z-[9999] max-w-[340px] bg-fk-charcoal text-fk-white/90 text-[12px] rounded-lg px-3 py-2.5 shadow-fk-lg pointer-events-none leading-relaxed border border-fk-white/[0.1]"
              style={{
                left: Math.max(Math.min(tooltip.x + 14, window.innerWidth - 360), 8),
                // Opens upwards in the lower half of the window, so a long explanation is not cut off
                ...(tooltip.y > window.innerHeight / 2
                  ? { bottom: window.innerHeight - tooltip.y + 14 }
                  : { top: Math.max(tooltip.y - 70, 8) }),
              }}
            >
              {tooltip.text}
            </div>
          )}
        </>
      }
    >
      {/* Search result count */}
      {matchingArticleNumbers && (
        <SearchResultLine
          query={query}
          articleCount={matchingArticleNumbers.size}
          schedules={schedules}
          onScheduleClick={scrollToSchedule}
        />
      )}

      {/* ── Chapters ── */}
      {data.chapters.map((ch) => {
        const visibleArticles = ch.articles.filter(
          (a) => !matchingArticleNumbers || matchingArticleNumbers.has(a.number)
        );
        if (searchQuery && visibleArticles.length === 0) return null;

        return (
          <section key={ch.number} id={`chapter-${ch.number}`} className="mb-14">

            {/* Chapter heading */}
            <div className="flex items-baseline gap-3 mb-6 pb-3 border-b-2 border-green-700/15">
              <span className="font-mono-custom text-[11px] font-semibold text-green-700/70 uppercase tracking-widest shrink-0">
                Chapter {ch.roman}
              </span>
              <h2
                className="font-display text-foreground leading-tight"
                style={{ fontSize: "clamp(17px, 2vw, 24px)" }}
              >
                {ch.title}
              </h2>
            </div>

            {/* Articles */}
            <div className="space-y-5">
              {visibleArticles.map((art) => (
                <ArticleCard
                  key={art.number}
                  article={art}
                  onOpen={openWindow}
                  query={query}
                  onTooltipShow={showTooltip}
                  onTooltipMove={moveTooltip}
                  onTooltipHide={hideTooltip}
                />
              ))}
            </div>
          </section>
        );
      })}

      {/* ── Schedules ── */}
      {schedules.map((s) => (
        <ScheduleSection key={s.number} schedule={s} onOpen={openWindow} query={query} />
      ))}

      {/* Footer */}
      <div className="mt-16 pt-8 border-t border-border text-center">
        <p className="text-[11px] text-muted-foreground leading-relaxed">
          {data.title}, {data.year} ·{" "}
          {data.gazette ?? "Kenya Gazette Vol. CXII—No. 88"} ·{" "}
          Source: Kenya Law (kenyalaw.org) · CC BY-NC-SA 4.0
        </p>
        <p className="text-[11px] text-muted-foreground leading-relaxed mt-1">
          The plain-language explanations are summaries and are not part of the law.
          {data.source_url && (
            <>
              {" "}
              <a
                href={data.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:text-foreground transition-colors"
              >
                Read the official text (PDF)
              </a>
            </>
          )}
        </p>
      </div>
    </ReadingLayout>
  );
};

export default ConstitutionPage;
