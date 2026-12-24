import { useRef, useEffect, useState } from "react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { TrendingUp, BarChart2, AlertTriangle, Landmark, Activity, Banknote } from "lucide-react";

// ── Static data (checked December 2026) ─────────────────────────────────────────────

const revenueTrendData = [
  { year: "2022/23", collected: 2166, target: 2273 },
  { year: "2023/24", collected: 2407, target: 2519 },
  { year: "2024/25", collected: 2571, target: 2555 },
  { year: "2025/26", collected: 2844, target: 2977 },
];

const taxBreakdownData = [
  { head: "Customs", amount: 988.8 },
  { head: "PAYE", amount: 598.8 },
  { head: "Dom. VAT", amount: 355.3 },
  { head: "Corp Tax", amount: 347.1 },
];

const debtTrendData = [
  { year: "2022/23", debt: 10278.7, debtToGdp: 71.9 },
  { year: "2023/24", debt: 10580.5, debtToGdp: 67.5 },
  { year: "2024/25", debt: 11814.5, debtToGdp: 69.9 },
  { year: "2025/26", debt: 13120.9, debtToGdp: 70.4 },
];

const debtCompositionData = [
  { year: "2022/23", domestic: 4832.1, external: 5446.6 },
  { year: "2023/24", domestic: 5408.8, external: 5171.7 },
  { year: "2024/25", domestic: 6326.0, external: 5488.5 },
  { year: "2025/26", domestic: 7327.2, external: 5793.7 },
];

const debtServiceData = [
  { year: "2022/23", external: 405.0, domestic: 797.1, total: 1202.1 },
  { year: "2023/24", external: 773.4, domestic: 807.4, total: 1580.8 },
  { year: "2024/25", external: 579.0, domestic: 1143.1, total: 1722.1 },
  { year: "2025/26", external: 716.1, domestic: 1156, total: 1872 }, // domestic and total derived from published rounded figures
];

const budgetAllocData = [
  { sector: "Debt Interest & Pensions", amount: 1501.3, pct: 30.93 },
  { sector: "Education", amount: 784.5, pct: 16.16 },
  { sector: "Energy, Infrastructure & ICT", amount: 531.3, pct: 10.95 },
  { sector: "County Govts", amount: 428.0, pct: 8.82 },
  { sector: "Public Admin & Foreign Relations", amount: 373.7, pct: 7.70 },
  { sector: "Justice, Law & Order", amount: 363.9, pct: 7.50 },
  { sector: "Defence & Intelligence", amount: 316.2, pct: 6.52 },
  { sector: "Health", amount: 177.2, pct: 3.65 },
  { sector: "Environment, Water & Resources", amount: 121.2, pct: 2.50 },
  { sector: "Agriculture & Rural/Urban Dev.", amount: 111.7, pct: 2.30 },
  { sector: "Social Protection, Culture & Sport", amount: 94.3, pct: 1.94 },
  { sector: "General Economic Affairs", amount: 49.8, pct: 1.03 },
];

const BAR_COLORS = ["#ef4444", "#3b82f6", "#22c55e", "#f97316", "#a855f7", "#14b8a6", "#eab308", "#ec4899", "#6366f1"];
const TAX_COLORS = ["#3b82f6", "#22c55e", "#f97316", "#a855f7"];

const statCards = [
  {
    label: "KRA Revenue",
    value: "KES 2.84T",
    sub: "FY 2025/26 · 95.6% of target",
    Icon: TrendingUp,
    color: "text-green-400",
    border: "border-green-400/30",
  },
  {
    label: "Total Budget",
    value: "KES 4.82T",
    sub: "FY 2026/27 · 23.2% of GDP",
    Icon: Banknote,
    color: "text-blue-400",
    border: "border-blue-400/30",
  },
  {
    label: "Fiscal Deficit",
    value: "KES 1.15T",
    sub: "FY 2026/27 plan · 5.5% of GDP",
    Icon: AlertTriangle,
    color: "text-orange-400",
    border: "border-orange-400/30",
  },
  {
    label: "Public Debt",
    value: "KES 13.12T",
    sub: "70.4% of GDP · June 2026",
    Icon: Landmark,
    color: "text-red-400",
    border: "border-red-400/30",
  },
  {
    label: "Debt Service",
    value: "KES 1.87T",
    sub: "FY 2025/26 · principal and interest",
    Icon: Activity,
    color: "text-purple-400",
    border: "border-purple-400/30",
  },
  {
    label: "GDP Growth",
    value: "4.6%",
    sub: "Calendar year 2025",
    Icon: BarChart2,
    color: "text-teal-400",
    border: "border-teal-400/30",
  },
];

// ── Shared axis / grid styles ─────────────────────────────────────────────────

const TICK = { fill: "rgba(255,255,255,0.35)", fontSize: 11 };
const GRID_STROKE = "rgba(255,255,255,0.07)";

// ── Custom tooltip ────────────────────────────────────────────────────────────

