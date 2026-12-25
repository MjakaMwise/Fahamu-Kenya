
const salaryData: { pos: string; name: string; amount: number; max?: number; color: string }[] = [
  { pos: "President", name: "H.E. Dr. William Ruto", amount: 1443750, color: "#006600" },
  { pos: "Deputy President", name: "Prof. Kithure Kindiki", amount: 1227188, color: "#006600" },
  { pos: "Chief Justice", name: "Lady Justice Martha Koome (last published scale)", amount: 990000, max: 1327888, color: "#7d3a52" },
  { pos: "Speaker (NA/Senate)", name: "Dr. Wetang'ula / Sen. Kingi", amount: 1185327, color: "#1552a0" },
  { pos: "County Governor", name: "47 Governors", amount: 957000, color: "#0b6680" },
  { pos: "Cabinet Secretary", name: "22 CSs", amount: 957000, color: "#006600" },
  { pos: "Attorney General", name: "Dorcas Oduor", amount: 957000, color: "#006600" },
  { pos: "Member of Parliament", name: "349 MPs", amount: 725502, color: "#1552a0" },
  { pos: "Deputy Governor", name: "47 Deputy Governors", amount: 652742, color: "#0b6680" },
  { pos: "County Assembly Speaker", name: "47 Speakers", amount: 537003, color: "#0b6680" },
  { pos: "CECM", name: "About 450 County Exec Members", amount: 413079, color: "#0b6680" },
  { pos: "MCA", name: "1,450 elected + about 720 nominated", amount: 154481, color: "#0b6680" },
];

const maxSalary = Math.max(...salaryData.map((s) => s.max ?? s.amount));

const SalaryInsights = () => {

  return (
    <section className="py-[100px] px-8 bg-accent max-md:py-16 max-md:px-5" id="salaries">
      <div>
        <div className="max-w-[1100px] mx-auto mb-10 [&>p]:max-w-[700px]">
          <div className="font-mono-custom text-[14px] font-medium text-kenya-green mb-4">Follow The Money</div>
          <h2 className="font-display text-fk-black leading-[1.1] tracking-tight mb-5" style={{ fontSize: "clamp(26px, 3.4vw, 40px)" }}>
            What Your Leaders<br />Earn Monthly
          </h2>
          <p className="text-[17px] text-fk-slate leading-relaxed">
            Public salaries, paid by public taxes. These are the Salaries & Remuneration Commission rates in force in December 2026. The rise planned for July 2024 was cancelled.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 max-w-[1100px] mx-auto">
          {salaryData.map((s, i) => (
            <div
              key={s.pos}
              className="bg-fk-white border border-border rounded-lg p-6 transition-all duration-300 "
            >
              <div className="text-[14px] font-semibold text-fk-black mb-1">{s.pos}</div>
              <div className="text-[14px] text-fk-slate mb-4">{s.name}</div>
              <div className="h-1.5 bg-fk-sand rounded-full overflow-hidden mb-2.5">
                <div
                  className="h-full rounded-full transition-all duration-[1.2s] ease-out"
                  style={{
                    width: `${((s.max ?? s.amount) / maxSalary * 100).toFixed(1)}%`,
                    background: s.color,
                  }}
                />
              </div>
              <span className="font-mono-custom text-lg font-medium text-kenya-green">
                KSh {s.amount.toLocaleString()}{s.max && `–${s.max.toLocaleString()}`}
              </span>
              <span className="text-[14px] text-fk-slate"> /month</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SalaryInsights;
