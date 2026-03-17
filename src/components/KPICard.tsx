import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";

interface KPICardProps {
  label: string;
  value: string;
  change: string;
  icon: LucideIcon;
  iconColor?: string;
  index?: number;
}

export function KPICard({ label, value, change, icon: Icon, iconColor, index = 0 }: KPICardProps) {
  const isNegative = change.startsWith("-") || change.includes("Shortage");

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
      className="glass-surface inner-glow p-5 group hover:border-muted-foreground/20 transition-all duration-200"
    >
      <div className="flex justify-between items-start mb-4">
        <div className="p-2 bg-secondary rounded-lg group-hover:bg-primary/10 transition-colors">
          <Icon size={20} className={iconColor || "text-primary"} />
        </div>
        <span className={`text-[10px] font-bold uppercase tracking-widest ${isNegative ? "text-destructive" : "text-success"}`}>
          {change}
        </span>
      </div>
      <div className="text-2xl font-bold tracking-tight tabular-nums">{value}</div>
      <div className="text-xs text-muted-foreground mt-1">{label}</div>
    </motion.div>
  );
}
