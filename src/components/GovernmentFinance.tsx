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
} from "recharts";
import { TrendingUp, BarChart2, AlertTriangle, Landmark, Activity, Banknote } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { BUDGET, CHECKED, DEBT, DEBT_SERVICE, KEY_FIGURES, NOTES, REVENUE, SOURCES, TAXES } from "@/lib/publicFinance";

const GREEN = "#006600";
const BLUE = "#1552a0";
const OCHRE = "#9a4a12";
const GREY = "#6d766a";

const statCards = [
  {
    label: "KRA Revenue",
    ...KEY_FIGURES.revenue,
    Icon: TrendingUp,
    color: "text-kenya-green",
    border: "border-border",
  },
  {
    label: "Total Budget",
    ...KEY_FIGURES.budget,
    Icon: Banknote,
    color: "text-kenya-green",
    border: "border-border",
  },
  {
    label: "Fiscal Deficit",
    ...KEY_FIGURES.deficit,
    Icon: AlertTriangle,
    color: "text-kenya-green",
    border: "border-border",
  },
  {
    label: "Public Debt",
    ...KEY_FIGURES.debt,
    Icon: Landmark,
    color: "text-kenya-green",
    border: "border-border",
  },
  {
    label: "Debt Service",
    ...KEY_FIGURES.service,
    Icon: Activity,
    color: "text-kenya-green",
    border: "border-border",
  },
  {
    label: "GDP Growth",
    ...KEY_FIGURES.growth,
    Icon: BarChart2,
    color: "text-kenya-green",
    border: "border-border",
  },
];

// ── Shared axis / grid styles ─────────────────────────────────────────────────

const TICK = { fill: "#4a5148", fontSize: 14 };
/** One word under the other, for names that do not fit side by side on a phone */
const StackedTick = ({ x, y, payload }: { x?: number; y?: number; payload?: { value: string } }) => (
  <text x={x} y={y} textAnchor="middle" {...TICK}>
    {payload?.value.split(" ").map((word, i) => (
      <tspan key={word} x={x} dy={i === 0 ? "0.71em" : "1.2em"}>{word}</tspan>
    ))}
  </text>
);
const GRID_STROKE = "#c8d0c3";

// ── Custom tooltip ────────────────────────────────────────────────────────────

