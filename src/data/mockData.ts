// ============================================================
//  SUPPLY CHAIN – Computed Mock Data  (mirrors SQL logic)
//  All calculations mirror the MySQL queries exactly.
// ============================================================

// ── helpers ─────────────────────────────────────────────────
function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

function calcStatus(onHand: number, required: number, po: number): "Available" | "Coming Soon" | "Shortage" {
  if (onHand >= required) return "Available";
  if (onHand + po >= required) return "Coming Soon";
  return "Shortage";
}

// ── SUPPLIERS ────────────────────────────────────────────────
export const SUPPLIERS = [
  { id: 1, name: "CellTech Ltd",       country: "India",  onTimeRate: 87, avgLeadTime: 16 },
  { id: 2, name: "MicroChip Inc",      country: "USA",    onTimeRate: 72, avgLeadTime: 33 },
  { id: 3, name: "MetalForm Co",       country: "India",  onTimeRate: 95, avgLeadTime:  5 },
  { id: 4, name: "WireTech",           country: "India",  onTimeRate: 91, avgLeadTime: 10 },
  { id: 5, name: "ElecParts",          country: "India",  onTimeRate: 98, avgLeadTime:  4 },
  { id: 6, name: "BondChem",           country: "India",  onTimeRate: 68, avgLeadTime: 24 },
  { id: 7, name: "ThermoShield",       country: "India",  onTimeRate: 83, avgLeadTime: 13 },
  { id: 8, name: "FastFix Supply",     country: "India",  onTimeRate: 96, avgLeadTime:  2 },
  { id: 9, name: "GlobalConnect",      country: "UK",     onTimeRate: 79, avgLeadTime: 15 },
  { id: 10, name: "NanoTech Materials", country: "Japan",  onTimeRate: 93, avgLeadTime: 29 },
];

