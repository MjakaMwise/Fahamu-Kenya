import { memo } from "react";
import Fold from "@/components/Fold";
import { Highlight } from "@/components/Highlight";
import { SourceIcons, Sources } from "@/components/HistorySources";
import { Asset, Figure, HistoryEvent, Sector, Situation } from "@/lib/history";

const labelCls = "font-mono-custom text-[11px] font-semibold uppercase tracking-widest";

/** The same things counted at independence and now */
function Figures({ figures, query }: { figures: Figure[]; query: string }) {
  return (
    <table className="mt-5 w-full border-t-2 border-foreground text-left">
      <thead>
        <tr className={`${labelCls} text-fk-slate`}>
          <th scope="col" className="py-2 pl-0 pr-3 font-semibold w-[34%]">
            <span className="sr-only">What is counted</span>
          </th>
          <th scope="col" className="py-2 pr-3 font-semibold w-[33%]">Then</th>
          <th scope="col" className="py-2 font-semibold text-green-700">Now</th>
        </tr>
      </thead>
      <tbody>
        {figures.map((f) => (
          <tr key={f.label} className="border-t border-border align-baseline">
            <th scope="row" className="py-2.5 pl-0 pr-3 text-[13.5px] font-medium leading-snug text-foreground/85">
              <Highlight text={f.label} query={query} />
            </th>
            {[f.then, f.now].map((figure, i) => {
              // “891,553 (1963)”: the number is large, its year small
              const [, number, year] = figure.match(/^(.*?)( \([^()]*\))?$/);
              return (
                <td key={i} className={`py-2.5 ${i === 0 ? "pr-3 text-fk-slate" : "text-green-800"}`}>
                  <span className="font-display leading-none" style={{ fontSize: "clamp(18px, 3vw, 28px)" }}>
                    {number}
                  </span>
                  {year && (
                    <span className="block sm:inline mt-1 font-mono-custom text-[10.5px] text-fk-slate">{year}</span>
                  )}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function SituationText({ title, situation, query }: { title: string; situation: Situation; query: string }) {
  return (
    <div>
      <h3 className={`${labelCls} ${title === "Now" ? "text-green-700" : "text-fk-slate"} mb-1.5`}>{title}</h3>
      <p className="text-[14px] leading-relaxed text-foreground/85">
        <Highlight text={situation.text} query={query} />
      </p>
      <Sources urls={situation.sources} className="mt-1.5" />
    </div>
  );
}

function Milestone({ milestone, query }: { milestone: HistoryEvent; query: string }) {
  return (
    <li className="py-3.5 sm:grid sm:grid-cols-[136px_1fr] sm:gap-x-6">
      <div className="font-mono-custom text-[11.5px] leading-[1.55] text-fk-slate sm:pt-[2px]">
        <Highlight text={milestone.date} query={query} />
      </div>
      <div className="min-w-0">
        <h3 className="text-[15px] font-semibold leading-snug text-foreground">
          <Highlight text={milestone.title} query={query} />
        </h3>
        <p className="mt-0.5 text-[13.5px] leading-relaxed text-foreground/85">
          <Highlight text={milestone.text} query={query} />
        </p>
        <Sources urls={milestone.sources} className="mt-1" />
      </div>
    </li>
  );
}

function AssetEntry({ asset, query }: { asset: Asset; query: string }) {
  return (
    <li className="break-inside-avoid py-2 border-b border-border text-[13.5px] leading-relaxed">
      <span className="font-mono-custom text-[11px] text-green-700 mr-2">
        <Highlight text={asset.opened} query={query} />
      </span>
      <span className="font-semibold text-foreground">
        <Highlight text={asset.name} query={query} />
      </span>
      <SourceIcons urls={asset.sources} />
      <span className="block text-foreground/75">
        <Highlight text={asset.what} query={query} />
      </span>
    </li>
  );
}

function SectorSection({ sector, query }: { sector: Sector; query: string }) {
  const { id, title, figures, then, now, milestones, assets, assets_note } = sector;
  return (
    <section id={`service-${id}`} className="mb-16 scroll-mt-[72px]">
      <h2 className="font-display text-foreground leading-tight" style={{ fontSize: "clamp(26px, 3.6vw, 38px)" }}>
        <Highlight text={title} query={query} />
      </h2>
      {figures && <Figures figures={figures} query={query} />}
      <div className="mt-5 grid sm:grid-cols-2 gap-x-10 gap-y-5">
        <SituationText title="At independence" situation={then} query={query} />
        <SituationText title="Now" situation={now} query={query} />
      </div>
      {milestones.length > 0 && (
        <Fold label={query ? "Matching steps" : `How it changed, in ${milestones.length} steps`} open={query !== ""}>
          <ol className="mt-2 border-t border-border divide-y divide-border">
            {milestones.map((m) => (
              <Milestone key={m.date + m.title} milestone={m} query={query} />
            ))}
          </ol>
        </Fold>
      )}
      {assets.length > 0 && (
        <Fold label={query ? "Matching entries in the list" : `What there is: a list of ${assets.length}`} open={query !== ""}>
          {assets_note && <p className="mt-2 max-w-[70ch] text-[13px] leading-relaxed text-fk-slate">{assets_note}</p>}
          <ul className="mt-2 border-t border-border sm:columns-2 gap-x-10">
            {assets.map((a) => (
              <AssetEntry key={a.name} asset={a} query={query} />
            ))}
          </ul>
        </Fold>
      )}
    </section>
  );
}

function HistoryServices({ sectors, query }: { sectors: Sector[]; query: string }) {
  return (
    <>
      {sectors.map((sector) => (
        <SectorSection key={sector.id} sector={sector} query={query} />
      ))}
      {!query && (
        <p className="text-[14px] leading-relaxed text-fk-slate max-w-[72ch]">
          These lists are not complete. They name the works and public bodies that we found in our sources; many smaller
          roads, schools, health centres and local projects are missing. Where our sources give no opening year, the
          entry says so.
        </p>
      )}
    </>
  );
}

// The page renders again on every key press in the search box
export default memo(HistoryServices);
