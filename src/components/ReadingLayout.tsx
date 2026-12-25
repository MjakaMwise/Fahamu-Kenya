import type { MouseEvent, ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Menu, Search, X } from "lucide-react";

const HEADER_H = 58; // px

interface ReadingLayoutProps {
  /** The name of the page in the header */
  title: string;
  searchPlaceholder: string;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  /** What the search found, in a few words */
  searchSummary: string | null;
  navigationLabel: string;
  navigation: ReactNode;
  /** Small print under the navigation */
  navigationNote?: ReactNode;
  /** On small screens the navigation lies over the page */
  navigationOpen: boolean;
  onNavigationOpenChange: (open: boolean) => void;
  onMouseLeave?: () => void;
  /** The start of the page, above the search box of small screens */
  intro: ReactNode;
  /** Windows and tooltips over the page */
  overlay?: ReactNode;
  children: ReactNode;
}

/** A long page to read, with a header, a search and a navigation that stay in view */
export default function ReadingLayout({
  title,
  searchPlaceholder,
  searchQuery,
  onSearchChange,
  searchSummary,
  navigationLabel,
  navigation,
  navigationNote,
  navigationOpen,
  onNavigationOpenChange,
  onMouseLeave,
  intro,
  overlay,
  children,
}: ReadingLayoutProps) {
  /** Empties the search box beside the button and returns to it, so that the reader can type on */
  const clearSearch = (e: MouseEvent) => {
    onSearchChange("");
    e.currentTarget.parentElement.querySelector("input").focus();
  };

  const sidebar = (
    <div className="flex flex-col h-full">
      {/* Search */}
      <div className="px-4 py-3 border-b border-fk-white/[0.08] shrink-0">
        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-fk-white/35 pointer-events-none" />
          <input
            type="text"
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-fk-white/[0.07] border border-fk-white/[0.12] rounded-lg pl-8 pr-7 py-2 text-[13px] text-fk-white placeholder:text-fk-white/60 focus:outline-none focus:border-green-500/50 transition-colors"
          />
          {searchQuery && (
            <button
              onClick={clearSearch}
              aria-label="Clear the search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-fk-white/35 hover:text-fk-white cursor-pointer transition-colors"
            >
              <X size={12} />
            </button>
          )}
        </div>
        {searchSummary && (
          <p className="font-mono-custom text-[10px] text-fk-white/60 mt-1.5 pl-1">{searchSummary}</p>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto py-1" aria-label={navigationLabel}>
        {navigation}
      </nav>

      {navigationNote && (
        <div className="px-4 py-3 border-t border-fk-white/[0.06] shrink-0">
          <p className="font-mono-custom text-[9px] text-fk-white/60 leading-relaxed">{navigationNote}</p>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-background" onMouseLeave={onMouseLeave}>

      {/* ── Fixed header ── */}
      <header
        style={{ height: HEADER_H }}
        className="fixed top-0 left-0 right-0 z-[1000] flex items-center gap-2 sm:gap-3 px-4 sm:px-5 bg-fk-white/88 backdrop-blur-[20px] backdrop-saturate-[1.4] border-b border-fk-black/[0.07]"
      >
        <Link
          to="/"
          aria-label="Home"
          onClick={(e) => {
            // The home page would otherwise open as far down as this page is scrolled
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey) window.scrollTo({ top: 0, behavior: "instant" });
          }}
          className="flex items-center gap-1.5 text-fk-slate hover:text-fk-charcoal transition-colors text-sm no-underline shrink-0"
        >
          <ArrowLeft size={15} />
          <span className="hidden sm:inline font-medium">Home</span>
        </Link>

        <div className="h-4 w-px bg-fk-black/15 mx-0.5 hidden sm:block" />

        <div className="flex items-center gap-2 min-w-0">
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
          <span className="font-display text-[15px] sm:text-[17px] tracking-tight text-fk-charcoal truncate">
            {title}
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
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-fk-black/[0.05] border border-border rounded-lg pl-8 pr-8 py-1.5 text-[13px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/40 transition"
          />
          {searchQuery && (
            <button
              onClick={clearSearch}
              aria-label="Clear the search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
            >
              <X size={12} />
            </button>
          )}
        </div>

        {/* Mobile sidebar toggle */}
        <button
          onClick={() => onNavigationOpenChange(!navigationOpen)}
          className="lg:hidden shrink-0 p-2 rounded-lg hover:bg-fk-black/[0.06] text-fk-charcoal transition-colors cursor-pointer"
          aria-label={navigationOpen ? "Close navigation" : "Open navigation"}
        >
          {navigationOpen ? <X size={20} /> : <Menu size={20} />}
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
        {navigationOpen && (
          <>
            <div
              className="fixed inset-0 z-[900] bg-fk-black/50 lg:hidden"
              onClick={() => onNavigationOpenChange(false)}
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

          {intro}

          {/* Mobile search */}
          <div className="relative lg:hidden mb-6">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
            />
            <input
              type="text"
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full bg-fk-black/[0.05] border border-border rounded-lg pl-9 pr-8 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/40 transition"
            />
            {searchQuery && (
              <button
                onClick={clearSearch}
                aria-label="Clear the search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X size={13} />
              </button>
            )}
          </div>

          {children}
        </main>
      </div>

      {overlay}
    </div>
  );
}
