import { useState } from "react";
import { Banknote, Calendar, ChevronDown, TrendingUp, Users } from "lucide-react";
import DataStatus from "@/components/DataStatus";
import { useGovernmentData } from "@/hooks/useGovernmentData";
import { ARMS, formatNumber } from "@/lib/government";
import { payrollGroups, type PayrollGroup } from "@/lib/payroll";

// ── formatters ────────────────────────────────────────────────────────────────

/** 1.22B, 71.8M or 957K */
const shorten = (n: number) => {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2)}B`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  return `${(n / 1_000).toFixed(0)}K`;
};

// ── Institution Card ──────────────────────────────────────────────────────────

const CELL = "py-3 pl-3 last:pr-6 max-sm:pl-1.5 max-sm:last:pr-3";
const FIRST_CELL = "py-3 pl-6 text-left max-sm:pl-3";

const InstitutionCard = ({ group }: { group: PayrollGroup }) => {
  const [open, setOpen] = useState(false);
  const { label, color } = ARMS[group.arm];

  return (
    <div
      className="bg-card border border-border rounded-lg overflow-hidden transition-shadow"
      style={{ borderTopColor: color, borderTopWidth: 3 }}
    >
      {/* Card header — always visible */}
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="w-full text-left"
      >
        <div className="px-6 pt-5 pb-4 max-sm:px-5">
          {/* Institution label */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <span
                className="w-3 h-3 rounded-full shrink-0"
                style={{ background: color }}
              />
              <span className="font-mono text-[14px] font-semibold" style={{ color }}>
                {label}
              </span>
            </div>
            <ChevronDown
              size={16}
              className="text-muted-foreground transition-transform duration-200"
              style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)" }}
            />
          </div>

          <h3 className="font-display text-[22px] text-foreground leading-tight mb-4">{group.name}</h3>

          {/* Summary stats */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <div className="font-mono text-[14px] text-muted-foreground mb-1 flex items-center gap-1">
                <Users size={14} /> Posts
              </div>
              <div className="font-display text-[20px] text-foreground">{formatNumber(group.count)}</div>
            </div>
            <div>
              <div className="font-mono text-[14px] text-muted-foreground mb-1 flex items-center gap-1">
                <Banknote size={14} /> Monthly
              </div>
              <div className="font-mono text-[14px] font-semibold max-sm:text-[14px]" style={{ color }}>
                KSh {shorten(group.monthly)}
              </div>
            </div>
            <div>
              <div className="font-mono text-[14px] text-muted-foreground mb-1 flex items-center gap-1">
                <Calendar size={14} /> Yearly
              </div>
              <div className="font-mono text-[14px] font-semibold max-sm:text-[14px]" style={{ color }}>
                KSh {shorten(group.monthly * 12)}
              </div>
            </div>
          </div>
        </div>

        {/* Progress bar showing proportion of monthly total (visual only — bar fills based on monthly) */}
        <div className="h-0.5 w-full bg-muted/50">
          <div
            className="h-full transition-all duration-700 ease-out"
            style={{
              background: color,
              width: "100%",
            }}
          />
        </div>
      </button>

      {/* Expandable breakdown table. A screen too narrow for it scrolls it sideways */}
      {open && (
        <div className="overflow-x-auto border-t border-border">
          <table className="w-full text-right font-mono text-[14px] max-sm:text-[14px]">
            <caption className="px-6 py-2 text-right text-[14px] text-muted-foreground max-sm:px-3">
              <span className="sr-only">{group.name}. </span>Amounts in KSh
            </caption>
            <thead className="bg-muted/30 text-[14px] text-muted-foreground">
              <tr>
                <th scope="col" className={`${FIRST_CELL} py-2.5 font-normal`}>Position</th>
                {["Count", "Salary / Person", "Total / Month", "Total / Year"].map((heading) => (
                  <th key={heading} scope="col" className={`${CELL} py-2.5 align-top font-normal`}>{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {group.rows.map(({ title, count, pay, estimated }) => (
                <tr key={title} className="hover:bg-muted/20 transition-colors">
                  <th scope="row" className={`${FIRST_CELL} font-body font-medium text-foreground`}>
                    {title}
                    {estimated && <span className="ml-1.5 text-[14px] text-muted-foreground font-mono">(est.)</span>}
                  </th>
                  <td className={`${CELL} text-muted-foreground`}>{formatNumber(count)}</td>
                  <td className={`${CELL} text-foreground`}>{formatNumber(pay)}</td>
                  <td className={`${CELL} font-semibold`} style={{ color }}>{shorten(count * pay)}</td>
                  <td className={`${CELL} font-semibold text-foreground`}>{shorten(count * pay * 12)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t-2 bg-muted/30 font-bold" style={{ borderTopColor: color }}>
              <tr>
                <th scope="row" colSpan={3} className={`${FIRST_CELL} font-body font-semibold text-foreground`}>Institution Total</th>
                <td className={CELL} style={{ color }}>{shorten(group.monthly)}</td>
                <td className={`${CELL} text-foreground`}>{shorten(group.monthly * 12)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
};

// ── Parastatal Payroll Section ────────────────────────────────────────────────

const ParastatalPayroll = () => {
  const { gov, failed, retry } = useGovernmentData();
  const groups = gov ? payrollGroups(gov) : [];
  const posts = groups.reduce((sum, { count }) => sum + count, 0);
  const monthly = groups.reduce((sum, group) => sum + group.monthly, 0);
  const largest = Math.max(...groups.map((group) => group.monthly));

  return (
    <section
      className="py-[100px] px-8 bg-background max-md:py-16 max-md:px-5"
      id="payroll"
    >
      {!gov ? (
        <DataStatus failed={failed} onRetry={retry} />
      ) : (
        <div>

          {/* Section header */}
          <div className="max-w-[1100px] mx-auto mb-10 [&>p]:max-w-[700px]">
            <div className="font-mono text-[14px] font-medium text-kenya-green mb-4">
              Public Expenditure
            </div>
            <h2 className="font-display leading-[1.1] tracking-tight mb-5" style={{ fontSize: "clamp(26px, 3.4vw, 40px)" }}>
              Government Payroll<br />by Institution
            </h2>
            <p className="text-[17px] text-fk-slate leading-relaxed">
              What the leaders and judges of each institution are paid in all, monthly and yearly. Other public servants, such as teachers, nurses and police officers, are not counted. Click any card to see the per-position breakdown.
            </p>
          </div>

          {/* Grand total banner */}
          <div className="max-w-[1100px] mx-auto mb-10">
            <div className="rounded-lg bg-fk-black text-white px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-3">
                <TrendingUp size={22} className="text-fk-leaf shrink-0" />
                <div>
                  <div className="font-mono text-[14px] text-white/80 mb-1">Grand Total — All Four Institutions</div>
                  <div className="text-[16px] text-white">Combined monthly pay for about {formatNumber(Math.round(posts / 100) * 100)} posts of leaders and judges</div>
                </div>
              </div>
              <div className="flex gap-8 shrink-0">
                <div className="text-center">
                  <div className="font-mono text-[14px] text-white/80 mb-1">Per Month</div>
                  <div className="font-mono text-[22px] font-bold text-fk-leaf max-sm:text-[18px]">KSh {shorten(monthly)}</div>
                </div>
                <div className="text-center">
                  <div className="font-mono text-[14px] text-white/80 mb-1">Per Year</div>
                  <div className="font-mono text-[22px] font-bold text-white max-sm:text-[18px]">KSh {shorten(monthly * 12)}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Proportional share bars */}
          <div className="max-w-[1100px] mx-auto mb-10 bg-card border border-border rounded-lg p-6">
            <div className="font-mono text-[14px] text-muted-foreground mb-4">Monthly Share by Institution</div>
            <div className="space-y-3">
              {groups.map((g) => {
                const { color } = ARMS[g.arm];
                return (
                  <div key={g.arm} className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    {/* A phone has no room for a bar beside the name, so the name gets a line of its own there */}
                    <div className="w-[180px] max-sm:w-full shrink-0 text-[14px] font-medium text-foreground">{g.name}</div>
                    <div className="flex-1 h-5 bg-accent rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-[1s] ease-out"
                        style={{
                          width: `${(g.monthly / largest) * 100}%`,
                          background: color,
                        }}
                      />
                    </div>
                    <div className="sm:w-[170px] shrink-0 whitespace-nowrap text-right">
                      <span className="font-mono text-[14px] font-semibold" style={{ color }}>{((g.monthly / monthly) * 100).toFixed(1)}%</span>
                      <span className="font-mono text-[14px] text-muted-foreground ml-1">(KSh {shorten(g.monthly)})</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Institution cards */}
          <div className="max-w-[1100px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-5">
            {groups.map((group) => (
              <InstitutionCard key={group.arm} group={group} />
            ))}
          </div>

          {/* Footnote */}
          <p className="max-w-[1100px] mx-auto mt-8 text-[14px] text-muted-foreground leading-relaxed">
            Except for judges, pay is from SRC Gazette Notices of August 2023, at the FY 2023/24 rates.
            Judges' pay is from Judicial Service Commission vacancy notices and, for the Chief Justice and the Deputy Chief Justice, from the last scale the SRC published, which may be too low.
            It comes in ranges, so their figures use the midpoint and are estimates. Magistrates are not included.
            The Attorney General and some county assemblies may now be paid more. Their details in the command tree say why.
            The numbers of MCAs and County Executive Committee Members are the latest counts of the Kenya National Bureau of Statistics.
          </p>

        </div>
      )}
    </section>
  );
};

export default ParastatalPayroll;
