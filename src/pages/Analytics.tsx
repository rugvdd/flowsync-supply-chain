import { motion } from "framer-motion";
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  PieChart, Pie, Cell,
} from "recharts";
import {
  DEMAND_SUPPLY_DATA,
  LEAD_TIME_DATA,
  SUPPLIER_PERFORMANCE,
  TOP_PARTS,
  SHORTAGE_PARTS,
  INVENTORY_STATUS_SUMMARY,
} from "@/data/mockData";

// ── shared tooltip ────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload) return null;
  return (
    <div className="glass-surface inner-glow p-3 text-xs">
      <p className="text-muted-foreground mb-1">{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} style={{ color: p.color }}>
          {p.name}: <span className="font-semibold tabular-nums">{p.value?.toLocaleString()}</span>
        </p>
      ))}
    </div>
  );
};

const ChartCard = ({ title, subtitle, children, delay = 0, className = "" }: any) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className={`glass-surface inner-glow p-6 ${className}`}
  >
    <div className="mb-5">
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
    </div>
    <div className="h-[260px] w-full">{children}</div>
  </motion.div>
);

// Pie colours
const PIE_COLORS = ["hsl(142.1 70.6% 45.3%)", "hsl(47.9 95.8% 53.1%)", "hsl(0 84.2% 60.2%)"];