const DarkTooltip = ({ active, payload, label }: {
  active?: boolean;
  payload?: Array<{ name: string; value: number | null; color: string }>;
  label?: string;
}) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-fk-white border border-border rounded-lg px-4 py-3">
      <p className="font-mono-custom text-[14px] text-fk-slate mb-2">{label}</p>
      {payload
        .filter((p) => p.value != null)
        .map((p) => (
          <div key={p.name} className="flex items-center gap-2 mb-1 last:mb-0">
            <span className="w-2 h-2 rounded-full shrink-0" style={{ background: p.color }} />
            <span className="text-fk-slate text-[14px]">{p.name}:</span>
            <span className="text-fk-black font-semibold text-[14px]">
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
    <div className="bg-fk-white border border-border rounded-lg p-6 max-sm:p-4">
      <div className="mb-5">
        <h3 className="text-fk-black font-semibold text-[15px] mb-1">{title}</h3>
        <p className="text-fk-slate text-[14px]">{subtitle}</p>
      </div>
      {children}
      <details className="mt-4 text-[14px] text-fk-slate">
        <summary className="w-fit cursor-pointer transition-colors hover:text-fk-black">Show the figures</summary>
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
              <tr key={row[rowName]} className="border-t border-border">
                <th scope="row" className="py-1.5 text-left font-normal">{row[rowName]}</th>
                {amounts.map((field) => (
                  <td key={field} className="py-1.5 pl-3 font-mono-custom text-fk-black">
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
  const phone = useIsMobile();
  // A phone has no room for four labels such as “2025/26” in a row
  const shortYear = (year: string) => (phone ? year.slice(2) : year);

  return (
    <section className="py-[100px] px-8 bg-accent max-md:py-16 max-md:px-5" id="finance">
      <div>
        {/* ── Header ── */}
        <div className="max-w-[1100px] mx-auto mb-10 [&>p]:max-w-[700px]">
          <div className="font-mono-custom text-[14px] font-medium text-kenya-green mb-4">
            Public Finance
          </div>
          <h2
            className="font-display text-fk-black leading-[1.1] tracking-tight mb-5"
            style={{ fontSize: "clamp(26px, 3.4vw, 40px)" }}
          >
            Where Kenya's<br />Money Goes
          </h2>
          <p className="text-[17px] text-fk-slate leading-relaxed">
            Kenya's national revenue and public debt since FY {REVENUE[0].year}, and the latest budget — based on National Treasury and Kenya Revenue Authority figures.
          </p>
        </div>

        {/* ── Stat Cards ── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 max-w-[1100px] mx-auto mb-16">
          {statCards.map(({ label, value, sub, Icon, color, border }, i) => (
            <div
              key={label}
              className={`bg-fk-white border ${border} rounded-lg p-5 transition-all duration-300 `}
            >
              <Icon size={16} className={`${color} mb-3`} />
              <div className={`font-mono-custom text-xl font-semibold ${color} mb-1 leading-tight`}>{value}</div>
              <div className="text-[14px] font-semibold text-fk-black mb-0.5">{label}</div>
              <div className="text-[14px] text-fk-slate leading-snug">{sub}</div>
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
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={REVENUE} margin={{ top: 5, right: phone ? 18 : 28, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} />
                <XAxis dataKey="year" tickFormatter={shortYear} tickMargin={8} interval={0} tick={TICK} axisLine={false} tickLine={false} />
                <YAxis
                  tick={TICK}
                  axisLine={false}
                  tickLine={false}
                  width={52}
                  tickFormatter={(v) => `${v}B`}
                  domain={[1800, 3000]}
                />
                <Tooltip content={<DarkTooltip />} />
                <Legend wrapperStyle={{ fontSize: 14, color: "#4a5148" }} />
                <Line
                  type="monotone"
                  dataKey="collected"
                  name="Collected (KES B)"
                  stroke={GREEN}
                  strokeWidth={2}
                  dot={{ fill: GREEN, r: 4 }}
                  connectNulls
                />
                <Line
                  type="monotone"
                  dataKey="target"
                  name="Target (KES B)"
                  stroke={GREY}
                  strokeWidth={2}
                  strokeDasharray="5 4"
                  dot={{ fill: GREY, r: 4 }}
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
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={TAXES.heads} margin={{ top: 5, right: phone ? 4 : 28, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
                <XAxis dataKey="head" height={phone ? 44 : 30} tickMargin={8} interval={0} tick={phone ? <StackedTick /> : TICK} axisLine={false} tickLine={false} />
                <YAxis
                  tick={TICK}
                  axisLine={false}
                  tickLine={false}
                  width={52}
                  tickFormatter={(v) => `${v}B`}
                />
                <Tooltip content={<DarkTooltip />} />
                <Bar dataKey="amount" name="Collection (KES B)" radius={[4, 4, 0, 0]} fill={GREEN} />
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
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={DEBT} margin={{ top: 5, right: phone ? 18 : 28, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} />
                <XAxis dataKey="year" tickFormatter={shortYear} tickMargin={8} interval={0} tick={TICK} axisLine={false} tickLine={false} />
                <YAxis
                  yAxisId="left"
                  tick={TICK}
                  axisLine={false}
                  tickLine={false}
                  width={60}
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
                <Legend wrapperStyle={{ fontSize: 14, color: "#4a5148" }} />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="total"
                  name="Total Debt (KES B)"
                  stroke={OCHRE}
                  strokeWidth={2}
                  dot={{ fill: OCHRE, r: 4 }}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="debtToGdp"
                  name="Debt-to-GDP %"
                  stroke={GREY}
                  strokeWidth={2}
                  strokeDasharray="5 4"
                  dot={{ fill: GREY, r: 4 }}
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
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={DEBT} margin={{ top: 5, right: phone ? 4 : 28, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
                <XAxis dataKey="year" tickFormatter={shortYear} tickMargin={8} interval={0} tick={TICK} axisLine={false} tickLine={false} />
                <YAxis
                  tick={TICK}
                  axisLine={false}
                  tickLine={false}
                  width={60}
                  tickFormatter={(v) => `${v}B`}
                />
                <Tooltip content={<DarkTooltip />} />
                <Legend wrapperStyle={{ fontSize: 14, color: "#4a5148" }} />
                <Bar dataKey="domestic" name="Domestic (KES B)" stackId="a" fill={BLUE} />
                <Bar
                  dataKey="external"
                  name="External (KES B)"
                  stackId="a"
                  fill={OCHRE}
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
            <ResponsiveContainer width="100%" height={560}>
              <BarChart
                data={BUDGET.sectors}
                layout="vertical"
                margin={{ top: 5, right: phone ? 24 : 70, bottom: 5, left: 10 }}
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
                  tick={TICK}
                  axisLine={false}
                  tickLine={false}
                  width={phone ? 130 : 250}
                />
                <Tooltip content={<DarkTooltip />} />
                <Bar dataKey="amount" name="Allocation (KES B)" radius={[0, 4, 4, 0]} fill={GREEN} />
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
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={DEBT_SERVICE} margin={{ top: 5, right: phone ? 4 : 28, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
                <XAxis dataKey="year" tickFormatter={shortYear} tickMargin={8} interval={0} tick={TICK} axisLine={false} tickLine={false} />
                <YAxis
                  tick={TICK}
                  axisLine={false}
                  tickLine={false}
                  width={52}
                  tickFormatter={(v) => `${v}B`}
                />
                <Tooltip content={<DarkTooltip />} />
                <Legend wrapperStyle={{ fontSize: 14, color: "#4a5148" }} />
                <Bar dataKey="external" name="External Service (KES B)" stackId="a" fill={OCHRE} />
                <Bar
                  dataKey="domestic"
                  name="Domestic Service (KES B)"
                  stackId="a"
                  fill={BLUE}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* ── Sources ── */}
        <div className="max-w-[1100px] mx-auto mt-10 pt-6 border-t border-border">
          <p className="text-[14px] text-fk-slate leading-relaxed">
            Sources: {SOURCES}. Checked {CHECKED}.
          </p>
          <p className="text-[14px] text-fk-slate leading-relaxed mt-3">
            Notes: {NOTES}
          </p>
        </div>
      </div>
    </section>
  );
};

export default GovernmentFinance;
