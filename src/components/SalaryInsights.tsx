import DataStatus from "@/components/DataStatus";
import { useGovernmentData } from "@/hooks/useGovernmentData";
import { useReveal } from "@/hooks/useReveal";
import { ARMS, formatPay, headcountLine, officePay, plainName, type Government } from "@/lib/government";

/** The offices on the cards. Two offices share a card when they earn the same */
const CARDS = [
  { title: "President", ids: ["president"] },
  { title: "Deputy President", ids: ["deputy_president"] },
  { title: "Chief Justice", ids: ["chief_justice"] },
  { title: "Speaker of either House", ids: ["national_assembly", "senate"] },
  { title: "County Governor", ids: ["governors"] },
  { title: "Cabinet Secretary", ids: ["cabinet"] },
  { title: "Attorney General", ids: ["attorney_general"] },
  { title: "Member of Parliament", ids: ["mps"] },
  { title: "Deputy Governor", ids: ["deputy_governors"] },
  { title: "County Assembly Speaker", ids: ["county_assembly_speakers"] },
  { title: "County Executive Committee Member", ids: ["cecms"] },
  { title: "Member of County Assembly (MCA)", ids: ["mcas"] },
];

const readCards = ({ office }: Government) =>
  CARDS.map(({ title, ids }) => {
    const offices = ids.map(office);
    const [{ arm, salary_note }] = offices;
    return {
      title,
      who: offices.map((o) => headcountLine(o) || plainName(o.current_officeholder)).join(" and "),
      note: salary_note,
      pay: officePay(offices[0]),
      color: ARMS[arm].color,
    };
  });

const SalaryInsights = () => {
  const { gov, failed, retry } = useGovernmentData();
  const { ref, visible } = useReveal();
  const cards = gov ? readCards(gov) : [];
  const highest = Math.max(...cards.map(({ pay }) => pay.max));

  return (
    <section className="py-[100px] px-8 bg-fk-black max-md:py-16 max-md:px-5" id="salaries">
      <div ref={ref} className={`transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-[30px]"}`}>
        <div className="text-center max-w-[700px] mx-auto mb-16">
          <div className="font-mono-custom text-xs font-medium uppercase tracking-[.12em] text-green-400 mb-4">Follow The Money</div>
          <h2 className="font-display text-fk-white leading-[1.1] tracking-tight mb-5" style={{ fontSize: "clamp(32px, 4.5vw, 52px)" }}>
            What Your Leaders<br />Earn Monthly
          </h2>
          <p className="text-[17px] text-fk-white/60 leading-relaxed">
            Public salaries, paid by public taxes. These are the last rates the Salaries & Remuneration Commission has published. It cancelled a rise planned for July 2024, but the 2026/27 budget includes it for some offices, such as the Attorney General. We found no public notice that explains this.
            {gov && ` Checked ${gov.asOf}.`}
          </p>
        </div>

        {!gov && (
          <div className="text-fk-white/60">
            <DataStatus failed={failed} onRetry={retry} />
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 max-w-[1100px] mx-auto">
          {cards.map(({ title, who, note, pay, color }, i) => (
            <div
              key={title}
              className="bg-fk-white/[0.05] border border-fk-white/[0.08] rounded-lg p-6 transition-all duration-300 hover:bg-fk-white/[0.08] hover:-translate-y-0.5"
              style={{ transitionDelay: visible ? `${i * 50}ms` : "0ms" }}
            >
              <div className="text-[13px] font-semibold text-fk-white mb-1">{title}</div>
              <div className="text-xs text-fk-white/60 mb-4 first-letter:uppercase">{who}</div>
              <div className="h-1.5 bg-fk-white/[0.08] rounded-full overflow-hidden mb-2.5">
                <div
                  className="h-full rounded-full transition-all duration-[1.2s] ease-out"
                  style={{ width: visible ? `${((pay.max / highest) * 100).toFixed(1)}%` : "0%", background: color }}
                />
              </div>
              <span className="font-mono-custom text-lg font-medium text-green-400">{formatPay(pay)}</span>
              <span className="text-[11px] text-fk-white/60"> /month</span>
              {note && <div className="text-[11px] text-fk-white/60 first-letter:uppercase">{note}</div>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SalaryInsights;
