import { useState, useRef, useEffect, useMemo } from "react";
import { Search, Users, Building2, ChevronDown, BookOpen, Calendar, UserCheck, FileText, Info } from "lucide-react";
import DataStatus from "@/components/DataStatus";
import { DetailFacts, DetailSection, DetailWindow, PaySection } from "@/components/DetailWindow";
import { useGovernmentData } from "@/hooks/useGovernmentData";
import { useReveal } from "@/hooks/useReveal";
import { asParagraph, matchesSearch, naturalName, officePay, seatTags, type MP, type Office } from "@/lib/government";

// ── helpers ──────────────────────────────────────────────────────────────────

const NOMINATED = "Nominated";

/** The county a member is listed under. Nominated members have none, so they get a list of their own */
const countyOf = (mp: MP) => mp.county ?? NOMINATED;

const listTitle = (county: string) => (county === NOMINATED ? "Nominated members" : `${county} County`);

const payInThousands = (office: Office) => `KSh ${Math.round(officePay(office).min / 1000)}K`;

/** What to call a member and what they do, by the way they got their seat (Art. 97) */
function describeSeat({ constituency, county }: MP): { type: string; title: string; role: string } {
  if (county === null)
    return {
      type: "Nominated",
      title: "Nominated Member of Parliament",
      role: "Nominated by political parties in proportion to their seats in the National Assembly, to represent special interests including the youth, persons with disabilities and workers, per Article 97(1)(c) of the Constitution.",
    };
  if (constituency.includes("(CWR)"))
    return {
      type: "Women Rep",
      title: "County Women Representative",
      role: "Elected by the registered voters of the whole county to one of the 47 National Assembly seats reserved for women, per Article 97(1)(b) of the Constitution.",
    };
  return {
    type: "Elected",
    title: "Member of Parliament",
    role: "Elected by registered voters in a constituency to represent the people and their interests in the National Assembly, debate legislation, approve the budget, and provide oversight of the Executive.",
  };
}

// ── MP details ────────────────────────────────────────────────────────────────

/** `seats` is the office all members share: it holds their pay, their term and the law */
const MPWindow = ({ mp, seats, onClose }: { mp: MP; seats: Office; onClose: () => void }) => {
  const { type, title, role } = describeSeat(mp);
  const name = naturalName(mp.name);

  return (
    <DetailWindow
      title={name}
      subtitle={title}
      tags={seatTags(mp)}
      badge={name.split(" ").slice(0, 2).map((word) => word[0]).join("").toUpperCase()}
      background="hsl(var(--kenya-green))"
      onClose={onClose}
    >
      {mp.notes && (
        <DetailSection icon={Info} title="About this seat">
          <p>{asParagraph(mp.notes)}</p>
        </DetailSection>
      )}

      <DetailSection icon={BookOpen} title="Role & Responsibilities">
        <p>{role}</p>
      </DetailSection>

      <PaySection office={seats} />

      <DetailFacts
        facts={[
          { icon: Calendar, title: "Term", text: seats.term },
          { icon: UserCheck, title: "Seat Type", text: type },
        ]}
      />

      <DetailSection icon={UserCheck} title="How the seats are filled">
        <p>{asParagraph(seats.appointment_method)}</p>
      </DetailSection>

      <DetailSection icon={FileText} title="Legal basis">
        <p>{asParagraph(seats.constitutional_basis)}</p>
      </DetailSection>

      <p className="text-[11.5px] text-fk-slate border-t border-border pt-4">{asParagraph(seats.notes)}</p>
    </DetailWindow>
  );
};

// ── MCA Explorer ──────────────────────────────────────────────────────────────

