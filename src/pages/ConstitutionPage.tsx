import { useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, BookOpen, ChevronRight, Menu, Search, X } from "lucide-react";
import { ClauseList } from "@/components/constitution/ClauseList";
import { ConstitutionContent } from "@/components/constitution/ConstitutionContent";
import { ConstitutionSidebar, type SidebarGroup } from "@/components/constitution/ConstitutionSidebar";
import type { TooltipHandlers } from "@/components/constitution/ProvisionCard";
import { ReaderModal } from "@/components/constitution/ReaderModal";
import { ScheduleContent } from "@/components/constitution/ScheduleContent";
import {
  type ConstitutionData,
  type ProvisionRef,
  findMatches,
  matchSummary,
  provisionId,
  provisionName,
} from "@/lib/constitution";

const HEADER_H = 58; // px, the height of the fixed header

function scrollToId(id: string, behavior: ScrollBehavior) {
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - HEADER_H - 14;
  window.scrollTo({ top, behavior });
}

interface TooltipState {
  x: number;
  y: number;
  text: string;
}

const ConstitutionPage = () => {
  const [data, setData] = useState<ConstitutionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [expanded, setExpanded] = useState<Set<SidebarGroup>>(new Set([1, 2, 3]));
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [active, setActive] = useState<ProvisionRef | null>(null);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  // The results may lag behind the typing, so that the search box stays quick
  const query = useDeferredValue(searchQuery.trim());

  useEffect(() => {
    fetch("/data/constitution.json")
      .then((r) => r.json())
      .then((json: ConstitutionData) => {
        setData(json);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Open every group of the sidebar when searching
  useEffect(() => {
    if (query && data) {
      setExpanded(new Set([...data.chapters.map((c) => c.number), "schedules" as const]));
    }
  }, [query, data]);

  const matches = useMemo(() => (data ? findMatches(data, query) : null), [data, query]);

  const tooltipHandlers = useMemo<TooltipHandlers>(
    () => ({
      onShow: (e, text) => setTooltip({ x: e.clientX, y: e.clientY, text }),
      onMove: (e) => {
        const { clientX: x, clientY: y } = e;
        setTooltip((t) => (t ? { ...t, x, y } : null));
      },
      onHide: () => setTooltip(null),
    }),
    []
  );

  const openProvision = useCallback((ref: ProvisionRef) => {
    setActive(ref);
    setSidebarOpen(false);
    setTooltip(null);
  }, []);

  const closeModal = useCallback(() => setActive(null), []);

  const toggleGroup = useCallback((group: SidebarGroup) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(group)) next.delete(group);
      else next.add(group);
      return next;
    });
  }, []);

  const scrollToProvision = useCallback((ref: ProvisionRef) => {
    scrollToId(provisionId(ref), "smooth");
    setSidebarOpen(false);
  }, []);

  // Start at the article or schedule named in the address, such as /constitution#article-43
  useEffect(() => {
    if (data) scrollToId(window.location.hash.slice(1), "instant");
  }, [data]);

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

  const activeArticle =
    active?.kind === "article"
      ? data.chapters.flatMap((c) => c.articles).find((a) => a.number === active.number)
      : undefined;
  const activeSchedule =
    active?.kind === "schedule" ? data.schedules.find((s) => s.number === active.number) : undefined;
  const activeProvision = activeArticle ?? activeSchedule;

  const sidebar = (
    <ConstitutionSidebar
      data={data}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      expanded={expanded}
      onToggle={toggleGroup}
      matches={matches}
      onSelect={scrollToProvision}
    />
  );

  return (
    <div className="min-h-screen bg-background" onMouseLeave={tooltipHandlers.onHide}>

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
            aria-label="Search the Constitution"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-fk-black/[0.05] border border-border rounded-lg pl-8 pr-8 py-1.5 text-[13px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/40 transition"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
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
          {sidebar}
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
              {sidebar}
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
              aria-label="Search the Constitution"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-fk-black/[0.05] border border-border rounded-lg pl-9 pr-8 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/40 transition"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X size={13} />
              </button>
            )}
          </div>

          {/* Search result count */}
          {matches && (
            <p className="font-mono-custom text-xs text-muted-foreground mb-6">
              {matchSummary(matches)} matching &ldquo;{query}&rdquo;
            </p>
          )}

          <ConstitutionContent
            data={data}
            matches={matches}
            query={query}
            onOpen={openProvision}
            tooltip={tooltipHandlers}
          />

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

      {/* ── Reader window ── */}
      {active && activeProvision && (
        <ReaderModal
          name={provisionName(active)}
          title={activeProvision.title}
          explanation={activeProvision.simple_explanation}
          onClose={closeModal}
        >
          {activeArticle && (
            <ClauseList clauses={activeArticle.clauses} query={query} onOpen={openProvision} large />
          )}
          {activeSchedule && (
            <ScheduleContent
              schedule={activeSchedule}
              sourceUrl={data.source_url}
              query={query}
              onOpen={openProvision}
              large
            />
          )}
        </ReaderModal>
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
