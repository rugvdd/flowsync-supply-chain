# FlowSync – Supply Chain Planning & Scheduling System

A modern, real-time supply chain planning dashboard built with React, TypeScript, and Vite.
Just click on the link and get access to the project - https://flowsync-supply-chain-yjmi.vercel.app/
## Features

- **Dashboard** – KPI cards, demand vs supply charts, inventory health donut, parts below reorder level
- **Inventory (Item Master)** – 30 parts with live status, cost, lead time, supplier info
- **Order Planning** – Full BOM analysis: `available = on_hand - required`, shortage detection, expected delivery = `order_date + lead_time`
- **Analytics** – 6 charts: Demand/Supply trend, Top 5 parts, Lead time per supplier, On-time %, Supplier radar, Shortage table

## Tech Stack

- React 18 + TypeScript + Vite 8
- Tailwind CSS + shadcn/ui components
- Recharts (charts) + Framer Motion (animations)
- MySQL (backend database — schema in `/database`)

## Database

All SQL files are in the `/database` folder:

| File | Purpose |
|---|---|
| `supply_chain_schema.sql` | Base schema + 127 rows of seed data (run first) |
| `supply_chain_advanced.sql` | Analytics queries + enterprise tables (run second) |
| `add_new_order.sql` | Template to insert new orders |

## Getting Started

```bash
npm install --legacy-peer-deps
npm run dev
```

Open [http://localhost:8080](http://localhost:8080)

## Deployment

Deployed on Vercel. Build command: `npm run build` | Output: `dist`
