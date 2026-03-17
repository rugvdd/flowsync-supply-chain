import { motion } from "framer-motion";
import { StatusBadge } from "@/components/StatusBadge";
import { ORDER_PLANNING_DATA } from "@/data/mockData";
import { AlertTriangle, CheckCircle, Clock, XCircle, TrendingDown, TrendingUp, Zap } from "lucide-react";

const statusIcons: Record<string, any> = {
  Available:    CheckCircle,
  Shortage:     XCircle,
  "Coming Soon": Clock,
  Delayed:      AlertTriangle,
};

const PRIORITY_COLOR: Record<string, string> = {
  Critical: "bg-red-500/15 text-red-400 border border-red-500/30",
  High:     "bg-orange-500/15 text-orange-400 border border-orange-500/30",
  Medium:   "bg-yellow-500/15 text-yellow-400 border border-yellow-500/30",
  Low:      "bg-secondary text-muted-foreground",
};

export default function OrderPlanning() {
  const shortageCount  = ORDER_PLANNING_DATA.filter((o) => o.status === "Shortage").length;
  const availableCount = ORDER_PLANNING_DATA.filter((o) => o.status === "Available").length;
  const comingSoonCount = ORDER_PLANNING_DATA.filter((o) => o.status === "Coming Soon").length;

  // Total shortage value (parts × unit_cost not available on frontend, so show unit shortage qty)
  const totalShortageQty = ORDER_PLANNING_DATA.reduce((acc, o) => acc + o.shortage, 0);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <h1 className="text-xl font-bold">Order Planning</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Orders",       value: ORDER_PLANNING_DATA.length, color: "text-primary",     icon: Zap },
          { label: "Fully Available",    value: availableCount,             color: "text-green-400",   icon: CheckCircle },
          { label: "Coming Soon (PO)",   value: comingSoonCount,            color: "text-yellow-400",  icon: TrendingUp },
          { label: "Shortage Orders",    value: shortageCount,              color: "text-destructive",  icon: TrendingDown },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="glass-surface inner-glow p-4 flex items-center gap-4"
          >
            <s.icon size={24} className={s.color} />
            <div>
              <span className={`text-3xl font-bold tabular-nums ${s.color}`}>{s.value}</span>
              <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Total shortage callout */}
      {totalShortageQty > 0 && (
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-surface inner-glow p-4 flex items-center gap-3 border-l-4 border-destructive"
        >
          <AlertTriangle size={18} className="text-destructive flex-shrink-0" />
          <p className="text-sm">
            <span className="font-bold text-destructive">{totalShortageQty.toLocaleString()} units</span>
            {" "}total shortage across {shortageCount} orders. Purchase orders or expediting required.
          </p>
        </motion.div>
      )}

      {/* Planning Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="glass-surface inner-glow overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-muted-foreground border-b border-border text-xs uppercase tracking-wide">
                <th className="px-5 py-3 font-medium">Order ID</th>
                <th className="px-5 py-3 font-medium">Product</th>
                <th className="px-5 py-3 font-medium">BOM Parts</th>
                <th className="px-5 py-3 font-medium text-right">Required</th>
                <th className="px-5 py-3 font-medium text-right">On-Hand</th>
                <th className="px-5 py-3 font-medium text-right">Shortage</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Priority</th>
                <th className="px-5 py-3 font-medium">Expected Delivery</th>
                <th className="px-5 py-3 font-medium">Due Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {ORDER_PLANNING_DATA.map((order, i) => {
                const Icon = statusIcons[order.status] || Clock;
                const isShortage = order.shortage > 0;
                return (
                  <motion.tr
                    key={order.orderId}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 + i * 0.04 }}
                    className={`hover:bg-secondary/30 transition-colors ${
                      order.status === "Shortage" ? "bg-destructive/5" : ""
                    }`}
                  >
                    <td className="px-5 py-4 font-mono text-xs whitespace-nowrap">{order.orderId}</td>
                    <td className="px-5 py-4 text-xs max-w-[160px] truncate" title={order.product}>{order.product}</td>
                    <td className="px-5 py-4 text-xs text-muted-foreground">{order.parts}</td>
                    <td className="px-5 py-4 tabular-nums text-right">{order.requiredQty.toLocaleString()}</td>
                    <td className="px-5 py-4 tabular-nums text-right">{order.availableQty.toLocaleString()}</td>
                    <td className={`px-5 py-4 tabular-nums font-medium text-right ${
                      isShortage ? "text-destructive" : "text-green-400"
                    }`}>
                      {isShortage ? `-${order.shortage.toLocaleString()}` : "—"}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5">
                        <Icon size={13} className={
                          order.status === "Available"    ? "text-green-400"  :
                          order.status === "Shortage"     ? "text-destructive" :
                          order.status === "Coming Soon"  ? "text-yellow-400" : "text-orange-400"
                        } />
                        <StatusBadge status={order.status} />
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${PRIORITY_COLOR[order.priority] ?? ""}`}>
                        {order.priority}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-muted-foreground tabular-nums text-xs">{order.expectedDelivery}</td>
                    <td className="px-5 py-4 text-muted-foreground tabular-nums text-xs">{order.delivery}</td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Legend */}
      <div className="flex flex-wrap gap-6 text-xs text-muted-foreground">
        <span><strong className="text-foreground">On-Hand</strong> = Stock in warehouse</span>
        <span><strong className="text-foreground">Shortage</strong> = Required − On-Hand (negative = deficit)</span>
        <span><strong className="text-foreground">Expected Delivery</strong> = Order date + max lead time of BOM parts</span>
      </div>
    </motion.div>
  );
}
