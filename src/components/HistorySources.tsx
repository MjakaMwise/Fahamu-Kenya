import { useContext } from "react";
import { ExternalLink } from "lucide-react";
import { SourceTitles } from "@/lib/history";

const linkCls = "underline decoration-fk-slate/40 underline-offset-2 hover:text-foreground hover:decoration-foreground transition-colors";

/** The pages that a fact was taken from */
export function Sources({ urls, className = "" }: { urls: string[]; className?: string }) {
  const titles = useContext(SourceTitles);
  return (
    <p className={`text-[11.5px] leading-relaxed text-fk-slate break-words ${className}`}>
      {urls.length > 1 ? "Sources: " : "Source: "}
      {urls.map((url, i) => (
        <span key={url}>
          {i > 0 && "; "}
          <a href={url} target="_blank" rel="noopener noreferrer" className={linkCls}>
            {titles[url]}
          </a>
        </span>
      ))}
    </p>
  );
}

/** For short entries: only an icon behind the text */
export function SourceIcons({ urls }: { urls: string[] }) {
  const titles = useContext(SourceTitles);
  return (
    <span className="whitespace-nowrap">
      {/* This space keeps the icons on the line of the word before them */}
      {"\u00a0"}
      {urls.map((url) => (
        <a
          key={url}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          title={`Source: ${titles[url]}`}
          aria-label={`Source: ${titles[url]}`}
          className="inline-block align-[-1px] pr-1 text-fk-slate hover:text-green-700 transition-colors"
        >
          <ExternalLink size={11} aria-hidden />
        </a>
      ))}
    </span>
  );
}
