import { useState, useRef, useEffect } from "react";
import { Search, MapPin, User, Users, ChevronDown } from "lucide-react";
import { REGIONS } from "@/lib/regions";
import { useGovernmentData, CountyMember } from "@/hooks/useGovernmentData";

const CountyExplorer = () => {
  const { counties, senators, salaries, asOf, loading } = useGovernmentData();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCounty, setSelectedCounty] = useState<CountyMember | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered = counties.filter(c =>
    c.county.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.governor.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectCounty = (county: CountyMember) => {
    setSelectedCounty(county);
    setDropdownOpen(false);
    setSearchQuery("");
  };

  // The plates are below the result, so choosing one leads back up to it
  const openPlate = (county: CountyMember) => {
    selectCounty(county);
    requestAnimationFrame(() => {
      dropdownRef.current?.scrollIntoView({ block: "start" });
      resultRef.current?.focus({ preventScroll: true });
    });
  };

  const senator = selectedCounty
    ? senators.find(s => s.county_code === selectedCounty.county_code)
    : null;

  if (loading) {
    return (
      <section className="py-[100px] px-8 bg-background max-md:py-16 max-md:px-5" id="counties-explorer">
        <div className="text-center text-muted-foreground">Loading county data…</div>
      </section>
    );
  }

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
            {asOf && ` Checked ${asOf}.`}
          </p>
        </div>

        <div className="max-w-[1100px] mx-auto">
          {/* County Selector */}
          <div className="relative mb-8 scroll-mt-24" ref={dropdownRef}>
            <div
              className="flex items-center gap-3 bg-card border border-border rounded-lg-custom px-5 py-4 cursor-pointer transition-all"
              onClick={() => setDropdownOpen(!dropdownOpen)}
            >
              <MapPin size={20} className="text-arm-county shrink-0" />
              <span className={`flex-1 text-[15px] font-body ${selectedCounty ? "text-foreground font-semibold" : "text-muted-foreground"}`}>
                {selectedCounty ? `${selectedCounty.county} County` : "Choose a county…"}
              </span>
              <ChevronDown size={18} className={`text-muted-foreground transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`} />
            </div>

            {dropdownOpen && (
              <div className="absolute z-50 top-full mt-2 w-full bg-card border border-border rounded-lg-custom overflow-hidden">
                <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
                  <Search size={16} className="text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Search counties…"
                    className="border-none bg-transparent font-body text-sm w-full text-foreground placeholder:text-muted-foreground"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    autoFocus
                  />
                </div>
                <div className="max-h-[280px] overflow-y-auto">
                  {filtered.length === 0 ? (
                    <div className="px-4 py-6 text-center text-sm text-muted-foreground">No counties found</div>
                  ) : (
                    filtered.map(county => (
                      <button
                        key={county.county_code}
                        onClick={() => selectCounty(county)}
                        className={`w-full text-left px-5 py-3 flex items-center justify-between text-sm font-body transition-colors hover:bg-accent/50 ${
                          selectedCounty?.county_code === county.county_code ? "bg-accent font-semibold" : ""
                        }`}
                      >
                        <span className="text-foreground">{county.county}</span>
                        <span className="text-[14px] text-muted-foreground font-mono">#{county.county_code.toString().padStart(3, "0")}</span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* County Details */}
          <div ref={resultRef} tabIndex={-1} role="region" aria-label={selectedCounty ? `${selectedCounty.county} County` : "Chosen county"} className="focus-visible:outline-offset-8">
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
                  <p className="text-[14px] text-muted-foreground font-body mt-1 italic">{selectedCounty.notes}</p>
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
                <span className="text-muted-foreground">Party:</span>
                <span className="font-semibold text-foreground">{selectedCounty.party}</span>
              </div>
              <div className="w-px h-4 bg-border max-sm:hidden" />
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">MCA Salary:</span>
                <span className="font-mono font-semibold text-foreground">KSh {salaries.mca.toLocaleString()}/mo</span>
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
                  {counties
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
