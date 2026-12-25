
const arms = [
  { label: "Executive", count: "22 CSs + Support", color: "#006600", cls: "ex" },
  { label: "Legislature", count: "416+ Members", color: "#1552a0", cls: "leg" },
  { label: "Judiciary", count: "241 Judges", color: "#7d3a52", cls: "jud" },
  { label: "Security", count: "KDF + NPS + NIS", color: "#9c1402", cls: "sec" },
  { label: "Counties", count: "47 Devolved Units", color: "#0b6680", cls: "cty" },
  { label: "Administration", count: "12,600+ Officers", color: "#745700", cls: "adm" },
  { label: "Independent", count: "18 Offices", color: "#3b4148", cls: "ind" },
];

interface ArmsStripProps {
  onFilter?: (cls: string) => void;
}

const ArmsStrip = ({ onFilter }: ArmsStripProps) => {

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
          {arms.map((arm) => (
            <button
              key={arm.cls}
              onClick={() => onFilter?.(arm.cls)}
              className="bg-fk-white border border-border rounded-lg p-5 flex flex-col items-center text-center hover:border-fk-black transition-all duration-300 cursor-pointer"
            >
              <div
                className="w-3.5 h-3.5 rounded-full mx-auto mb-3.5 relative"
                style={{ background: arm.color }}
              >
                <span
                  className="absolute inset-[-4px] rounded-full border-[1.5px] opacity-30"
                  style={{ borderColor: arm.color }}
                />
              </div>
              <h4 className="text-sm font-semibold text-fk-black mb-1">{arm.label}</h4>
              <div className="font-mono-custom text-[14px] text-fk-slate">{arm.count}</div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ArmsStrip;
