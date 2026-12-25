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
import { BUDGET, CHECKED, DEBT, DEBT_SERVICE, KEY_FIGURES, NOTES, REVENUE, SOURCES, TAXES } from "@/lib/publicFinance";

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

const TICK = { fill: "rgba(255,255,255,0.6)", fontSize: 11 };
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

/**
 * A chart with its title. A chart gives its amounts only to a pointer, so the table under it
 * has them for keyboards and screen readers.
 */
const ChartCard = ({
  title,
  subtitle,
  data,
  columns,
  children,
}: {
  title: string;
  subtitle: string;
  data: Record<string, string | number>[];
  /** The fields the table shows, with their headings. The first one names the row */
  columns: Record<string, string>;
  children: React.ReactNode;
}) => {
  const [rowName, ...amounts] = Object.keys(columns);
  // Whole numbers get a decimal too when others in the table have one, so that they line up
  const decimals = data.every((row) => amounts.every((field) => Number.isInteger(row[field]))) ? 0 : 1;

  return (
    <div className="bg-fk-white/[0.04] border border-fk-white/[0.08] rounded-xl p-6">
      <div className="mb-5">
        <h3 className="text-fk-white font-semibold text-[15px] mb-1">{title}</h3>
        <p className="text-fk-white/60 text-xs">{subtitle}</p>
      </div>
      {children}
      <details className="mt-4 text-xs text-fk-white/60">
        <summary className="w-fit cursor-pointer transition-colors hover:text-fk-white">Show the figures</summary>
        <table aria-label={title} className="mt-2 w-full text-right">
          <thead>
            <tr>
              {Object.values(columns).map((heading) => (
                <th key={heading} scope="col" className="py-1.5 pl-3 font-normal first:pl-0 first:text-left">{heading}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr key={row[rowName]} className="border-t border-fk-white/[0.08]">
                <th scope="row" className="py-1.5 text-left font-normal">{row[rowName]}</th>
                {amounts.map((field) => (
                  <td key={field} className="py-1.5 pl-3 font-mono-custom text-fk-white">
                    {row[field].toLocaleString("en-KE", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
};

// ── Main component ────────────────────────────────────────────────────────────

const GovernmentFinance = () => {
  const { ref, visible } = useReveal();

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
            Kenya's national revenue and public debt since FY {REVENUE[0].year}, and the latest budget — based on National Treasury and Kenya Revenue Authority figures.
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
              <div className="text-[10px] text-fk-white/60 leading-snug">{sub}</div>
            </div>
          ))}
        </div>

        {/* ── 2-column chart grid ── */}
        <div className="max-w-[1100px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">

          {/* Revenue Trend */}
          <ChartCard
            title="KRA Revenue Trend"
            subtitle="Collected vs target at year end · KES Billions · Targets were cut during 2023/24 and 2024/25"
            data={REVENUE}
            columns={{ year: "Year", collected: "Collected (KES B)", target: "Target (KES B)" }}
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
                <Legend wrapperStyle={{ fontSize: 11, color: "rgba(255,255,255,0.6)" }} />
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
            title={`KRA Tax Heads — FY ${TAXES.year}`}
            subtitle="Major revenue streams · KES Billions"
            data={TAXES.heads}
            columns={{ head: "Tax", amount: "Collection (KES B)" }}
          >
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={TAXES.heads} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
                <XAxis dataKey="head" interval={0} tick={{ ...TICK, fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={TICK}
                  axisLine={false}
                  tickLine={false}
                  width={60}
                  tickFormatter={(v) => `${v}B`}
                />
                <Tooltip content={<DarkTooltip />} />
                <Bar dataKey="amount" name="Collection (KES B)" radius={[4, 4, 0, 0]}>
                  {TAXES.heads.map((_, idx) => (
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
            data={DEBT}
            columns={{ year: "Year", total: "Total Debt (KES B)", debtToGdp: "Debt-to-GDP %" }}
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
                  domain={[9000, 15000]}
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
                <Legend wrapperStyle={{ fontSize: 11, color: "rgba(255,255,255,0.6)" }} />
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
            data={DEBT}
            columns={{ year: "Year", domestic: "Domestic (KES B)", external: "External (KES B)" }}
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
                <Legend wrapperStyle={{ fontSize: 11, color: "rgba(255,255,255,0.6)" }} />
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
            title={`Budget Sector Allocations — FY ${BUDGET.year}`}
            subtitle={`${BUDGET.source} · KES Billions · Defence excludes police and prisons · Repayment of loan principal is not part of the budget total`}
            data={BUDGET.sectors}
            columns={{ sector: "Sector", amount: "Allocation (KES B)" }}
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
            data={DEBT_SERVICE}
            columns={{ year: "Year", external: "External Service (KES B)", domestic: "Domestic Service (KES B)" }}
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
                <Legend wrapperStyle={{ fontSize: 11, color: "rgba(255,255,255,0.6)" }} />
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
          <p className="text-center text-[11px] text-fk-white/60 leading-relaxed">
            Sources: {SOURCES}. Checked {CHECKED}.
          </p>
          <p className="text-center text-[11px] text-fk-white/60 leading-relaxed mt-3">
            Notes: {NOTES}
          </p>
        </div>
      </div>
    </section>
  );
};

export default GovernmentFinance;
