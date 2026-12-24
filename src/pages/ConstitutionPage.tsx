import { Fragment, useState, useEffect, useMemo, useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Menu,
  X,
  ChevronRight,
  ArrowLeft,
  BookOpen,
  ExternalLink,
} from "lucide-react";
import ScheduleSection from "@/components/ConstitutionSchedules";
import { ClauseList, Highlight, PlainLanguage } from "@/components/ConstitutionText";
import {
  Article,
  ConstitutionData,
  Schedule,
  articleMatches,
  buildArticleMap,
  scheduleMatches,
  scheduleName,
} from "@/lib/constitution";

// ─── Types ────────────────────────────────────────────────────────────────────

interface TooltipState {
  x: number;
  y: number;
  text: string;
}

// ─── Article Modal ────────────────────────────────────────────────────────────

interface ModalProps {
  article: Article;
  articleMap: Map<number, Article>;
  onClose: () => void;
  onArticleOpen: (a: Article) => void;
}

function ArticleModal({ article, articleMap, onClose, onArticleOpen }: ModalProps) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  // Prevent body scroll while modal open
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-start justify-center pt-16 pb-10 px-4 bg-fk-black/70 backdrop-blur-sm overflow-y-auto"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-card w-full max-w-[680px] rounded-xl shadow-fk-xl border border-border overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200">

        {/* Header */}
        <div className="flex items-start justify-between px-6 pt-5 pb-4 border-b border-border">
          <div>
            <div className="font-mono-custom text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-1">
              Article {article.number}
            </div>
            <h2 className="font-display text-[22px] text-foreground leading-tight">
              {article.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="ml-4 p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground shrink-0 cursor-pointer"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Plain-language explanation */}
        {article.simple_explanation && (
          <div className="mx-6 mt-5">
            <PlainLanguage text={article.simple_explanation} />
          </div>
        )}

        {/* Clauses */}
        <div className="px-6 py-5 space-y-3">
          <ClauseList
            clauses={article.clauses}
            articleMap={articleMap}
            onArticleOpen={onArticleOpen}
            large
          />
        </div>
      </div>
    </div>
  );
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

// ─── Sidebar ──────────────────────────────────────────────────────────────────

interface SidebarProps {
  data: ConstitutionData;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  expandedChapters: Set<number>;
  onToggleChapter: (n: number) => void;
  matchingArticleNumbers: Set<number> | null;
  onArticleClick: (n: number) => void;
  /** All six, or during a search the ones that match */
  schedules: Schedule[];
  onScheduleClick: (n: number) => void;
}

function ConstitutionSidebar({
  data,
  searchQuery,
  onSearchChange,
  expandedChapters,
  onToggleChapter,
  matchingArticleNumbers,
  onArticleClick,
  schedules,
  onScheduleClick,
}: SidebarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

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
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-fk-white/[0.07] border border-fk-white/[0.12] rounded-lg pl-8 pr-7 py-2 text-[13px] text-fk-white placeholder:text-fk-white/25 focus:outline-none focus:border-green-500/50 transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => { onSearchChange(""); inputRef.current?.focus(); }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-fk-white/35 hover:text-fk-white cursor-pointer transition-colors"
            >
              <X size={12} />
            </button>
          )}
        </div>
        {searchQuery && matchingArticleNumbers && (
          <p className="font-mono-custom text-[10px] text-fk-white/50 mt-1.5 pl-1">
            {matchSummary(matchingArticleNumbers.size, schedules.length)}
          </p>
        )}
      </div>

      {/* Chapter and schedule navigation */}
      <nav className="flex-1 overflow-y-auto py-1" aria-label="Chapters and schedules">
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

// ─── Main Page Component ──────────────────────────────────────────────────────

