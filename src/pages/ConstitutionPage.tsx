import { Fragment, useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import { BookOpen, ChevronRight } from "lucide-react";
import ReadingLayout from "@/components/ReadingLayout";
import { ClauseList } from "@/components/constitution/ClauseList";
import { ConstitutionContent } from "@/components/constitution/ConstitutionContent";
import { ConstitutionSidebar, type SidebarGroup } from "@/components/constitution/ConstitutionSidebar";
import type { TooltipHandlers } from "@/components/constitution/ProvisionCard";
import { ReaderModal } from "@/components/constitution/ReaderModal";
import { ScheduleContent } from "@/components/constitution/ScheduleContent";
import { useScrollToHash } from "@/hooks/useScrollToHash";
import {
  type ConstitutionData,
  type ProvisionRef,
  matchSummary,
  provisionId,
  provisionName,
  searchConstitution,
} from "@/lib/constitution";
import { loadData } from "@/lib/loadData";
import { isSearch } from "@/lib/search";

/** Goes to an article or schedule. During a search, goes to its first match if that is many lines further down */
function scrollToProvision(ref: ProvisionRef) {
  const card = document.getElementById(provisionId(ref));
  if (!card) return;
  const top = card.getBoundingClientRect().top;
  const match = card.querySelector("h3 mark") ? null : card.lastElementChild.querySelector("mark");
  if (match && match.getBoundingClientRect().top - top > window.innerHeight / 2) {
    match.scrollIntoView({ behavior: "smooth", block: "center" });
  } else {
    card.scrollIntoView({ behavior: "smooth" });
  }
}

interface TooltipState {
  x: number;
  y: number;
  text: string;
}

const ConstitutionPage = () => {
  const [data, setData] = useState<ConstitutionData | null>(null);
  const [failed, setFailed] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [expanded, setExpanded] = useState<Set<SidebarGroup>>(new Set([1, 2, 3]));
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [active, setActive] = useState<ProvisionRef | null>(null);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  // The results may lag behind the typing, so that the search box stays quick
  const query = useDeferredValue(isSearch(searchQuery) ? searchQuery.trim() : "");

  useEffect(() => {
    loadData<ConstitutionData>("constitution.json").then(setData, () => setFailed(true));
  }, []);

  // A search opens every group of the sidebar. It can also take away the card that the tooltip belongs to
  useEffect(() => {
    setTooltip(null);
    if (query && data) {
      setExpanded(new Set([...data.chapters.map((c) => c.number), "schedules" as const]));
    }
  }, [query, data]);

  const matches = useMemo(() => (data ? searchConstitution(data, query) : null), [data, query]);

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

  const goTo = useCallback((ref: ProvisionRef) => {
    scrollToProvision(ref);
    setSidebarOpen(false);
  }, []);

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

  // A link such as /constitution#article-43 or /constitution#schedule-4 opens the page at that place
  useScrollToHash(data !== null);

  if (failed) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <p className="text-destructive text-sm">
          Failed to load constitution data. Please refresh.
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background gap-3">
        <BookOpen size={32} className="text-kenya-green animate-pulse" />
        <p className="font-mono-custom text-sm text-muted-foreground">
          Loading constitution…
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

  return (
    <ReadingLayout
      title="Constitution of Kenya, 2010"
      searchPlaceholder="Search the Constitution…"
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchSummary={matches && `${matchSummary(matches)} matched`}
      navigationLabel="Chapters and schedules"
      navigation={
        <ConstitutionSidebar
          data={data}
          query={query}
          expanded={expanded}
          onToggle={toggleGroup}
          matches={matches}
          onSelect={goTo}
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
      onMouseLeave={tooltipHandlers.onHide}
      intro={
        <div className="mb-10">
          <div className="font-mono-custom text-[14px] font-medium text-kenya-green mb-3">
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
              <summary className="list-none cursor-pointer text-[14px] text-muted-foreground hover:text-foreground flex items-center gap-1.5 select-none transition-colors">
                <ChevronRight
                  size={13}
                  className="transition-transform duration-150 group-open:rotate-90 shrink-0"
                />
                Read Preamble
              </summary>
              <blockquote className="mt-3 pl-4 border-l-2 border-border text-[14px] text-fk-slate leading-relaxed italic">
                {data.preamble}
              </blockquote>
            </details>
          )}
        </div>
      }
      overlay={
        <>
          {/* ── Reader window ── */}
          {active && activeProvision && (
            <ReaderModal
              name={provisionName(active)}
              title={activeProvision.title}
              explanation={activeProvision.simple_explanation}
              query={query}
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
              className="fixed z-[9999] max-w-[340px] bg-fk-charcoal text-fk-white/80 text-[14px] rounded-lg px-3 py-2.5 pointer-events-none leading-relaxed border border-fk-white/[0.1]"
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
      {/* What the search found. The schedules come after all the matching articles, so they are named here */}
      {matches && (
        <p className="font-mono-custom text-[14px] text-muted-foreground mb-6">
          {matches.articles.size === 0 && matches.schedules.size > 0
            ? `No articles match “${query}”, but ${matchSummary(matches)} ${matches.schedules.size === 1 ? "does" : "do"}`
            : `${matchSummary(matches)} matching “${query}”`}
          {[...matches.schedules].map((number, i) => (
            <Fragment key={number}>
              {i === 0 ? ": " : ", "}
              <button
                onClick={() => goTo({ kind: "schedule", number })}
                className="text-kenya-green font-semibold underline decoration-dotted underline-offset-2 hover:text-kenya-green cursor-pointer transition-colors"
              >
                {provisionName({ kind: "schedule", number })}
              </button>
            </Fragment>
          ))}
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
        <p className="text-[14px] text-muted-foreground leading-relaxed">
          {data.title}, {data.year} ·{" "}
          {data.gazette ?? "Kenya Gazette Vol. CXII—No. 88"} ·{" "}
          Source: Kenya Law (kenyalaw.org) · CC BY-NC-SA 4.0
        </p>
        <p className="text-[14px] text-muted-foreground leading-relaxed mt-1">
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
