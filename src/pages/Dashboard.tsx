import { motion } from "framer-motion";
import {
  ListChecks, CheckCircle2, AlertCircle, Clock,
  TrendingDown, TrendingUp,
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from "recharts";
import { KPICard } from "@/components/KPICard";
import { StatusBadge } from "@/components/StatusBadge";
import {
  WEEKLY_CHART_DATA,
  RECENT_ORDERS,
  DASHBOARD_KPIS,
  INVENTORY_DATA,
  INVENTORY_STATUS_SUMMARY,
  TOP_PARTS,
} from "@/data/mockData";

// ── tooltip ──────────────────────────────────────────────────
const Tip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-surface inner-glow p-3 text-xs rounded-lg border border-border">
      <p className="text-muted-foreground mb-1 font-medium">{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} style={{ color: p.color }}>
          {p.name}: <span className="font-bold tabular-nums">{p.value?.toLocaleString()}</span>
        </p>
      ))}
    </div>
  );
};

// Pie colours
const PIE_COLORS = ["hsl(142.1 70.6% 45.3%)", "hsl(47.9 95.8% 53.1%)", "hsl(0 84.2% 60.2%)"];

// ── reorder alert items ───────────────────────────────────────
const REORDER_ITEMS = INVENTORY_DATA
  .filter(i => i.stock < i.reorder)
  .sort((a, b) => (a.stock / a.reorder) - (b.stock / b.reorder))
  .slice(0, 6);

const PRIORITY_COLOR: Record<string, string> = {
  Critical: "text-red-400",
  High:     "text-orange-400",
  Medium:   "text-yellow-400",
  Low:      "text-muted-foreground",
};