export default function Analytics() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h1 className="text-xl font-bold">Analytics</h1>
        <p className="text-sm text-muted-foreground mt-1">Real-time supply chain insights computed from inventory &amp; BOM data</p>
      </div>

      {/* Row 1 – Demand vs Supply  |  Inventory Status Pie */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ChartCard
          title="Demand vs Supply (Monthly)"
          subtitle="Units required vs units available per month"
          delay={0.1}
          className="lg:col-span-2"
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={DEMAND_SUPPLY_DATA}>
              <defs>
                <linearGradient id="aDemand" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="hsl(217.2 91.2% 59.8%)" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="hsl(217.2 91.2% 59.8%)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="aSupply" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="hsl(142.1 70.6% 45.3%)" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="hsl(142.1 70.6% 45.3%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(240 3.7% 15.9%)" vertical={false} />
              <XAxis dataKey="name" stroke="hsl(240 5% 64.9%)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(240 5% 64.9%)" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="demand" stroke="hsl(217.2 91.2% 59.8%)" fill="url(#aDemand)" strokeWidth={2} name="Demand" />
              <Area type="monotone" dataKey="supply" stroke="hsl(142.1 70.6% 45.3%)" fill="url(#aSupply)" strokeWidth={2} name="Supply" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Inventory Status Pie */}
        <ChartCard
          title="Inventory Status Summary"
          subtitle="Count of parts by availability status"
          delay={0.15}
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={INVENTORY_STATUS_SUMMARY}
                cx="50%" cy="50%"
                innerRadius={60} outerRadius={90}
                paddingAngle={4}
                dataKey="count"
                nameKey="name"
                label={({ name, pct }) => `${name} ${pct}%`}
                labelLine={false}
                fontSize={11}
              >
                {INVENTORY_STATUS_SUMMARY.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i]} />
                ))}
              </Pie>
              <Tooltip formatter={(v: any, name: any) => [`${v} parts`, name]} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Row 2 – Top 5 Parts  |  Lead Time by Supplier */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Top 5 Most-Used Parts"
          subtitle="By total required quantity across all orders (BOM)"
          delay={0.2}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={TOP_PARTS} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(240 3.7% 15.9%)" horizontal={false} />
              <XAxis type="number" stroke="hsl(240 5% 64.9%)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis dataKey="partCode" type="category" stroke="hsl(240 5% 64.9%)" fontSize={11} tickLine={false} axisLine={false} width={55} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="totalDemand" fill="hsl(217.2 91.2% 59.8%)" radius={[0, 4, 4, 0]} name="Total Demand" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Average Lead Time by Supplier (days)"
          subtitle="Longer bars = more procurement risk"
          delay={0.25}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={LEAD_TIME_DATA} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(240 3.7% 15.9%)" horizontal={false} />
              <XAxis type="number" stroke="hsl(240 5% 64.9%)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis dataKey="supplier" type="category" stroke="hsl(240 5% 64.9%)" fontSize={11} tickLine={false} axisLine={false} width={72} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="avgLeadTime" fill="hsl(47.9 95.8% 53.1%)" radius={[0, 4, 4, 0]} name="Avg Lead Time (d)" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Row 3 – Supplier On-Time %  |  Supplier Radar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Supplier On-Time Delivery %"
          subtitle="Higher = more reliable supplier"
          delay={0.3}
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={LEAD_TIME_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(240 3.7% 15.9%)" vertical={false} />
              <XAxis dataKey="supplier" stroke="hsl(240 5% 64.9%)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(240 5% 64.9%)" fontSize={11} tickLine={false} axisLine={false} domain={[60, 100]} />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone" dataKey="onTime"
                stroke="hsl(142.1 70.6% 45.3%)" strokeWidth={2}
                dot={{ fill: "hsl(142.1 70.6% 45.3%)", r: 4 }}
                name="On-Time %"
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Supplier Performance Score (Radar)"
          subtitle="Based on on-time delivery rate per supplier"
          delay={0.35}
        >
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={SUPPLIER_PERFORMANCE}>
              <PolarGrid stroke="hsl(240 3.7% 15.9%)" />
              <PolarAngleAxis dataKey="name" stroke="hsl(240 5% 64.9%)" fontSize={11} />
              <PolarRadiusAxis stroke="hsl(240 5% 64.9%)" fontSize={10} domain={[0, 100]} />
              <Radar name="Score" dataKey="score" stroke="hsl(217.2 91.2% 59.8%)" fill="hsl(217.2 91.2% 59.8%)" fillOpacity={0.25} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Row 4 – Parts with Highest Shortages (table) */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="glass-surface inner-glow overflow-hidden"
      >
        <div className="p-5 border-b border-border">
          <h3 className="text-sm font-semibold">Parts with Highest Shortages</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Shortage = reorder level − on-hand quantity. PO = purchase order in transit.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-muted-foreground border-b border-border text-xs uppercase tracking-wide">
                <th className="px-6 py-3 font-medium">Part Code</th>
                <th className="px-6 py-3 font-medium">Description</th>
                <th className="px-6 py-3 font-medium text-right">On-Hand</th>
                <th className="px-6 py-3 font-medium text-right">PO Qty</th>
                <th className="px-6 py-3 font-medium text-right">Shortage</th>
                <th className="px-6 py-3 font-medium">Risk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {SHORTAGE_PARTS.map((p, i) => {
                const covered = p.onHand + p.po >= p.onHand + p.shortage;
                return (
                  <motion.tr
                    key={p.partCode}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 + i * 0.04 }}
                    className="hover:bg-secondary/30 transition-colors"
                  >
                    <td className="px-6 py-3 font-mono text-xs">{p.partCode}</td>
                    <td className="px-6 py-3 text-xs text-muted-foreground">{p.desc}</td>
                    <td className="px-6 py-3 tabular-nums text-right">{p.onHand.toLocaleString()}</td>
                    <td className="px-6 py-3 tabular-nums text-right text-yellow-400">{p.po > 0 ? p.po.toLocaleString() : "—"}</td>
                    <td className="px-6 py-3 tabular-nums font-bold text-right text-destructive">
                      -{p.shortage.toLocaleString()}
                    </td>
                    <td className="px-6 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        covered
                          ? "bg-yellow-500/15 text-yellow-400 border border-yellow-500/30"
                          : "bg-red-500/15 text-red-400 border border-red-500/30"
                      }`}>
                        {covered ? "PO Covers" : "At Risk"}
                      </span>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </motion.div>
    </motion.div>
  );
}
