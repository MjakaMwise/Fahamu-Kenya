import { useState } from "react";
import { MapPin, User, Users } from "lucide-react";
import CountySelect from "@/components/CountySelect";
import DataStatus from "@/components/DataStatus";
import { useGovernmentData } from "@/hooks/useGovernmentData";
import { useReveal } from "@/hooks/useReveal";
import { asParagraph, formatPay, officePay, type County } from "@/lib/government";

const CountyExplorer = () => {
  const { gov, failed, retry } = useGovernmentData();
  const { ref, visible } = useReveal();
  const [selectedCounty, setSelectedCounty] = useState<County | null>(null);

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
    <section className="py-[100px] px-8 bg-background max-md:py-16 max-md:px-5" id="counties-explorer" ref={ref}>
      <div className={`transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-[30px]"}`}>
        <div className="text-center max-w-[700px] mx-auto mb-16">
          <div className="font-mono text-xs font-medium uppercase tracking-[.12em] text-kenya-green mb-4">
            Devolved Government
          </div>
          <h2 className="font-display leading-[1.1] tracking-tight mb-5" style={{ fontSize: "clamp(32px, 4.5vw, 52px)" }}>
            County Explorer
          </h2>
          <p className="text-[17px] text-fk-slate leading-relaxed">
            Select any of Kenya's 47 counties to see its Governor, Deputy Governor, Senator, and party affiliation.
            {` Checked ${gov.asOf}.`}
          </p>
        </div>

        <div className="max-w-[900px] mx-auto">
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

          {/* County Details */}
          {selectedCounty ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 animate-in fade-in duration-500">
              {/* Governor */}
              <div className="bg-card border border-border rounded-lg-custom p-6 shadow-fk-sm hover:shadow-fk-md transition-all group">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-9 h-9 rounded-full bg-arm-county-bg flex items-center justify-center">
                    <User size={18} className="text-arm-county" />
                  </div>
                  <div className="font-mono text-[10px] uppercase tracking-[.1em] text-arm-county font-medium">Governor</div>
                </div>
                <h3 className="font-display text-[20px] text-foreground leading-tight mb-1 group-hover:text-arm-county transition-colors">
                  {selectedCounty.governor}
                </h3>
                <p className="text-[13px] text-muted-foreground font-body">
                  {selectedCounty.party} · {selectedCounty.county} County
                </p>
                {selectedCounty.notes && (
                  <p className="text-[12px] text-fk-slate font-body mt-1 italic">{asParagraph(selectedCounty.notes)}</p>
                )}
              </div>

              {/* Deputy Governor */}
              <div className="bg-card border border-border rounded-lg-custom p-6 shadow-fk-sm hover:shadow-fk-md transition-all group">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-9 h-9 rounded-full bg-arm-county-bg flex items-center justify-center">
                    <User size={18} className="text-arm-county" />
                  </div>
                  <div className="font-mono text-[10px] uppercase tracking-[.1em] text-arm-county font-medium">Deputy Governor</div>
                </div>
                <h3 className="font-display text-[20px] text-foreground leading-tight mb-1 group-hover:text-arm-county transition-colors">
                  {selectedCounty.deputy_governor}
                </h3>
                <p className="text-[13px] text-muted-foreground font-body">
                  Deputy Governor, {selectedCounty.county} County
                </p>
              </div>

              {/* Senator */}
              <div className="bg-card border border-border rounded-lg-custom p-6 shadow-fk-sm hover:shadow-fk-md transition-all group">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-9 h-9 rounded-full bg-arm-county-bg flex items-center justify-center">
                    <Users size={18} className="text-arm-county" />
                  </div>
                  <div className="font-mono text-[10px] uppercase tracking-[.1em] text-arm-county font-medium">Senator</div>
                </div>
                <h3 className="font-display text-[20px] text-foreground leading-tight mb-1 group-hover:text-arm-county transition-colors">
                  {senator?.senator || "—"}
                </h3>
                <p className="text-[13px] text-muted-foreground font-body">
                  {senator?.party || ""} · {selectedCounty.county} County
                </p>
                {senator?.notes && (
                  <p className="text-[12px] text-fk-slate font-body mt-1 italic">{asParagraph(senator.notes)}</p>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-16 bg-card border border-border rounded-lg-custom shadow-fk-sm">
              <MapPin size={40} className="mx-auto text-muted-foreground/40 mb-4" />
              <p className="text-muted-foreground text-[15px] font-body">Select a county above to explore its leadership</p>
            </div>
          )}

          {/* County quick stats */}
          {selectedCounty && (
            <div className="mt-5 bg-card border border-border rounded-lg-custom p-5 px-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-[13px] shadow-fk-sm animate-in fade-in duration-500">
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
      </div>
    </section>
  );
};

export default CountyExplorer;