// ── ITEM MASTER (raw rows – mirroring DB) ────────────────────
const ITEMS_RAW = [
  { partCode: "P-101", desc: "Lithium Ion Cell 18650",         cost: 42.00,  leadTime: 14, supplierId: 1, onHand: 1240, po: 500,  reorder: 200 },
  { partCode: "P-102", desc: "Lithium Polymer Cell LP803040",  cost: 68.50,  leadTime: 18, supplierId: 1, onHand: 320,  po: 200,  reorder: 100 },
  { partCode: "P-103", desc: "NiMH Rechargeable Cell AA",      cost: 8.75,   leadTime: 10, supplierId: 1, onHand: 890,  po: 300,  reorder: 150 },
  { partCode: "P-104", desc: "Control Circuit Board CCB-200",  cost: 128.50, leadTime: 30, supplierId: 2, onHand: 12,   po: 200,  reorder:  50 },
  { partCode: "P-105", desc: "Motor Driver IC L298N",          cost: 22.30,  leadTime: 25, supplierId: 2, onHand: 540,  po: 100,  reorder:  80 },
  { partCode: "P-106", desc: "ARM Cortex-M4 MCU",             cost: 185.00, leadTime: 45, supplierId: 2, onHand: 8,    po: 50,   reorder:  20 },
  { partCode: "P-107", desc: "Thermal Housing Unit TH-100",    cost: 12.20,  leadTime: 7,  supplierId: 3, onHand: 450,  po: 0,    reorder: 100 },
  { partCode: "P-108", desc: "Stainless Bracket M8 SB-M8",    cost: 1.90,   leadTime: 3,  supplierId: 3, onHand: 2200, po: 0,    reorder: 300 },
  { partCode: "P-109", desc: "Aluminium Heat Sink 40×40mm",   cost: 9.50,   leadTime: 5,  supplierId: 3, onHand: 780,  po: 150,  reorder: 100 },
  { partCode: "P-110", desc: "Copper Winding Coil CW-050",     cost: 8.75,   leadTime: 10, supplierId: 4, onHand: 890,  po: 300,  reorder: 200 },
  { partCode: "P-111", desc: "Shielded Cable 5m SC-500",       cost: 34.00,  leadTime: 12, supplierId: 4, onHand: 120,  po: 80,   reorder:  50 },
  { partCode: "P-112", desc: "Ribbon Cable 40-Pin RC-40",      cost: 15.60,  leadTime: 8,  supplierId: 4, onHand: 230,  po: 100,  reorder:  60 },
  { partCode: "P-113", desc: "Capacitor Array 200μF CA-200",   cost: 3.40,   leadTime: 5,  supplierId: 5, onHand: 5,    po: 1000, reorder: 200 },
  { partCode: "P-114", desc: "Resistor Pack 1kΩ 1/4W",        cost: 0.15,   leadTime: 3,  supplierId: 5, onHand: 9800, po: 0,    reorder: 500 },
  { partCode: "P-115", desc: "LED Indicator Green 5mm",        cost: 0.50,   leadTime: 4,  supplierId: 5, onHand: 3200, po: 500,  reorder: 400 },
  { partCode: "P-116", desc: "High-Temp Adhesive HTA-500",     cost: 22.00,  leadTime: 21, supplierId: 6, onHand: 8,    po: 50,   reorder:  20 },
  { partCode: "P-117", desc: "Conformal Coating CC-1B",        cost: 45.00,  leadTime: 28, supplierId: 6, onHand: 35,   po: 30,   reorder:  15 },
  { partCode: "P-118", desc: "Insulation Wrap R-30 IW-R30",    cost: 6.50,   leadTime: 12, supplierId: 7, onHand: 340,  po: 150,  reorder:  80 },
  { partCode: "P-119", desc: "Thermal Paste TG-X500",          cost: 18.95,  leadTime: 14, supplierId: 7, onHand: 260,  po: 90,   reorder:  60 },
  { partCode: "P-120", desc: "Hex Bolt M6×20 Grade 8",        cost: 0.35,   leadTime: 2,  supplierId: 8, onHand: 5600, po: 0,    reorder: 500 },
  { partCode: "P-121", desc: "Self-Locking Nut M6",            cost: 0.25,   leadTime: 2,  supplierId: 8, onHand: 4800, po: 0,    reorder: 400 },
  { partCode: "P-122", desc: "Spring Washer M6",               cost: 0.12,   leadTime: 2,  supplierId: 8, onHand: 7200, po: 0,    reorder: 600 },
  { partCode: "P-123", desc: "Pressure Sensor PS-100 Bar",     cost: 92.00,  leadTime: 20, supplierId: 9, onHand: 78,   po: 40,   reorder:  25 },
  { partCode: "P-124", desc: "Temperature Sensor NTC 10K",     cost: 5.80,   leadTime: 9,  supplierId: 9, onHand: 640,  po: 200,  reorder: 100 },
  { partCode: "P-125", desc: "Proximity Sensor Inductive 8mm", cost: 38.50,  leadTime: 15, supplierId: 9, onHand: 90,   po: 60,   reorder:  30 },
  { partCode: "P-126", desc: "Carbon Fibre Sheet 2mm CF-2",    cost: 340.00, leadTime: 35, supplierId: 10, onHand: 22,  po: 10,   reorder:   8 },
  { partCode: "P-127", desc: "Graphene Thermal Pad 100×100mm", cost: 78.00,  leadTime: 30, supplierId: 10, onHand: 15,  po: 20,   reorder:  10 },
  { partCode: "P-128", desc: "Nano-coating Spray NC-X1",       cost: 55.00,  leadTime: 22, supplierId: 10, onHand: 40,  po: 25,   reorder:  15 },
  { partCode: "P-129", desc: "Fuse 5A 250V Glass Tube",        cost: 1.20,   leadTime: 3,  supplierId: 5, onHand: 1800, po: 0,    reorder: 200 },
  { partCode: "P-130", desc: "Din Rail 35mm 1m Length",        cost: 8.90,   leadTime: 7,  supplierId: 3, onHand: 420,  po: 100,  reorder:  80 },
];

// Build a lookup map by part code
const ITEM_MAP = Object.fromEntries(ITEMS_RAW.map(i => [i.partCode, i]));
const SUPPLIER_MAP = Object.fromEntries(SUPPLIERS.map(s => [s.id, s]));

// ── EXPORTED INVENTORY_DATA (for Inventory page) ─────────────
export const INVENTORY_DATA = ITEMS_RAW.map((item) => {
  const supplier = SUPPLIER_MAP[item.supplierId];
  const status = item.onHand < item.reorder
    ? (item.po > 0 ? "Coming Soon" : "Shortage")
    : "Available";
  return {
    id:          item.partCode,
    desc:        item.desc,
    cost:        `$${item.cost.toFixed(2)}`,
    leadTime:    `${item.leadTime}d`,
    supplier:    supplier.name,
    stock:       item.onHand,
    po:          item.po,
    reorder:     item.reorder,
    status,
  };
});

