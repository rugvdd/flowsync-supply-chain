import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Search, ArrowUpDown, Filter } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { INVENTORY_DATA } from "@/data/mockData";

type SortKey = "id" | "desc" | "cost" | "stock" | "status";
type SortDir = "asc" | "desc";

export default function Inventory() {
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("id");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(sortDir === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("asc"); }
  };

  const filtered = useMemo(() => {
    let items = INVENTORY_DATA.filter((item) => {
      const matchSearch = item.id.toLowerCase().includes(search.toLowerCase()) ||
        item.desc.toLowerCase().includes(search.toLowerCase()) ||
        item.supplier.toLowerCase().includes(search.toLowerCase());
      const matchFilter = filterStatus === "all" || item.status === filterStatus;
      return matchSearch && matchFilter;
    });

    items.sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case "id": cmp = a.id.localeCompare(b.id); break;
        case "desc": cmp = a.desc.localeCompare(b.desc); break;
        case "cost": cmp = parseFloat(a.cost.replace("$", "")) - parseFloat(b.cost.replace("$", "")); break;
        case "stock": cmp = a.stock - b.stock; break;
        case "status": cmp = a.status.localeCompare(b.status); break;
      }
      return sortDir === "asc" ? cmp : -cmp;
    });

    return items;
  }, [search, sortKey, sortDir, filterStatus]);

  const SortHeader = ({ label, sortKeyName }: { label: string; sortKeyName: SortKey }) => (
    <th
      className="px-6 py-3 font-medium cursor-pointer hover:text-foreground transition-colors select-none"
      onClick={() => toggleSort(sortKeyName)}
    >
      <span className="flex items-center gap-1">
        {label}
        <ArrowUpDown size={12} className={sortKey === sortKeyName ? "text-primary" : "opacity-30"} />
      </span>
    </th>
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Item Master</h1>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex items-center gap-2 bg-secondary/50 border border-border px-3 py-2 rounded-md flex-1 max-w-md">
          <Search size={16} className="text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search parts, suppliers..."
            className="bg-transparent border-none outline-none text-sm w-full text-foreground placeholder:text-muted-foreground"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-muted-foreground" />
          {["all", "Available", "Shortage"].map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                filterStatus === s ? "bg-primary/10 text-primary border border-primary/20" : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {s === "all" ? "All" : s}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-surface inner-glow overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-muted-foreground border-b border-border">
                <SortHeader label="Part Code" sortKeyName="id" />
                <SortHeader label="Description" sortKeyName="desc" />
                <SortHeader label="Cost" sortKeyName="cost" />
                <th className="px-6 py-3 font-medium">Lead Time</th>
                <th className="px-6 py-3 font-medium">Supplier</th>
                <SortHeader label="On Hand" sortKeyName="stock" />
                <th className="px-6 py-3 font-medium">PO Qty</th>
                <SortHeader label="Status" sortKeyName="status" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((item, i) => {
                const isLow = item.stock < 20;
                return (
                  <motion.tr
                    key={item.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.05 }}
                    className={`hover:bg-secondary/30 transition-colors ${isLow ? "bg-destructive/5" : ""}`}
                  >
                    <td className="px-6 py-4 font-mono text-xs">{item.id}</td>
                    <td className="px-6 py-4">{item.desc}</td>
                    <td className="px-6 py-4 tabular-nums">{item.cost}</td>
                    <td className="px-6 py-4 text-muted-foreground">{item.leadTime}</td>
                    <td className="px-6 py-4 text-muted-foreground">{item.supplier}</td>
                    <td className={`px-6 py-4 tabular-nums font-medium ${isLow ? "text-destructive" : ""}`}>
                      {item.stock.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 tabular-nums">{item.po.toLocaleString()}</td>
                    <td className="px-6 py-4"><StatusBadge status={item.status} /></td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="p-12 text-center text-muted-foreground text-sm">No items match your search.</div>
        )}
      </motion.div>
    </motion.div>
  );
}