const DarkTooltip = ({ active, payload, label }: {
  active?: boolean;
  payload?: Array<{ name: string; value: number | null; color: string }>;
  label?: string;
}) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-fk-charcoal border border-fk-white/10 rounded-lg px-4 py-3 shadow-fk-lg">
      <p className="font-mono-custom text-[10px] uppercase tracking-wider text-fk-white/50 mb-2">{label}</p>
      {payload
        .filter((p) => p.value != null)
        .map((p) => (
          <div key={p.name} className="flex items-center gap-2 mb-1 last:mb-0">
            <span className="w-2 h-2 rounded-full shrink-0" style={{ background: p.color }} />
            <span className="text-fk-white/60 text-xs">{p.name}:</span>
            <span className="text-fk-white font-semibold text-xs">
              {Number(p.value).toLocaleString()}
            </span>
          </div>
        ))}
    </div>
  );
};

// ── Chart card wrapper ────────────────────────────────────────────────────────

const ChartCard = ({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) => (
  <div className="bg-fk-white/[0.04] border border-fk-white/[0.08] rounded-xl p-6">
    <div className="mb-5">
      <h3 className="text-fk-white font-semibold text-[15px] mb-1">{title}</h3>
      <p className="text-fk-white/40 text-xs">{subtitle}</p>
    </div>
    {children}
  </div>
);

// ── Main component ────────────────────────────────────────────────────────────

const GovernmentFinance = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true);
      },
      { threshold: 0.05 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="py-[100px] px-8 bg-fk-black max-md:py-16 max-md:px-5" id="finance">
      <div
        ref={ref}
        className={`transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-[30px]"}`}
      >
        {/* ── Header ── */}
        <div className="text-center max-w-[700px] mx-auto mb-16">
          <div className="font-mono-custom text-xs font-medium uppercase tracking-[.12em] text-green-400 mb-4">
            Public Finance
          </div>
          <h2
            className="font-display text-fk-white leading-[1.1] tracking-tight mb-5"
            style={{ fontSize: "clamp(32px, 4.5vw, 52px)" }}
          >
            Where Kenya's<br />Money Goes
          </h2>
          <p className="text-[17px] text-fk-white/60 leading-relaxed">
            Four financial years of Kenya's national revenue and public debt, and the latest budget — based on National Treasury and Kenya Revenue Authority figures.
          </p>
        </div>

        {/* ── Stat Cards ── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 max-w-[1100px] mx-auto mb-16">
          {statCards.map(({ label, value, sub, Icon, color, border }, i) => (
            <div
              key={label}
              className={`bg-fk-white/[0.05] border ${border} rounded-lg p-5 transition-all duration-300 hover:bg-fk-white/[0.08] hover:-translate-y-0.5`}
              style={{ transitionDelay: visible ? `${i * 60}ms` : "0ms" }}
            >
              <Icon size={16} className={`${color} mb-3`} />
              <div className={`font-mono-custom text-xl font-semibold ${color} mb-1 leading-tight`}>{value}</div>
              <div className="text-[11px] font-semibold text-fk-white mb-0.5">{label}</div>
              <div className="text-[10px] text-fk-white/35 leading-snug">{sub}</div>
            </div>
          ))}
        </div>

        {/* ── 2-column chart grid ── */}
        <div className="max-w-[1100px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">

          {/* Revenue Trend */}
          <ChartCard
            title="KRA Revenue Trend"
            subtitle="Collected vs target at year end · KES Billions · Targets were cut during 2023/24 and 2024/25"
          >
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={revenueTrendData} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} />
                <XAxis dataKey="year" tick={TICK} axisLine={false} tickLine={false} />
                <YAxis
                  tick={TICK}
                  axisLine={false}
                  tickLine={false}
                  width={60}
                  tickFormatter={(v) => `${v}B`}
                  domain={[1800, 3000]}
                />
                <Tooltip content={<DarkTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11, color: "rgba(255,255,255,0.45)" }} />
                <Line
                  type="monotone"
                  dataKey="collected"
                  name="Collected (KES B)"
                  stroke="#22c55e"
                  strokeWidth={2}
                  dot={{ fill: "#22c55e", r: 4 }}
                  connectNulls
                />
                <Line
                  type="monotone"
                  dataKey="target"
                  name="Target (KES B)"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  strokeDasharray="5 4"
                  dot={{ fill: "#3b82f6", r: 4 }}
                  connectNulls
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* KRA Tax Heads */}
          <ChartCard
            title="KRA Tax Heads — FY 2025/26"
            subtitle="Major revenue streams · KES Billions"
          >
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={taxBreakdownData} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
                <XAxis dataKey="head" tick={TICK} axisLine={false} tickLine={false} />
                <YAxis
                  tick={TICK}
                  axisLine={false}
                  tickLine={false}
                  width={60}
                  tickFormatter={(v) => `${v}B`}
                />
                <Tooltip content={<DarkTooltip />} />
                <Bar dataKey="amount" name="Collection (KES B)" radius={[4, 4, 0, 0]}>
                  {taxBreakdownData.map((_, idx) => (
                    <Cell key={idx} fill={TAX_COLORS[idx]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Debt Growth — dual axis */}
          <ChartCard
            title="Public Debt Growth"
            subtitle="Debt at the end of June (KES B, left) · Debt-to-GDP % (right)"
          >
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={debtTrendData} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} />
                <XAxis dataKey="year" tick={TICK} axisLine={false} tickLine={false} />
                <YAxis
                  yAxisId="left"
                  tick={TICK}
                  axisLine={false}
                  tickLine={false}
                  width={70}
                  tickFormatter={(v) => `${v}B`}
                  domain={[9000, 14000]}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={TICK}
                  axisLine={false}
                  tickLine={false}
                  width={40}
                  tickFormatter={(v) => `${v}%`}
                  domain={[60, 80]}
                />
                <Tooltip content={<DarkTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11, color: "rgba(255,255,255,0.45)" }} />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="debt"
                  name="Total Debt (KES B)"
                  stroke="#ef4444"
                  strokeWidth={2}
                  dot={{ fill: "#ef4444", r: 4 }}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="debtToGdp"
                  name="Debt-to-GDP %"
                  stroke="#f97316"
                  strokeWidth={2}
                  strokeDasharray="5 4"
                  dot={{ fill: "#f97316", r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Domestic vs External Debt */}
          <ChartCard
            title="Domestic vs External Debt"
            subtitle="Stacked composition · KES Billions"
          >
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={debtCompositionData} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
                <XAxis dataKey="year" tick={TICK} axisLine={false} tickLine={false} />
                <YAxis
                  tick={TICK}
                  axisLine={false}
                  tickLine={false}
                  width={70}
                  tickFormatter={(v) => `${v}B`}
                />
                <Tooltip content={<DarkTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11, color: "rgba(255,255,255,0.45)" }} />
                <Bar dataKey="domestic" name="Domestic (KES B)" stackId="a" fill="#3b82f6" />
                <Bar
                  dataKey="external"
                  name="External (KES B)"
                  stackId="a"
                  fill="#ef4444"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* ── Budget Allocations — full width horizontal bar ── */}
        <div className="max-w-[1100px] mx-auto mb-6">
          <ChartCard
            title="Budget Sector Allocations — FY 2026/27"
            subtitle="National Treasury's Mwananchi Guide, June 2026 · KES Billions · Defence excludes police and prisons · Repayment of loan principal is not part of the budget total"
          >
            <ResponsiveContainer width="100%" height={385}>
              <BarChart
                data={budgetAllocData}
                layout="vertical"
                margin={{ top: 5, right: 70, bottom: 5, left: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} horizontal={false} />
                <XAxis
                  type="number"
                  tick={TICK}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${v}B`}
                />
                <YAxis
                  type="category"
                  dataKey="sector"
                  tick={{ ...TICK, fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  width={148}
                />
                <Tooltip content={<DarkTooltip />} />
                <Bar dataKey="amount" name="Allocation (KES B)" radius={[0, 4, 4, 0]}>
                  {budgetAllocData.map((_, idx) => (
                    <Cell key={idx} fill={BAR_COLORS[idx % BAR_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* ── Debt Service Trend — full width ── */}
        <div className="max-w-[1100px] mx-auto">
          <ChartCard
            title="Debt Service Trend"
            subtitle="Principal and interest paid each year · KES Billions · Treasury bill repayments are not included · 2025/26 domestic is an estimate"
          >
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={debtServiceData} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
                <XAxis dataKey="year" tick={TICK} axisLine={false} tickLine={false} />
                <YAxis
                  tick={TICK}
                  axisLine={false}
                  tickLine={false}
                  width={60}
                  tickFormatter={(v) => `${v}B`}
                />
                <Tooltip content={<DarkTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11, color: "rgba(255,255,255,0.45)" }} />
                <Bar dataKey="external" name="External Service (KES B)" stackId="a" fill="#ef4444" />
                <Bar
                  dataKey="domestic"
                  name="Domestic Service (KES B)"
                  stackId="a"
                  fill="#3b82f6"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* ── Sources ── */}
        <div className="max-w-[1100px] mx-auto mt-10 pt-6 border-t border-fk-white/[0.06]">
          <p className="text-center text-[11px] text-fk-white/25 leading-relaxed">
            Sources: National Treasury (Annual Public Debt Management Reports 2022/23 &amp; 2024/25, Public Debt Bulletin June 2026, fourth-quarter budget review 2025/26, debt-to-GDP series, Mwananchi Guide FY 2026/27) · Kenya Revenue Authority (annual results 2022/23 to 2025/26, annual report 2023/24, and the 2025/26 target given to the National Assembly in October 2026) · Institute of Economic Affairs (2025/26 debt service) · KNBS Economic Survey 2026. Checked December 2026.
          </p>
          <p className="text-center text-[11px] text-fk-white/25 leading-relaxed mt-3">
            Notes: Budget rows add up to KES 4,853.1B because they include KES 32.7B of securitised road levy that the KES 4,820.4B total and the KES 1.15T deficit leave out; counting it, the Parliamentary Budget Office puts the deficit at KES 1.18T. June 2026 debt is the revised figure; the earlier provisional bulletin gave KES 13.01T.
          </p>
        </div>
      </div>
    </section>
  );
};

export default GovernmentFinance;