const ConstitutionPage = () => {
  const [data, setData] = useState<ConstitutionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const query = searchQuery.trim();
  const [expandedChapters, setExpandedChapters] = useState<Set<number>>(
    new Set([1, 2, 3])
  );
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeModal, setActiveModal] = useState<Article | null>(null);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  useEffect(() => {
    fetch("/data/constitution.json")
      .then((r) => r.json())
      .then((json: ConstitutionData) => {
        setData(json);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const articleMap = useMemo(() => {
    if (!data) return new Map<number, Article>();
    return buildArticleMap(data.chapters);
  }, [data]);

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

  const openModal = useCallback((article: Article) => {
    setActiveModal(article);
    setSidebarOpen(false);
  }, []);

  const closeModal = useCallback(() => setActiveModal(null), []);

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

  const HEADER_H = 58; // px — keep in sync with the header below

  return (
    <div className="min-h-screen bg-background" onMouseLeave={hideTooltip}>

      {/* ── Fixed header ── */}
      <header
        style={{ height: HEADER_H }}
        className="fixed top-0 left-0 right-0 z-[1000] flex items-center gap-3 px-5 bg-fk-white/88 backdrop-blur-[20px] backdrop-saturate-[1.4] border-b border-fk-black/[0.07]"
      >
        <Link
          to="/"
          className="flex items-center gap-1.5 text-fk-slate hover:text-fk-charcoal transition-colors text-sm no-underline shrink-0"
        >
          <ArrowLeft size={15} />
          <span className="hidden sm:inline font-medium">Home</span>
        </Link>

        <div className="h-4 w-px bg-fk-black/15 mx-0.5 hidden sm:block" />

        <div className="flex items-center gap-2 shrink-0 min-w-0">
          <svg className="w-6 h-6 shrink-0" viewBox="0 0 36 36" fill="none">
            <path
              d="M18 2L4 8v10c0 9.33 5.97 18.05 14 20 8.03-1.95 14-10.67 14-20V8L18 2z"
              fill="hsl(var(--kenya-green))"
              opacity=".12"
            />
            <path
              d="M18 4L6 9.2v8.8c0 8.2 5.1 15.9 12 17.6 6.9-1.7 12-9.4 12-17.6V9.2L18 4z"
              stroke="hsl(var(--kenya-green))"
              strokeWidth="1.5"
              fill="none"
            />
            <path
              d="M12 18h12M18 12v12"
              stroke="hsl(var(--kenya-green))"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="18" cy="18" r="3" fill="hsl(var(--kenya-red))" />
          </svg>
          <span className="font-display text-[17px] tracking-tight text-fk-charcoal truncate">
            Constitution of Kenya, 2010
          </span>
        </div>

        <div className="flex-1" />

        {/* Search — desktop */}
        <div className="relative hidden lg:block w-60">
          <Search
            size={13}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-fk-slate pointer-events-none"
          />
          <input
            type="text"
            placeholder="Search the Constitution…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-fk-black/[0.05] border border-border rounded-lg pl-8 pr-8 py-1.5 text-[13px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/40 transition"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
            >
              <X size={12} />
            </button>
          )}
        </div>

        {/* Mobile sidebar toggle */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="lg:hidden p-2 rounded-lg hover:bg-fk-black/[0.06] text-fk-charcoal transition-colors cursor-pointer"
          aria-label={sidebarOpen ? "Close navigation" : "Open navigation"}
        >
          {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      {/* ── Page body ── */}
      <div className="flex" style={{ paddingTop: HEADER_H }}>

        {/* ── Desktop sidebar ── */}
        <aside
          className="hidden lg:flex flex-col w-64 xl:w-[272px] shrink-0 bg-fk-charcoal border-r border-fk-white/[0.07] overflow-hidden"
          style={{
            position: "sticky",
            top: HEADER_H,
            height: `calc(100vh - ${HEADER_H}px)`,
          }}
        >
          <ConstitutionSidebar
            data={data}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            expandedChapters={expandedChapters}
            onToggleChapter={toggleChapter}
            matchingArticleNumbers={matchingArticleNumbers}
            onArticleClick={scrollToArticle}
            schedules={schedules}
            onScheduleClick={scrollToSchedule}
          />
        </aside>

        {/* ── Mobile sidebar overlay ── */}
        {sidebarOpen && (
          <>
            <div
              className="fixed inset-0 z-[900] bg-fk-black/50 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <aside
              className="fixed left-0 bottom-0 z-[950] w-[280px] bg-fk-charcoal overflow-hidden lg:hidden flex flex-col border-r border-fk-white/[0.07] shadow-fk-xl"
              style={{ top: HEADER_H }}
            >
              <ConstitutionSidebar
                data={data}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                expandedChapters={expandedChapters}
                onToggleChapter={toggleChapter}
                matchingArticleNumbers={matchingArticleNumbers}
                onArticleClick={scrollToArticle}
                schedules={schedules}
                onScheduleClick={scrollToSchedule}
              />
            </aside>
          </>
        )}

        {/* ── Main content ── */}
        <main className="flex-1 min-w-0 px-5 sm:px-8 lg:px-12 xl:px-16 py-10 max-w-[900px]">

          {/* Page intro */}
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

          {/* Mobile search */}
          <div className="relative lg:hidden mb-6">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
            />
            <input
              type="text"
              placeholder="Search the Constitution…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-fk-black/[0.05] border border-border rounded-lg pl-9 pr-8 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/40 transition"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X size={13} />
              </button>
            )}
          </div>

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
                  {visibleArticles.map((art) => {
                    const isHighlighted =
                      !!searchQuery && !!matchingArticleNumbers?.has(art.number);

                    return (
                      <article
                        key={art.number}
                        id={`article-${art.number}`}
                        className={`rounded-xl border overflow-hidden transition-all duration-200 ${
                          isHighlighted
                            ? "border-green-300 shadow-sm ring-1 ring-green-200"
                            : "border-border"
                        }`}
                      >
                        {/* Article header — clickable → modal */}
                        <div
                          className="flex items-start gap-3 px-5 pt-4 pb-3 cursor-pointer group hover:bg-green-50/60 active:bg-green-50 transition-colors"
                          onClick={() => openModal(art)}
                          onMouseEnter={
                            art.simple_explanation
                              ? (e) => showTooltip(e, art.simple_explanation!)
                              : undefined
                          }
                          onMouseMove={art.simple_explanation ? moveTooltip : undefined}
                          onMouseLeave={art.simple_explanation ? hideTooltip : undefined}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") openModal(art);
                          }}
                          aria-label={`Open Article ${art.number}: ${art.title}`}
                        >
                          <span className="font-mono-custom text-[10px] font-semibold text-green-700 bg-green-100 rounded px-1.5 py-0.5 shrink-0 mt-0.5 group-hover:bg-green-200 transition-colors">
                            Art. {art.number}
                          </span>

                          <div className="flex-1 min-w-0">
                            <h3 className="text-[14.5px] font-semibold text-foreground group-hover:text-green-800 leading-snug transition-colors underline decoration-dotted decoration-green-300/60 underline-offset-2">
                              {searchQuery ? (
                                <Highlight text={art.title} query={searchQuery} />
                              ) : (
                                art.title
                              )}
                            </h3>
                            {art.simple_explanation && (
                              <p className="text-[12px] text-muted-foreground mt-0.5 leading-snug line-clamp-2">
                                {searchQuery ? (
                                  <Highlight
                                    text={art.simple_explanation}
                                    query={searchQuery}
                                  />
                                ) : (
                                  art.simple_explanation
                                )}
                              </p>
                            )}
                          </div>

                          <ExternalLink
                            size={13}
                            className="text-muted-foreground/30 group-hover:text-green-600 shrink-0 mt-1 transition-colors"
                            aria-hidden
                          />
                        </div>

                        {/* Clauses */}
                        <div className="px-5 pb-5 pt-3 space-y-2.5 border-t border-border/40">
                          <ClauseList
                            clauses={art.clauses}
                            articleMap={articleMap}
                            onArticleOpen={openModal}
                          />
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}

          {/* ── Schedules ── */}
          {schedules.map((s) => (
            <ScheduleSection
              key={s.number}
              schedule={s}
              articleMap={articleMap}
              onArticleOpen={openModal}
              query={query}
            />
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
        </main>
      </div>

      {/* ── Article Modal ── */}
      {activeModal && (
        <ArticleModal
          article={activeModal}
          articleMap={articleMap}
          onClose={closeModal}
          onArticleOpen={openModal}
        />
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
    </div>
  );
};

export default ConstitutionPage;
