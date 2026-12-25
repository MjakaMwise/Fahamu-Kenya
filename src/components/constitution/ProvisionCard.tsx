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
  query,
  onOpen,
  tooltip,
  children,
}: ProvisionCardProps) {
  return (
    <article
      id={id}
      className={`rounded-xl border overflow-hidden transition-all duration-200 scroll-mt-[15px] ${
        query ? "border-green-300 shadow-sm ring-1 ring-green-200" : "border-border"
      }`}
    >
      <div
        className="flex items-start gap-3 px-5 pt-4 pb-3 cursor-pointer group hover:bg-green-50/60 active:bg-green-50 transition-colors"
        onClick={onOpen}
        onMouseEnter={explanation ? (e) => tooltip.onShow(e, explanation) : undefined}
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
        <span className="font-mono-custom text-[10px] font-semibold text-green-700 bg-green-100 rounded px-1.5 py-0.5 shrink-0 mt-0.5 group-hover:bg-green-200 transition-colors">
          <Highlight text={badge} query={query} />
        </span>

        <div className="flex-1 min-w-0">
          <h3 className="text-[14.5px] font-semibold text-foreground group-hover:text-green-800 leading-snug transition-colors underline decoration-dotted decoration-green-300/60 underline-offset-2">
            <Highlight text={title} query={query} />
          </h3>
          {explanation && (
            // Cut short, except during a search: a match in the rest would not be seen
            <p className={`text-[12px] text-muted-foreground mt-0.5 leading-snug ${query ? "" : "line-clamp-2"}`}>
              <Highlight text={explanation} query={query} />
            </p>
          )}
        </div>

        <ExternalLink
          size={13}
          className="text-muted-foreground/30 group-hover:text-green-600 shrink-0 mt-1 transition-colors"
          aria-hidden
        />
      </div>

      <div className="px-5 pb-5 pt-3 space-y-2.5 border-t border-border/40">{children}</div>
    </article>
  );
}