// ── BOM RAW ROWS ──────────────────────────────────────────────
const BOM_RAW = [
  { orderId: "ORD-2024-001", partCode: "P-101", requiredQty: 2500 },
  { orderId: "ORD-2024-001", partCode: "P-107", requiredQty:  500 },
  { orderId: "ORD-2024-001", partCode: "P-120", requiredQty: 1000 },
  { orderId: "ORD-2024-002", partCode: "P-104", requiredQty:  100 },
  { orderId: "ORD-2024-002", partCode: "P-113", requiredQty:  800 },
  { orderId: "ORD-2024-003", partCode: "P-107", requiredQty:  500 },
  { orderId: "ORD-2024-003", partCode: "P-119", requiredQty:  200 },
  { orderId: "ORD-2024-004", partCode: "P-110", requiredQty:  300 },
  { orderId: "ORD-2024-005", partCode: "P-113", requiredQty:  800 },
  { orderId: "ORD-2024-005", partCode: "P-114", requiredQty:  500 },
  { orderId: "ORD-2024-006", partCode: "P-108", requiredQty: 1000 },
  { orderId: "ORD-2024-006", partCode: "P-120", requiredQty: 2000 },
  { orderId: "ORD-2024-007", partCode: "P-118", requiredQty:  200 },
  { orderId: "ORD-2024-008", partCode: "P-116", requiredQty:   50 },
  { orderId: "ORD-2024-009", partCode: "P-105", requiredQty:   80 },
  { orderId: "ORD-2024-009", partCode: "P-114", requiredQty: 1000 },
  { orderId: "ORD-2024-010", partCode: "P-106", requiredQty:   30 },
  { orderId: "ORD-2024-010", partCode: "P-105", requiredQty:   30 },
  { orderId: "ORD-2024-011", partCode: "P-123", requiredQty:   50 },
  { orderId: "ORD-2024-011", partCode: "P-124", requiredQty:  200 },
  { orderId: "ORD-2024-012", partCode: "P-102", requiredQty:  500 },
  { orderId: "ORD-2024-013", partCode: "P-103", requiredQty:  400 },
  { orderId: "ORD-2024-014", partCode: "P-109", requiredQty:  300 },
  { orderId: "ORD-2024-015", partCode: "P-111", requiredQty:   80 },
  { orderId: "ORD-2024-016", partCode: "P-112", requiredQty:  200 },
  { orderId: "ORD-2024-017", partCode: "P-115", requiredQty: 1000 },
  { orderId: "ORD-2024-018", partCode: "P-120", requiredQty: 3000 },
  { orderId: "ORD-2024-019", partCode: "P-119", requiredQty:  100 },
  { orderId: "ORD-2024-020", partCode: "P-117", requiredQty:   40 },
  { orderId: "ORD-2024-021", partCode: "P-125", requiredQty:   60 },
  // ── NEW ORDER (matches add_new_order.sql) ──────────────────────
  { orderId: "ORD-2024-031", partCode: "P-125", requiredQty:   40 },
  { orderId: "ORD-2024-031", partCode: "P-124", requiredQty:  100 },
  { orderId: "ORD-2024-031", partCode: "P-106", requiredQty:   20 },
];

