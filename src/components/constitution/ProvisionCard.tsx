import type { MouseEvent, ReactNode } from "react";
import { ExternalLink } from "lucide-react";
import { Highlight } from "@/components/Highlight";

/** Shows a card's explanation next to the pointer */
export interface TooltipHandlers {
  onShow: (e: MouseEvent, text: string) => void;
  onMove: (e: MouseEvent) => void;
  onHide: () => void;
}

interface ProvisionCardProps {
  id: string;
  /** The short name in the green badge, such as "Art. 12" */
  badge: string;
  /** The full name, such as "Article 12" */
  name: string;
  title: string;
  explanation?: string;
  /** Shows the whole explanation. Otherwise only its start, and the rest in the reader window */
  explainInFull?: boolean;
  query: string;
  onOpen: () => void;
  tooltip: TooltipHandlers;
  children: ReactNode;
}

/** One article or schedule on the page. Its header opens the reader window. */
export function ProvisionCard({
  id,
  badge,
  name,
  title,
  explanation,
  explainInFull = false,
  query,
  onOpen,
  tooltip,
  children,
}: ProvisionCardProps) {
  return (
    <article
      id={id}
      className={`rounded-lg border overflow-hidden transition-all duration-200 scroll-mt-[6px] ${
        query ? "border-border ring-2 ring-kenya-green" : "border-border"
      }`}
    >
      <div
        className="flex max-sm:flex-wrap items-start gap-x-3 gap-y-1.5 px-5 pt-4 pb-3 cursor-pointer group hover:bg-accent active:bg-accent transition-colors"
        onClick={onOpen}
        onMouseEnter={explanation && !explainInFull ? (e) => tooltip.onShow(e, explanation) : undefined}
        onMouseMove={explanation ? tooltip.onMove : undefined}
        onMouseLeave={explanation ? tooltip.onHide : undefined}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpen();
          }
        }}
        aria-label={`Open ${name}: ${title}`}
      >
        <span className="font-mono-custom text-[14px] font-semibold text-kenya-green bg-accent rounded px-1.5 py-0.5 shrink-0 mt-0.5 group-hover:bg-accent transition-colors">
          <Highlight text={badge} query={query} />
        </span>

        {/* On a phone, the badge has a line of its own */}
        <div className="flex-1 min-w-0 max-sm:basis-[calc(100%-2rem)]">
          <h3 className="text-[16px] font-semibold text-foreground group-hover:text-kenya-green leading-snug transition-colors underline decoration-dotted decoration-current underline-offset-2">
            <Highlight text={title} query={query} />
          </h3>
          {explanation && (
            // Cut short, except during a search: a match in the rest would not be seen
            <p className={`text-[15px] text-muted-foreground mt-0.5 leading-snug ${query || explainInFull ? "" : "line-clamp-2"}`}>
              <Highlight text={explanation} query={query} />
            </p>
          )}
        </div>

        <ExternalLink
          size={13}
          className="text-muted-foreground group-hover:text-kenya-green shrink-0 mt-1 transition-colors"
          aria-hidden
        />
      </div>

      <div className="px-5 pb-5 pt-3 space-y-2.5 border-t border-border/40">{children}</div>
    </article>
  );
}