const MCAExplorer = () => {
  const { gov, failed, retry } = useGovernmentData();
  const { ref, visible } = useReveal();
  const [selectedCountyName, setSelectedCountyName] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mpSearch, setMpSearch] = useState("");
  const [selectedMP, setSelectedMP] = useState<MP | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close county dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const mps = useMemo(() => gov?.mps ?? [], [gov]);
  const countyNames = useMemo(() => [...new Set(mps.map(countyOf))].sort(), [mps]);

  const filteredCounties = countyNames.filter((name) => matchesSearch(searchQuery, name));

  const countyMPs = useMemo(() => {
    if (!selectedCountyName) return [];
    return mps
      .filter((mp) => countyOf(mp) === selectedCountyName)
      .filter((mp) => matchesSearch(mpSearch, mp.name, mp.constituency, mp.party));
  }, [mps, selectedCountyName, mpSearch]);

  const partyBreakdown = useMemo(() => {
    if (!selectedCountyName) return [];
    const allMPs = mps.filter((mp) => countyOf(mp) === selectedCountyName);
    const counts: Record<string, number> = {};
    allMPs.forEach((mp) => { counts[mp.party] = (counts[mp.party] || 0) + 1; });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([party, count]) => ({ party, count }));
  }, [mps, selectedCountyName]);

  const totalMPs = mps.filter((mp) => countyOf(mp) === selectedCountyName).length;

  return (
    <section
      className="py-[100px] px-8 bg-muted/30 max-md:py-16 max-md:px-5"
      id="mca-explorer"
      ref={ref}
    >
      {!gov ? (
        <DataStatus failed={failed} onRetry={retry} />
      ) : (
        <div className={`transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-[30px]"}`}>

          {/* Heading */}
          <div className="text-center max-w-[700px] mx-auto mb-16">
            <div className="font-mono text-xs font-medium uppercase tracking-[.12em] text-kenya-green mb-4">
              Legislative Representation
            </div>
            <h2 className="font-display leading-[1.1] tracking-tight mb-5" style={{ fontSize: "clamp(32px, 4.5vw, 52px)" }}>
              MP &amp; MCA Explorer
            </h2>
            <p className="text-[17px] text-fk-slate leading-relaxed">
              Browse all {mps.length} National Assembly seats by county. Click any MP to see full details, salary breakdown, and role.
              {` Checked ${gov.asOf}.`}
            </p>
          </div>

          <div className="max-w-[1000px] mx-auto">

            {/* County Selector */}
            <div className="relative mb-8" ref={dropdownRef}>
              <button
                type="button"
                aria-expanded={dropdownOpen}
                className="flex w-full items-center gap-3 text-left bg-card border border-border rounded-lg-custom px-5 py-4 cursor-pointer shadow-fk-sm hover:shadow-fk-md transition-all"
                onClick={() => setDropdownOpen(!dropdownOpen)}
              >
                <Building2 size={20} className="text-kenya-green shrink-0" />
                <span className={`flex-1 text-[15px] font-body ${selectedCountyName ? "text-foreground font-semibold" : "text-muted-foreground"}`}>
                  {selectedCountyName ? listTitle(selectedCountyName) : "Choose a county to see its MPs…"}
                </span>
                <ChevronDown size={18} className={`text-muted-foreground transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`} />
              </button>

              {dropdownOpen && (
                <div className="absolute z-50 top-full mt-2 w-full bg-card border border-border rounded-lg-custom shadow-fk-xl overflow-hidden">
                  <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
                    <Search size={16} className="text-muted-foreground" />
                    <input
                      type="text"
                      placeholder="Search counties…"
                      className="border-none bg-transparent font-body text-sm outline-none w-full text-foreground placeholder:text-muted-foreground"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      autoFocus
                    />
                  </div>
                  <div className="max-h-[280px] overflow-y-auto">
                    {filteredCounties.length === 0 ? (
                      <div className="px-4 py-6 text-center text-sm text-muted-foreground">No counties found</div>
                    ) : (
                      filteredCounties.map((name) => (
                        <button
                          key={name}
                          onClick={() => {
                            setSelectedCountyName(name);
                            setDropdownOpen(false);
                            setSearchQuery("");
                            setMpSearch("");
                          }}
                          className={`w-full text-left px-5 py-3 flex items-center justify-between text-sm font-body transition-colors hover:bg-accent/50 ${selectedCountyName === name ? "bg-accent font-semibold" : ""}`}
                        >
                          <span className="text-foreground">{name}</span>
                          <span className="text-[11px] text-muted-foreground font-mono">
                            {mps.filter((mp) => countyOf(mp) === name).length} MPs
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {selectedCountyName ? (
              <>
                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 animate-in fade-in duration-500">
                  <div className="bg-card border border-border rounded-lg-custom p-4 shadow-fk-sm text-center">
                    <div className="font-mono text-[10px] uppercase tracking-[.1em] text-muted-foreground mb-1">Total MPs</div>
                    <div className="font-display text-[28px] text-foreground">{totalMPs}</div>
                  </div>
                  <div className="bg-card border border-border rounded-lg-custom p-4 shadow-fk-sm text-center">
                    <div className="font-mono text-[10px] uppercase tracking-[.1em] text-muted-foreground mb-1">Parties</div>
                    <div className="font-display text-[28px] text-foreground">{partyBreakdown.length}</div>
                  </div>
                  <div className="bg-card border border-border rounded-lg-custom p-4 shadow-fk-sm text-center">
                    <div className="font-mono text-[10px] uppercase tracking-[.1em] text-muted-foreground mb-1">MP Salary</div>
                    <div className="font-mono text-[15px] text-foreground font-medium">{payInThousands(gov.office("mps"))}</div>
                    <div className="text-[10px] text-muted-foreground">/month gross</div>
                  </div>
                  <div className="bg-card border border-border rounded-lg-custom p-4 shadow-fk-sm text-center">
                    <div className="font-mono text-[10px] uppercase tracking-[.1em] text-muted-foreground mb-1">MCA Salary</div>
                    <div className="font-mono text-[15px] text-foreground font-medium">{payInThousands(gov.office("mcas"))}</div>
                    <div className="text-[10px] text-muted-foreground">/month gross</div>
                  </div>
                </div>

                {/* Party Breakdown */}
                <div className="bg-card border border-border rounded-lg-custom p-5 mb-6 shadow-fk-sm animate-in fade-in duration-500">
                  <div className="font-mono text-[10px] uppercase tracking-[.1em] text-muted-foreground mb-3">Party Representation</div>
                  <div className="flex flex-wrap gap-2">
                    {partyBreakdown.map(({ party, count }) => (
                      <div key={party} className="flex items-center gap-2 bg-accent/40 rounded-full px-3 py-1.5 text-[12px]">
                        <span className="font-semibold text-foreground">{party}</span>
                        <span className="text-muted-foreground">{count} seat{count > 1 ? "s" : ""}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* MP Search */}
                <div className="flex items-center gap-2 bg-card border border-border rounded-lg-custom px-4 py-3 mb-4 shadow-fk-sm">
                  <Search size={16} className="text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Search MPs by name, constituency, or party…"
                    className="border-none bg-transparent font-body text-sm outline-none w-full text-foreground placeholder:text-muted-foreground"
                    value={mpSearch}
                    onChange={(e) => setMpSearch(e.target.value)}
                  />
                </div>

                {/* MP List */}
                <div className="bg-card border border-border rounded-lg-custom overflow-hidden shadow-fk-sm animate-in fade-in duration-500">
                  <div className="grid grid-cols-[1fr_1fr_auto] gap-4 px-5 py-3 border-b border-border bg-muted/30 text-[11px] font-mono uppercase tracking-[.1em] text-muted-foreground">
                    <span>Name</span>
                    <span>Constituency</span>
                    <span>Party</span>
                  </div>
                  <div className="max-h-[400px] overflow-y-auto divide-y divide-border">
                    {countyMPs.length === 0 ? (
                      <div className="px-5 py-8 text-center text-sm text-muted-foreground">No MPs found</div>
                    ) : (
                      countyMPs.map((mp, i) => (
                        <button
                          key={`${mp.name}-${i}`}
                          onClick={() => setSelectedMP(mp)}
                          className="w-full grid grid-cols-[1fr_1fr_auto] gap-4 px-5 py-3 text-[13px] font-body hover:bg-kenya-green/5 transition-colors text-left group cursor-pointer"
                        >
                          <span className="text-foreground font-medium group-hover:text-kenya-green transition-colors">{mp.name}</span>
                          <span className="text-muted-foreground">{mp.constituency}</span>
                          <span className="inline-flex items-center justify-center bg-accent/50 rounded-full px-2.5 py-0.5 text-[11px] font-mono font-medium text-foreground min-w-[50px]">
                            {mp.party}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                  <div className="px-5 py-2.5 border-t border-border bg-muted/20 text-[11px] text-muted-foreground font-mono">
                    Click any row to view full details
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-16 bg-card border border-border rounded-lg-custom shadow-fk-sm">
                <Users size={40} className="mx-auto text-muted-foreground/40 mb-4" />
                <p className="text-muted-foreground text-[15px] font-body">Select a county to browse its Members of Parliament</p>
              </div>
            )}

          </div>
        </div>
      )}

      {selectedMP && <MPWindow mp={selectedMP} seats={gov.office("mps")} onClose={() => setSelectedMP(null)} />}
    </section>
  );
};

export default MCAExplorer;
