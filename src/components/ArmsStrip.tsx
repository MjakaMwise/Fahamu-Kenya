import { useGovernmentData } from "@/hooks/useGovernmentData";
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
  const sizes = gov && armSizes(gov);

  return (
    <section className="py-[100px] px-8 bg-accent max-md:py-16 max-md:px-5" id="arms">
      <div>
        <div className="max-w-[1100px] mx-auto mb-10 [&>p]:max-w-[700px]">
          <div className="font-mono-custom text-[14px] font-medium text-kenya-green mb-4">
            Structure Overview
          </div>
          <h2 className="font-display text-fk-black leading-[1.1] tracking-tight mb-5" style={{ fontSize: "clamp(26px, 3.4vw, 40px)" }}>
            Seven Pillars of<br />Governance
          </h2>
          <p className="text-[17px] text-fk-slate leading-relaxed">
            The Constitution has three arms of government: the Executive, the Legislature and the Judiciary. Add the counties, security organs, field administration and independent offices, and you get the seven groups mapped here.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-4 max-w-[1100px] mx-auto max-md:gap-2.5">
          {(Object.keys(ARMS) as Arm[]).map((arm) => (
            <button
              key={arm}
              type="button"
              onClick={() => onPick(arm)}
              className="bg-fk-white border border-border rounded-lg p-5 lg:px-2 flex flex-col items-center text-center hover:border-fk-black transition-all duration-300 cursor-pointer"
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
              <h3 className="text-sm font-semibold text-fk-black mb-1">{ARMS[arm].label}</h3>
              <div className="font-mono-custom text-[14px] text-fk-slate">{sizes?.[arm] ?? "\u00A0"}</div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ArmsStrip;
