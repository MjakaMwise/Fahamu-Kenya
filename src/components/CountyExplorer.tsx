import { useRef, useState } from "react";
import { MapPin, User, Users } from "lucide-react";
import CountySelect from "@/components/CountySelect";
import DataStatus from "@/components/DataStatus";
import { REGIONS } from "@/lib/regions";
import { useGovernmentData } from "@/hooks/useGovernmentData";
import { asParagraph, formatPay, officePay, type County } from "@/lib/government";

const CountyExplorer = () => {
  const { gov, failed, retry } = useGovernmentData();
  const [selectedCounty, setSelectedCounty] = useState<County | null>(null);
  const picker = useRef<HTMLDivElement>(null);
  const result = useRef<HTMLDivElement>(null);

  // The plates are below the result, so choosing one leads back up to it
  const openPlate = (county: County) => {
    setSelectedCounty(county);
    requestAnimationFrame(() => {
      picker.current?.scrollIntoView();
      result.current?.focus({ preventScroll: true });
    });
  };

  if (!gov) {
    return (
      <section className="py-[100px] px-8 bg-background max-md:py-16 max-md:px-5" id="counties-explorer">
        <DataStatus failed={failed} onRetry={retry} />
      </section>
    );
  }

  const senator = selectedCounty
    ? gov.senators.find(s => s.county_code === selectedCounty.county_code)
    : null;

  return (
    <section className="py-[100px] px-8 bg-background max-md:py-16 max-md:px-5" id="counties-explorer">
      <div>
        <div className="max-w-[1100px] mx-auto mb-10 [&>p]:max-w-[700px]">
          <div className="font-mono text-[14px] font-medium text-kenya-green mb-4">
            Devolved Government
          </div>
          <h2 className="font-display leading-[1.1] tracking-tight mb-5" style={{ fontSize: "clamp(26px, 3.4vw, 40px)" }}>
            County Explorer
          </h2>
          <p className="text-[17px] text-fk-slate leading-relaxed">
            Select any of Kenya's 47 counties to see its Governor, Deputy Governor, Senator, and party affiliation.
            {` Checked ${gov.asOf}.`}
          </p>
        </div>

        <div className="max-w-[1100px] mx-auto">
          <div ref={picker} className="scroll-mt-5">
            <CountySelect
              icon={<MapPin size={20} className="text-arm-county shrink-0" />}
              label={selectedCounty ? `${selectedCounty.county} County` : "Choose a county…"}
              chosen={selectedCounty?.county}
              options={gov.counties.map(({ county, county_code, governor }) => ({
                name: county,
                detail: `#${county_code.toString().padStart(3, "0")}`,
                keywords: governor,
              }))}
              onChoose={(name) => setSelectedCounty(gov.counties.find(({ county }) => county === name))}
            />
          </div>

          {/* County Details */}
          <div ref={result} tabIndex={-1} role="region" aria-label={selectedCounty ? `${selectedCounty.county} County` : "Chosen county"} className="focus-visible:outline-offset-8">
          {selectedCounty ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Governor */}
              <div className="bg-card border border-border rounded-lg-custom p-6 transition-all group">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-9 h-9 rounded-full bg-arm-county-bg flex items-center justify-center">
                    <User size={18} className="text-arm-county" />
                  </div>
                  <div className="font-mono text-[14px] text-arm-county font-medium">Governor</div>
                </div>
                <h3 className="font-display text-[20px] text-foreground leading-tight mb-1 group-hover:text-arm-county transition-colors">
                  {selectedCounty.governor}
                </h3>
                <p className="text-[14px] text-muted-foreground font-body">
                  {selectedCounty.party} · {selectedCounty.county} County
                </p>
                {selectedCounty.notes && (
                  <p className="text-[14px] text-fk-slate font-body mt-1 italic">{asParagraph(selectedCounty.notes)}</p>
                )}
              </div>

              {/* Deputy Governor */}
              <div className="bg-card border border-border rounded-lg-custom p-6 transition-all group">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-9 h-9 rounded-full bg-arm-county-bg flex items-center justify-center">
                    <User size={18} className="text-arm-county" />
                  </div>
                  <div className="font-mono text-[14px] text-arm-county font-medium">Deputy Governor</div>
                </div>
                <h3 className="font-display text-[20px] text-foreground leading-tight mb-1 group-hover:text-arm-county transition-colors">
                  {selectedCounty.deputy_governor}
                </h3>
                <p className="text-[14px] text-muted-foreground font-body">
                  Deputy Governor, {selectedCounty.county} County
                </p>
              </div>

              {/* Senator */}
              <div className="bg-card border border-border rounded-lg-custom p-6 transition-all group">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-9 h-9 rounded-full bg-arm-county-bg flex items-center justify-center">
                    <Users size={18} className="text-arm-county" />
                  </div>
                  <div className="font-mono text-[14px] text-arm-county font-medium">Senator</div>
                </div>
                <h3 className="font-display text-[20px] text-foreground leading-tight mb-1 group-hover:text-arm-county transition-colors">
                  {senator?.senator || "—"}
                </h3>
                <p className="text-[14px] text-muted-foreground font-body">
                  {senator?.party || ""} · {selectedCounty.county} County
                </p>
                {senator?.notes && (
                  <p className="text-[14px] text-fk-slate font-body mt-1 italic">{asParagraph(senator.notes)}</p>
                )}
              </div>
            </div>
          ) : null}

          {/* County quick stats */}
          {selectedCounty && (
            <div className="mt-5 bg-card border border-border rounded-lg-custom p-5 px-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-[14px]">
              <div className="flex items-center gap-2">
                <MapPin size={14} className="text-arm-county" />
                <span className="text-muted-foreground">County Code:</span>
                <span className="font-mono font-semibold text-foreground">#{selectedCounty.county_code.toString().padStart(3, "0")}</span>
              </div>
              <div className="w-px h-4 bg-border max-sm:hidden" />
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">MCA Salary:</span>
                <span className="font-mono font-semibold text-foreground">{formatPay(officePay(gov.office("mcas")))}/mo</span>
              </div>
            </div>
          )}
          </div>

          {/* All counties in the order of the First Schedule */}
          <div className="grid gap-7 mt-10">
            {REGIONS.map((region) => (
              <div key={region.id}>
                <h3 className="font-display text-[18px] mb-2.5">{region.name}</h3>
                <ul className="grid grid-cols-[repeat(auto-fill,minmax(155px,1fr))] sm:grid-cols-[repeat(auto-fill,minmax(205px,1fr))] gap-2 list-none">
                  {gov.counties
                    .filter((c) => c.county_code >= region.from && c.county_code <= region.to)
                    .sort((a, b) => a.county_code - b.county_code)
                    .map((c) => (
                      <li key={c.county_code}>
                        <button
                          onClick={() => openPlate(c)}
                          aria-pressed={selectedCounty?.county_code === c.county_code}
                          className="group flex items-stretch w-full h-full min-h-[52px] bg-accent text-left cursor-pointer aria-pressed:bg-fk-black aria-pressed:text-fk-white"
                        >
                          <span
                            className="grid place-items-center shrink-0 w-[52px] sm:w-[68px] font-display tabular-nums text-[16px] sm:text-[20px] text-fk-white"
                            style={{ background: `hsl(var(--region-${region.id}))`}}
                          >
                            {c.county_code.toString().padStart(3, "0")}
                          </span>
                          <span className="self-center px-2.5 py-1 font-semibold text-[15px] leading-tight group-hover:underline underline-offset-2">
                            {c.county}
                          </span>
                        </button>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default CountyExplorer;
