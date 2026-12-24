import { useGovernmentData } from "@/hooks/useGovernmentData";
import { useReveal } from "@/hooks/useReveal";
import { ARMS, formatNumber, type Arm, type Government } from "@/lib/government";
import { payrollGroups } from "@/lib/payroll";

/** The size of each group in a few words */
function armSizes(gov: Government): Record<Arm, string> {
  const headcount = (id: string) => gov.office(id).headcount;
  const paid = (arm: Arm) => payrollGroups(gov).find((group) => group.arm === arm).count;
  const officers = headcount("county_commissioners") + headcount("deputy_county_commissioners") + headcount("chiefs");
  return {
    executive: `${headcount("cabinet")} CSs + Support`,
    legislature: `${paid("legislature")} Members`,
    judiciary: `${paid("judiciary")} Judges`,
    security: "KDF + NPS + NIS",
    county: `${headcount("county_governments")} Devolved Units`,
    field_admin: `${formatNumber(Math.floor(officers / 100) * 100)}+ Officers`,
    independent: `${gov.office("independent_offices").children.length} Offices`,
  };
}

interface ArmsStripProps {
  onPick: (arm: Arm) => void;
}

const ArmsStrip = ({ onPick }: ArmsStripProps) => {
  const { gov } = useGovernmentData();
  const { ref, visible } = useReveal();
  const sizes = gov && armSizes(gov);

  return (
    <section className="py-[100px] px-8 bg-fk-black max-md:py-16 max-md:px-5" id="arms">
      <div ref={ref} className={`transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-[30px]"}`}>
        <div className="text-center max-w-[700px] mx-auto mb-16">
          <div className="font-mono-custom text-xs font-medium uppercase tracking-[.12em] text-green-400 mb-4">
            Structure Overview
          </div>
          <h2 className="font-display text-fk-white leading-[1.1] tracking-tight mb-5" style={{ fontSize: "clamp(32px, 4.5vw, 52px)" }}>
            Seven Pillars of<br />Governance
          </h2>
          <p className="text-[17px] text-fk-white/60 leading-relaxed">
            The Constitution has three arms of government: the Executive, the Legislature and the Judiciary. Add the counties, security organs, field administration and independent offices, and you get the seven groups mapped here.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-4 max-w-[1100px] mx-auto max-md:gap-2.5">
          {(Object.keys(ARMS) as Arm[]).map((arm) => (
            <button
              key={arm}
              type="button"
              onClick={() => onPick(arm)}
              className="bg-fk-white/[0.06] border border-fk-white/[0.08] rounded-lg p-7 lg:px-2 max-md:p-5 text-center transition-all duration-300 hover:bg-fk-white/10 hover:-translate-y-[3px] cursor-pointer"
            >
              <div
                className="w-3.5 h-3.5 rounded-full mx-auto mb-3.5 relative"
                style={{ background: ARMS[arm].color }}
              >
                <span
                  className="absolute inset-[-4px] rounded-full border-[1.5px] opacity-30"
                  style={{ borderColor: ARMS[arm].color }}
                />
              </div>
              <h4 className="text-sm font-semibold text-fk-white mb-1">{ARMS[arm].label}</h4>
              <div className="font-mono-custom text-[11px] text-fk-white/60">{sizes?.[arm] ?? "\u00A0"}</div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ArmsStrip;
