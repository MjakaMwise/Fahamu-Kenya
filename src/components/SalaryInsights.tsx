import { useRef, useEffect, useState } from "react";
import DataStatus from "@/components/DataStatus";
import { useGovernmentData, cardName, payRange, GovernmentData } from "@/hooks/useGovernmentData";

/** The cards in order. Each shows the pay and the name of the offices with these ids in the data file, or a head count. */
const cards: { pos: string; ids: string[]; color: string; count?: (data: GovernmentData) => string }[] = [
  { pos: "President", ids: ["president"], color: "#2E7D32" },
  { pos: "Deputy President", ids: ["deputy_president"], color: "#2E7D32" },
  { pos: "Chief Justice", ids: ["chief_justice"], color: "#6A1B9A" },
  { pos: "Speaker (NA/Senate)", ids: ["national_assembly", "senate"], color: "#1565C0" },
  { pos: "County Governor", ids: ["county_governor"], color: "#00695C", count: (d) => `${d.counties.length} Governors` },
  { pos: "Cabinet Secretary", ids: ["cabinet"], color: "#2E7D32", count: (d) => `${d.offices.cabinet.children.length} CSs` },
  { pos: "Attorney General", ids: ["attorney_general"], color: "#2E7D32" },
  { pos: "Member of Parliament", ids: ["mps"], color: "#1565C0", count: (d) => `${d.mps.length} MPs` },
  { pos: "Deputy Governor", ids: ["deputy_governor"], color: "#00695C", count: (d) => `${d.counties.length} Deputy Governors` },
  { pos: "County Assembly Speaker", ids: ["county_assembly_speaker"], color: "#00695C", count: (d) => `${d.counties.length} Speakers` },
  { pos: "CECM", ids: ["cecms"], color: "#00695C" },
  { pos: "MCA", ids: ["mcas"], color: "#00695C" },
];

function readCards(data: GovernmentData) {
  return cards.flatMap(({ pos, ids, color, count }) => {
    const offices = ids.flatMap((id) => data.offices[id] ?? []);
    const pay = payRange(offices[0]);
    if (!pay) return [];
    const name = count ? count(data) : offices.map(cardName).join(" / ");
    return [{ pos, name, amount: pay.low, max: pay.high, color }];
  });
}

const SalaryInsights = () => {
  const data = useGovernmentData();
  const salaryData = readCards(data);
  const maxSalary = Math.max(...salaryData.map((s) => s.max));
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="py-[100px] px-8 bg-fk-black max-md:py-16 max-md:px-5" id="salaries">
      <div ref={ref} className={`transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-[30px]"}`}>
        <div className="text-center max-w-[700px] mx-auto mb-16">
          <div className="font-mono-custom text-xs font-medium uppercase tracking-[.12em] text-green-400 mb-4">Follow The Money</div>
          <h2 className="font-display text-fk-white leading-[1.1] tracking-tight mb-5" style={{ fontSize: "clamp(32px, 4.5vw, 52px)" }}>
            What Your Leaders<br />Earn Monthly
          </h2>
          <p className="text-[17px] text-fk-white/60 leading-relaxed">
            Public salaries, paid by public taxes. These are the Salaries & Remuneration Commission rates in force in December 2026. The rise planned for July 2024 was cancelled.
          </p>
        </div>

        {salaryData.length === 0 && <DataStatus loading={data.loading} className="text-fk-white/60" />}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 max-w-[1100px] mx-auto">
          {salaryData.map((s, i) => (
            <div
              key={s.pos}
              className="bg-fk-white/[0.05] border border-fk-white/[0.08] rounded-lg p-6 transition-all duration-300 hover:bg-fk-white/[0.08] hover:-translate-y-0.5"
              style={{ transitionDelay: visible ? `${i * 50}ms` : "0ms" }}
            >
              <div className="text-[13px] font-semibold text-fk-white mb-1">{s.pos}</div>
              <div className="text-xs text-fk-white/40 mb-4">{s.name}</div>
              <div className="h-1.5 bg-fk-white/[0.08] rounded-full overflow-hidden mb-2.5">
                <div
                  className="h-full rounded-full transition-all duration-[1.2s] ease-out"
                  style={{
                    width: visible ? `${(s.max / maxSalary * 100).toFixed(1)}%` : "0%",
                    background: s.color,
                  }}
                />
              </div>
              <span className="font-mono-custom text-lg font-medium text-green-400">
                KSh {s.amount.toLocaleString()}{s.max > s.amount && `–${s.max.toLocaleString()}`}
              </span>
              <span className="text-[11px] text-fk-white/30"> /month</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SalaryInsights;
