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
import { useReveal } from "@/hooks/useReveal";
import { BUDGET, DEBT, DEBT_SERVICE, KEY_FIGURES, REVENUE, TAXES } from "@/lib/publicFinance";

const BAR_COLORS = ["#ef4444", "#3b82f6", "#22c55e", "#f97316", "#a855f7", "#14b8a6", "#eab308", "#ec4899", "#6366f1"];
const TAX_COLORS = ["#3b82f6", "#22c55e", "#f97316", "#a855f7"];

const statCards = [
  {
    label: "KRA Revenue",
    ...KEY_FIGURES.revenue,
    Icon: TrendingUp,
    color: "text-green-400",
    border: "border-green-400/30",
  },
  {
    label: "Total Budget",
    ...KEY_FIGURES.budget,
    Icon: Banknote,
    color: "text-blue-400",
    border: "border-blue-400/30",
  },
  {
    label: "Fiscal Deficit",
    ...KEY_FIGURES.deficit,
    Icon: AlertTriangle,
    color: "text-orange-400",
    border: "border-orange-400/30",
  },
  {
    label: "Public Debt",
    ...KEY_FIGURES.debt,
    Icon: Landmark,
    color: "text-red-400",
    border: "border-red-400/30",
  },
  {
    label: "Debt Service",
    ...KEY_FIGURES.service,
    Icon: Activity,
    color: "text-purple-400",
    border: "border-purple-400/30",
  },
  {
    label: "GDP Growth",
    ...KEY_FIGURES.growth,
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
  const { ref, visible } = useReveal({ threshold: 0.05 });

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
              <LineChart data={REVENUE} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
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
              <BarChart data={TAXES} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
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
                  {TAXES.map((_, idx) => (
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
              <LineChart data={DEBT} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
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
                  dataKey="total"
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
              <BarChart data={DEBT} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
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
                data={BUDGET.sectors}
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
                  {BUDGET.sectors.map((_, idx) => (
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
            subtitle="Principal and interest paid each year · KES Billions · Treasury bill repayments are not included"
          >
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={DEBT_SERVICE} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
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
            Sources: National Treasury (Annual Public Debt Management Reports 2022/23, 2024/25 &amp; 2025/26, Public Debt Bulletin June 2026, fourth-quarter budget review 2025/26, debt-to-GDP series, Mwananchi Guide FY 2026/27) · Kenya Revenue Authority (annual results 2022/23 to 2025/26, annual report 2023/24, and the 2025/26 target given to the National Assembly in October 2026) · KNBS Economic Survey 2026. Checked December 2026.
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