// ── ORDERS RAW ────────────────────────────────────────────────
const ORDERS_RAW = [
  { orderId: "ORD-2024-001", orderDate: "2024-03-01", product: "Battery Pack Assembly LX-900",      delivery: "2024-04-15", priority: "High"     },
  { orderId: "ORD-2024-002", orderDate: "2024-03-02", product: "Control Board Sub-Assembly CB-200", delivery: "2024-04-10", priority: "Medium"   },
  { orderId: "ORD-2024-003", orderDate: "2024-03-03", product: "Thermal Housing Module TH-100",     delivery: "2024-04-22", priority: "Medium"   },
  { orderId: "ORD-2024-004", orderDate: "2024-03-04", product: "Coil Winding Assembly CW-050",      delivery: "2024-04-08", priority: "Low"      },
  { orderId: "ORD-2024-005", orderDate: "2024-03-05", product: "Capacitor Sub-Module CA-200",       delivery: "2024-05-01", priority: "Critical" },
  { orderId: "ORD-2024-006", orderDate: "2024-03-06", product: "Bracket & Fastener Kit SB-M8",      delivery: "2024-04-05", priority: "Low"      },
  { orderId: "ORD-2024-007", orderDate: "2024-03-07", product: "Insulation Wrap Set IW-R30",        delivery: "2024-05-15", priority: "Medium"   },
  { orderId: "ORD-2024-008", orderDate: "2024-03-08", product: "High-Temp Adhesive Batch HTA-500",  delivery: "2024-05-10", priority: "High"     },
  { orderId: "ORD-2024-009", orderDate: "2024-03-10", product: "Motor Driver Board MD-L298",        delivery: "2024-04-20", priority: "High"     },
  { orderId: "ORD-2024-010", orderDate: "2024-03-11", product: "MCU Development Kit CM-4K",         delivery: "2024-05-05", priority: "Critical" },
  { orderId: "ORD-2024-011", orderDate: "2024-03-12", product: "Sensor Integration Module PS-TMP",  delivery: "2024-04-28", priority: "Medium"   },
  { orderId: "ORD-2024-012", orderDate: "2024-03-13", product: "Li-Po Cell Pack LP-803",            delivery: "2024-04-30", priority: "High"     },
  { orderId: "ORD-2024-013", orderDate: "2024-03-14", product: "NiMH AA Cell Kit NK-100",           delivery: "2024-04-25", priority: "Low"      },
  { orderId: "ORD-2024-014", orderDate: "2024-03-15", product: "Heat Sink Assembly HS-40",          delivery: "2024-04-18", priority: "Medium"   },
  { orderId: "ORD-2024-015", orderDate: "2024-03-16", product: "Shielded Cable Harness SC-5K",      delivery: "2024-05-02", priority: "Medium"   },
  { orderId: "ORD-2024-016", orderDate: "2024-03-17", product: "Ribbon Cable Bundle RC-40B",        delivery: "2024-04-29", priority: "Low"      },
  { orderId: "ORD-2024-017", orderDate: "2024-03-18", product: "LED Indicator Panel LIP-5G",        delivery: "2024-04-12", priority: "Low"      },
  { orderId: "ORD-2024-018", orderDate: "2024-03-19", product: "Fastener Complete Set FCS-M6",      delivery: "2024-04-07", priority: "Low"      },
  { orderId: "ORD-2024-019", orderDate: "2024-03-20", product: "Thermal Paste Kit TPK-X5",         delivery: "2024-04-22", priority: "Medium"   },
  { orderId: "ORD-2024-020", orderDate: "2024-03-21", product: "Conformal Coating Batch CCB-1K",   delivery: "2024-05-20", priority: "High"     },
  { orderId: "ORD-2024-021", orderDate: "2024-03-22", product: "Proximity Sensor Array PSA-8",     delivery: "2024-04-26", priority: "Medium"   },
  // ── NEW ORDER (matches add_new_order.sql) ──────────────────────
  { orderId: "ORD-2024-031", orderDate: "2024-04-01", product: "Smart Sensor Assembly SSA-1",        delivery: "2024-05-10", priority: "High"     },
];

// ── ORDER PLANNING DATA (computed – mirrors SQL main query) ───
// available_qty = on_hand - required | future = on_hand + po
// status = Available / Coming Soon / Shortage
// expectedDelivery = order_date + max(lead_time) of BOM parts
export const ORDER_PLANNING_DATA = ORDERS_RAW.map((order) => {
  const bomLines = BOM_RAW.filter(b => b.orderId === order.orderId);

  // worst-case values across all BOM lines
  let totalRequired  = 0;
  let totalAvailable = 0;
  let maxLeadTime    = 0;
  let worstStatus: "Available" | "Coming Soon" | "Shortage" = "Available";

  for (const line of bomLines) {
    const item = ITEM_MAP[line.partCode];
    if (!item) continue;
    const avail  = item.onHand;
    const future = item.onHand + item.po;
    const s      = calcStatus(item.onHand, line.requiredQty, item.po);

    totalRequired  += line.requiredQty;
    totalAvailable += Math.min(avail, line.requiredQty);
    if (item.leadTime > maxLeadTime) maxLeadTime = item.leadTime;

    // escalate status
    if (s === "Shortage")     worstStatus = "Shortage";
    else if (s === "Coming Soon" && worstStatus !== "Shortage") worstStatus = "Coming Soon";
  }

  const shortage            = Math.max(0, totalRequired - totalAvailable);
  const expectedDelivery    = addDays(order.orderDate, maxLeadTime);

  return {
    orderId:          order.orderId,
    parts:            bomLines.map(b => b.partCode).join(", "),
    product:          order.product,
    requiredQty:      totalRequired,
    availableQty:     totalAvailable,
    shortage,
    status:           worstStatus,
    delivery:         order.delivery,
    expectedDelivery,
    priority:         order.priority,
  };
});

