import { MouseEvent, memo } from "react";
import { ExternalLink } from "lucide-react";
import { ClauseList } from "@/components/ConstitutionText";
import { Highlight } from "@/components/Highlight";
import { Article, Provision } from "@/lib/constitution";

interface ArticleCardProps {
  article: Article;
  onOpen: (provision: Provision) => void;
  /** Empty when nothing is searched. During a search the page only shows the articles that match. */
  query: string;
  onTooltipShow: (e: MouseEvent, text: string) => void;
  onTooltipMove: (e: MouseEvent) => void;
  onTooltipHide: () => void;
}

function ArticleCard({ article, onOpen, query, onTooltipShow, onTooltipMove, onTooltipHide }: ArticleCardProps) {
  const open = () => onOpen({ kind: "article", number: article.number });
  const explanation = article.simple_explanation;

  return (
    <article
      id={`article-${article.number}`}
      className={`rounded-xl border overflow-hidden transition-all duration-200 scroll-mt-[72px] ${
        query ? "border-green-300 shadow-sm ring-1 ring-green-200" : "border-border"
      }`}
    >
      {/* Article header — clickable → window */}
      <div
        className="flex items-start gap-3 px-5 pt-4 pb-3 cursor-pointer group hover:bg-green-50/60 active:bg-green-50 transition-colors"
        onClick={open}
        onMouseEnter={explanation ? (e) => onTooltipShow(e, explanation) : undefined}
        onMouseMove={explanation ? onTooltipMove : undefined}
        onMouseLeave={explanation ? onTooltipHide : undefined}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            // The space bar would also scroll the page
            e.preventDefault();
            open();
          }
        }}
        aria-label={`Open Article ${article.number}: ${article.title}`}
      >
        <span className="font-mono-custom text-[10px] font-semibold text-green-700 bg-green-100 rounded px-1.5 py-0.5 shrink-0 mt-0.5 group-hover:bg-green-200 transition-colors">
          Art. {article.number}
        </span>

        <div className="flex-1 min-w-0">
          <h3 className="text-[14.5px] font-semibold text-foreground group-hover:text-green-800 leading-snug transition-colors underline decoration-dotted decoration-green-300/60 underline-offset-2">
            <Highlight text={article.title} query={query} />
          </h3>
          {explanation && (
            <p className="text-[12px] text-muted-foreground mt-0.5 leading-snug line-clamp-2">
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

      {/* Clauses */}
      <div className="px-5 pb-5 pt-3 space-y-2.5 border-t border-border/40">
        <ClauseList clauses={article.clauses} onOpen={onOpen} query={query} />
      </div>
    </article>
  );
}

// The page renders again on every mouse move over an article header, for its tooltip
export default memo(ArticleCard);