export default function Dashboard() {
  // KPIs: shortage items = all parts where stock < reorder level
  const shortageItemsCount = INVENTORY_DATA.filter(i => i.stock < i.reorder).length;

  const KPIs = [
    { label: "Total Orders",      value: DASHBOARD_KPIS.totalOrders.toString(),  change: "+12%", icon: ListChecks  },
    { label: "Parts Available",   value: `${DASHBOARD_KPIS.availablePct}%`,      change: "+2%",  icon: CheckCircle2 },
    { label: "Below Reorder",     value: shortageItemsCount.toString(),           change: "+3",   icon: AlertCircle, iconColor: "text-destructive" },
    { label: "Shortage Orders",   value: DASHBOARD_KPIS.delayedOrders.toString(),change: "-1",   icon: Clock },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* ── KPI Grid ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {KPIs.map((kpi, i) => (
          <KPICard key={kpi.label} {...kpi} index={i} />
        ))}
      </div>

      {/* ── Row 1: Demand/Supply + Pie ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Area chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 glass-surface inner-glow p-6"
        >
          <h3 className="text-sm font-semibold mb-1">Inventory Levels vs Demand</h3>
          <p className="text-xs text-muted-foreground mb-5">Weekly demand & supply trend (units)</p>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={WEEKLY_CHART_DATA}>
                <defs>
                  <linearGradient id="gDemand" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="hsl(217.2 91.2% 59.8%)" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="hsl(217.2 91.2% 59.8%)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gSupply" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="hsl(142.1 70.6% 45.3%)" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="hsl(142.1 70.6% 45.3%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(240 3.7% 15.9%)" vertical={false} />
                <XAxis dataKey="name" stroke="hsl(240 5% 64.9%)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(240 5% 64.9%)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip content={<Tip />} />
                <Area type="monotone" dataKey="demand" stroke="hsl(217.2 91.2% 59.8%)" fill="url(#gDemand)" strokeWidth={2} name="Demand" />
                <Area type="monotone" dataKey="supply" stroke="hsl(142.1 70.6% 45.3%)"  fill="url(#gSupply)"  strokeWidth={2} name="Supply" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Inventory status donut */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="glass-surface inner-glow p-6"
        >
          <h3 className="text-sm font-semibold mb-1">Inventory Health</h3>
          <p className="text-xs text-muted-foreground mb-4">Parts by stock status</p>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={INVENTORY_STATUS_SUMMARY}
                  cx="50%" cy="50%"
                  innerRadius={52} outerRadius={80}
                  paddingAngle={3}
                  dataKey="count"
                >
                  {INVENTORY_STATUS_SUMMARY.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: any, n: any) => [`${v} parts`, n]} />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: 11 }}
                  formatter={(value, entry: any) =>
                    `${value} (${entry.payload.pct}%)`
                  }
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          {/* stat rows */}
          {INVENTORY_STATUS_SUMMARY.map((s, i) => (
            <div key={s.name} className="flex items-center justify-between mt-2 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full inline-block" style={{ background: PIE_COLORS[i] }} />
                {s.name}
              </span>
              <span className="font-semibold tabular-nums">{s.count} parts</span>
            </div>
          ))}
        </motion.div>
      </div>

      {/* ── Row 2: Top Parts bar + Reorder alerts ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top 5 most-demanded parts */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-surface inner-glow p-6"
        >
          <h3 className="text-sm font-semibold mb-1">Top 5 Most-Demanded Parts</h3>
          <p className="text-xs text-muted-foreground mb-5">Total units required across all BOM orders</p>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={TOP_PARTS} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(240 3.7% 15.9%)" horizontal={false} />
                <XAxis type="number" stroke="hsl(240 5% 64.9%)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis dataKey="partCode" type="category" stroke="hsl(240 5% 64.9%)" fontSize={11} tickLine={false} axisLine={false} width={50} />
                <Tooltip content={<Tip />} />
                <Bar dataKey="totalDemand" fill="hsl(217.2 91.2% 59.8%)" radius={[0, 4, 4, 0]} name="Total Demand" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Parts below reorder level */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="glass-surface inner-glow overflow-hidden"
        >
          <div className="p-5 border-b border-border flex items-center gap-2">
            <AlertCircle size={15} className="text-destructive" />
            <div>
              <h3 className="text-sm font-semibold">Parts Below Reorder Level</h3>
              <p className="text-xs text-muted-foreground">{shortageItemsCount} items need attention</p>
            </div>
          </div>
          <div className="divide-y divide-border">
            {REORDER_ITEMS.map((item) => {
              const pct = Math.round((item.stock / item.reorder) * 100);
              return (
                <div key={item.id} className="px-5 py-3 flex items-center gap-3 hover:bg-secondary/20 transition-colors">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono text-xs text-primary">{item.id}</span>
                      <StatusBadge status={item.status} />
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{item.desc}</p>
                    {/* progress bar */}
                    <div className="mt-1.5 w-full bg-secondary rounded-full h-1.5">
                      <div
                        className={`h-1.5 rounded-full ${pct < 20 ? "bg-destructive" : "bg-yellow-400"}`}
                        style={{ width: `${Math.min(pct, 100)}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] text-muted-foreground mt-0.5">
                      <span>On-hand: <strong className="text-foreground">{item.stock.toLocaleString()}</strong></span>
                      <span>Reorder at: {item.reorder.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* ── Row 3: Recent Orders (NO action column) ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="glass-surface inner-glow overflow-hidden"
      >
        <div className="p-4 border-b border-border flex justify-between items-center">
          <div>
            <h3 className="text-sm font-semibold">Recent Orders</h3>
            <p className="text-xs text-muted-foreground">Latest {RECENT_ORDERS.length} orders with real-time status</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <TrendingUp size={13} className="text-green-400" />
            <span>Available</span>
            <TrendingDown size={13} className="text-destructive ml-2" />
            <span>Shortage</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-muted-foreground border-b border-border text-xs uppercase tracking-wide">
                <th className="px-6 py-3 font-medium">Order ID</th>
                <th className="px-6 py-3 font-medium">Part Code</th>
                <th className="px-6 py-3 font-medium text-right">Qty Required</th>
                <th className="px-6 py-3 font-medium">Priority</th>
                <th className="px-6 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {RECENT_ORDERS.map((order) => (
                <tr
                  key={order.id}
                  className={`hover:bg-secondary/30 transition-colors ${
                    order.status === "Shortage" ? "bg-destructive/5" : ""
                  }`}
                >
                  <td className="px-6 py-4 font-mono text-xs">{order.id}</td>
                  <td className="px-6 py-4 text-muted-foreground text-xs">{order.partCode}</td>
                  <td className="px-6 py-4 tabular-nums text-right">{order.qty.toLocaleString()}</td>
                  <td className={`px-6 py-4 text-xs font-semibold ${PRIORITY_COLOR[order.priority] ?? ""}`}>
                    {order.priority}
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge status={order.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </motion.div>
  );
}