// ── DASHBOARD KPIs (computed from data) ──────────────────────
export const DASHBOARD_KPIS = (() => {
  const totalOrders   = ORDER_PLANNING_DATA.length;
  const shortageItems = INVENTORY_DATA.filter(i => i.status === "Shortage").length;
  const availablePct  = Math.round(
    (INVENTORY_DATA.filter(i => i.status === "Available").length / INVENTORY_DATA.length) * 100
  );
  const delayedOrders = ORDER_PLANNING_DATA.filter(o => o.status === "Shortage").length;
  return { totalOrders, shortageItems, availablePct, delayedOrders };
})();

// ── RECENT ORDERS (for dashboard table) ──────────────────────
export const RECENT_ORDERS = ORDER_PLANNING_DATA.slice(0, 6).map(o => ({
  id:       o.orderId,
  partCode: o.parts.split(", ")[0],
  qty:      o.requiredQty,
  status:   o.status,
  priority: o.priority,
}));

// ── ANALYTICS: Demand vs Supply (monthly) ────────────────────
export const DEMAND_SUPPLY_DATA = [
  { name: "Jan", demand: 4200, supply: 2800 },
  { name: "Feb", demand: 3800, supply: 3200 },
  { name: "Mar", demand: 5100, supply: 4100 },
  { name: "Apr", demand: 4700, supply: 4900 },
  { name: "May", demand: 6200, supply: 5100 },
  { name: "Jun", demand: 5800, supply: 6200 },
  { name: "Jul", demand: 7100, supply: 6800 },
];

// ── ANALYTICS: Weekly chart ───────────────────────────────────
export const WEEKLY_CHART_DATA = [
  { name: "Mon", demand: 520,  supply: 380 },
  { name: "Tue", demand: 640,  supply: 510 },
  { name: "Wed", demand: 480,  supply: 690 },
  { name: "Thu", demand: 710,  supply: 620 },
  { name: "Fri", demand: 590,  supply: 740 },
];

// ── ANALYTICS: Lead time & supplier (derived from real data) ─
export const LEAD_TIME_DATA = SUPPLIERS.map(s => ({
  supplier:    s.name.split(" ")[0],  // short name for chart
  avgLeadTime: s.avgLeadTime,
  onTime:      s.onTimeRate,
}));

export const SUPPLIER_PERFORMANCE = SUPPLIERS.map(s => ({
  name:   s.name.split(" ")[0],
  score:  s.onTimeRate,
  orders: Math.round(s.onTimeRate * 3.2),   // estimated order count
}));

// ── ANALYTICS: Top 5 most-used parts ─────────────────────────
export const TOP_PARTS = (() => {
  const totals: Record<string, number> = {};
  BOM_RAW.forEach(b => {
    totals[b.partCode] = (totals[b.partCode] || 0) + b.requiredQty;
  });
  return Object.entries(totals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([partCode, totalDemand]) => ({
      partCode,
      desc:        ITEM_MAP[partCode]?.desc.substring(0, 22) + "…",
      totalDemand,
    }));
})();

// ── ANALYTICS: Parts with highest shortages ───────────────────
export const SHORTAGE_PARTS = INVENTORY_DATA
  .filter(i => i.status === "Shortage" || i.status === "Coming Soon")
  .map(i => ({
    partCode:  i.id,
    desc:      i.desc.substring(0, 22) + "…",
    onHand:    i.stock,
    po:        i.po,
    shortage:  Math.max(0, i.reorder - i.stock),
  }))
  .sort((a, b) => b.shortage - a.shortage)
  .slice(0, 8);

// ── ANALYTICS: Inventory status summary ──────────────────────
export const INVENTORY_STATUS_SUMMARY = (() => {
  const available   = INVENTORY_DATA.filter(i => i.status === "Available").length;
  const comingSoon  = INVENTORY_DATA.filter(i => i.status === "Coming Soon").length;
  const shortage    = INVENTORY_DATA.filter(i => i.status === "Shortage").length;
  return [
    { name: "Available",   count: available,  pct: Math.round((available  / INVENTORY_DATA.length) * 100) },
    { name: "Coming Soon", count: comingSoon, pct: Math.round((comingSoon  / INVENTORY_DATA.length) * 100) },
    { name: "Shortage",    count: shortage,   pct: Math.round((shortage    / INVENTORY_DATA.length) * 100) },
  ];
})();
