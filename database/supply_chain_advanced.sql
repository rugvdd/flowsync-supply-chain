-- ==============================================================
--  SUPPLY CHAIN PLANNING & SCHEDULING SYSTEM
--  PART 2 – Advanced Analytics Queries + Enterprise Schema
--  MySQL Workbench compatible
--  Version: 2.0   Date: 2026-03-17
-- ==============================================================
-- NOTE: Run supply_chain_schema.sql FIRST to create base tables.
-- ==============================================================

USE supply_chain_db;


-- ##############################################################
-- SECTION A: CORE BUSINESS QUERIES
-- ##############################################################

-- ──────────────────────────────────────────────────────────────
-- Q1. MAIN SUPPLY CHAIN PLANNING QUERY
--     Shows every BOM line with:
--       available_qty     = on_hand - required
--       future_qty        = on_hand + purchase_order_quantity
--       status            = Available / Coming Soon / Shortage
--       expected_delivery = order_date + lead_time_days
-- ──────────────────────────────────────────────────────────────
SELECT
  o.order_id,
  o.order_date,
  o.product_name,
  o.priority,
  b.part_code,
  im.description                                  AS part_description,
  b.required_quantity,
  im.on_hand_quantity                             AS on_hand,
  -- available_qty = on_hand - required (negative means shortage)
  (im.on_hand_quantity - b.required_quantity)     AS available_qty,
  -- future_qty = on_hand + PO (how much we'll have when PO arrives)
  (im.on_hand_quantity + im.purchase_order_quantity) AS future_qty,
  im.purchase_order_quantity                      AS po_qty,
  im.lead_time_days,
  -- status logic
  CASE
    WHEN im.on_hand_quantity >= b.required_quantity
      THEN 'Available'
    WHEN (im.on_hand_quantity + im.purchase_order_quantity) >= b.required_quantity
      THEN 'Coming Soon'
    ELSE 'Shortage'
  END                                             AS supply_status,
  -- shortage amount (0 if enough)
  GREATEST(0, b.required_quantity - im.on_hand_quantity) AS shortage_qty,
  -- expected delivery = order_date + lead_time
  DATE_ADD(o.order_date, INTERVAL im.lead_time_days DAY) AS expected_delivery_date,
  o.delivery_date                                 AS committed_delivery_date,
  s.supplier_name
FROM orders     o
JOIN bom        b  ON o.order_id    = b.order_id
JOIN item_master im ON b.part_code  = im.part_code
JOIN suppliers  s  ON im.supplier_id = s.supplier_id
ORDER BY o.order_date, o.order_id, b.part_code;


-- ──────────────────────────────────────────────────────────────
-- Q2. SHORTAGE-ONLY VIEW (parts where available_qty < 0)
-- ──────────────────────────────────────────────────────────────
SELECT
  o.order_id,
  o.priority,
  b.part_code,
  im.description,
  b.required_quantity,
  im.on_hand_quantity                                             AS on_hand,
  (im.on_hand_quantity - b.required_quantity)                    AS available_qty,
  (im.on_hand_quantity + im.purchase_order_quantity)             AS future_qty,
  GREATEST(0, b.required_quantity - im.on_hand_quantity)         AS shortage_qty,
  CASE
    WHEN (im.on_hand_quantity + im.purchase_order_quantity) >= b.required_quantity
      THEN 'PO Covers Shortage'
    ELSE 'CRITICAL – Action Required'
  END                                                            AS action_needed,
  DATE_ADD(o.order_date, INTERVAL im.lead_time_days DAY)        AS expected_delivery_date
FROM orders o
JOIN bom        b  ON o.order_id    = b.order_id
JOIN item_master im ON b.part_code  = im.part_code
WHERE im.on_hand_quantity < b.required_quantity
ORDER BY shortage_qty DESC, o.priority DESC;


-- ##############################################################
-- SECTION B: ADVANCED ANALYTICS QUERIES
-- ##############################################################

-- ──────────────────────────────────────────────────────────────
-- A1. TOP 5 MOST-USED PARTS (by total demand across all orders)
-- ──────────────────────────────────────────────────────────────
SELECT
  b.part_code,
  im.description,
  s.supplier_name,
  COUNT(DISTINCT b.order_id)          AS order_count,
  SUM(b.required_quantity)            AS total_demand,
  im.on_hand_quantity                 AS current_stock,
  (im.on_hand_quantity - SUM(b.required_quantity)) AS net_availability
FROM bom b
JOIN item_master im ON b.part_code   = im.part_code
JOIN suppliers   s  ON im.supplier_id = s.supplier_id
GROUP BY b.part_code, im.description, s.supplier_name, im.on_hand_quantity
ORDER BY total_demand DESC
LIMIT 5;


-- ──────────────────────────────────────────────────────────────
-- A2. PARTS WITH HIGHEST SHORTAGES
-- ──────────────────────────────────────────────────────────────
SELECT
  im.part_code,
  im.description,
  s.supplier_name,
  im.on_hand_quantity,
  im.purchase_order_quantity,
  im.reorder_level,
  (im.reorder_level - im.on_hand_quantity)           AS units_below_reorder,
  im.cost,
  ROUND((im.reorder_level - im.on_hand_quantity) * im.cost, 2) AS shortage_value_inr,
  CASE
    WHEN im.on_hand_quantity + im.purchase_order_quantity >= im.reorder_level
      THEN 'PO Covers'
    ELSE 'At Risk'
  END AS risk_level
FROM item_master im
JOIN suppliers s ON im.supplier_id = s.supplier_id
WHERE im.on_hand_quantity < im.reorder_level
ORDER BY units_below_reorder DESC;


-- ──────────────────────────────────────────────────────────────
-- A3. AVERAGE LEAD TIME PER SUPPLIER
-- ──────────────────────────────────────────────────────────────
SELECT
  s.supplier_name,
  s.country,
  s.on_time_rate,
  COUNT(im.part_code)                  AS parts_supplied,
  ROUND(AVG(im.lead_time_days), 1)     AS avg_lead_time_days,
  MIN(im.lead_time_days)               AS min_lead_time,
  MAX(im.lead_time_days)               AS max_lead_time,
  SUM(im.on_hand_quantity)             AS total_stock,
  SUM(im.purchase_order_quantity)      AS total_po_qty
FROM suppliers   s
LEFT JOIN item_master im ON s.supplier_id = im.supplier_id
GROUP BY s.supplier_id, s.supplier_name, s.country, s.on_time_rate
ORDER BY avg_lead_time_days;


-- ──────────────────────────────────────────────────────────────
-- A4. INVENTORY STATUS SUMMARY
--     Count of Available / Coming Soon / Shortage parts
-- ──────────────────────────────────────────────────────────────
SELECT
  im.status,
  COUNT(*)                                     AS part_count,
  ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER(), 1) AS percentage,
  SUM(im.on_hand_quantity)                     AS total_stock,
  ROUND(SUM(im.on_hand_quantity * im.cost), 2) AS stock_value_inr
FROM item_master im
GROUP BY im.status
ORDER BY FIELD(im.status, 'Available', 'Shortage', 'Discontinued');


-- ──────────────────────────────────────────────────────────────
-- A5. ORDERS DELAYED DUE TO SHORTAGES
--     (Expected delivery based on lead time > committed delivery)
-- ──────────────────────────────────────────────────────────────
SELECT DISTINCT
  o.order_id,
  o.product_name,
  o.priority,
  o.delivery_date                                          AS committed_date,
  MAX(DATE_ADD(o.order_date, INTERVAL im.lead_time_days DAY))
      OVER (PARTITION BY o.order_id)                       AS latest_expected_delivery,
  DATEDIFF(
    MAX(DATE_ADD(o.order_date, INTERVAL im.lead_time_days DAY))
        OVER (PARTITION BY o.order_id),
    o.delivery_date
  )                                                        AS delay_days,
  COUNT(CASE WHEN im.on_hand_quantity < b.required_quantity THEN 1 END)
      OVER (PARTITION BY o.order_id)                       AS shortage_line_count
FROM orders      o
JOIN bom         b  ON o.order_id    = b.order_id
JOIN item_master im ON b.part_code   = im.part_code
WHERE im.on_hand_quantity < b.required_quantity
  AND DATE_ADD(o.order_date, INTERVAL im.lead_time_days DAY) > o.delivery_date
ORDER BY delay_days DESC;


-- ──────────────────────────────────────────────────────────────
-- A6. ORDER-LEVEL SHORTAGE SUMMARY (aggregate per order)
-- ──────────────────────────────────────────────────────────────
SELECT
  o.order_id,
  o.product_name,
  o.priority,
  o.order_status,
  o.delivery_date,
  COUNT(b.id)                                         AS total_bom_lines,
  SUM(b.required_quantity)                            AS total_required,
  SUM(LEAST(im.on_hand_quantity, b.required_quantity)) AS total_available,
  SUM(GREATEST(0, b.required_quantity - im.on_hand_quantity)) AS total_shortage_qty,
  ROUND(SUM(
    GREATEST(0, b.required_quantity - im.on_hand_quantity) * im.cost
  ), 2)                                               AS shortage_value_inr,
  SUM(CASE WHEN im.on_hand_quantity < b.required_quantity THEN 1 ELSE 0 END) AS shortage_lines
FROM orders o
LEFT JOIN bom        b  ON o.order_id    = b.order_id
LEFT JOIN item_master im ON b.part_code  = im.part_code
GROUP BY o.order_id, o.product_name, o.priority, o.order_status, o.delivery_date
HAVING shortage_lines > 0
ORDER BY shortage_value_inr DESC;


-- ##############################################################
-- SECTION C: ENTERPRISE SCHEMA ENHANCEMENTS
-- ##############################################################

-- ──────────────────────────────────────────────────────────────
-- C1. WAREHOUSES TABLE
-- ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS warehouses (
  warehouse_id   INT           NOT NULL AUTO_INCREMENT,
  warehouse_name VARCHAR(100)  NOT NULL,
  location       VARCHAR(200)  NOT NULL,
  city           VARCHAR(60)   NOT NULL,
  country        VARCHAR(60)   NOT NULL DEFAULT 'India',
  capacity       INT           NOT NULL DEFAULT 10000  COMMENT 'Max units storeable',
  is_active      TINYINT(1)    NOT NULL DEFAULT 1,
  CONSTRAINT pk_warehouses PRIMARY KEY (warehouse_id),
  CONSTRAINT uq_warehouse_name UNIQUE (warehouse_name)
) ENGINE=InnoDB COMMENT='Physical warehouse locations';

-- ──────────────────────────────────────────────────────────────
-- C2. INVENTORY LOCATIONS (part → warehouse mapping)
-- ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS inventory_locations (
  id             INT           NOT NULL AUTO_INCREMENT,
  part_code      VARCHAR(20)   NOT NULL,
  warehouse_id   INT           NOT NULL,
  bin_location   VARCHAR(20)   NULL     COMMENT 'e.g. A-12-03',
  quantity       INT           NOT NULL DEFAULT 0,
  last_updated   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT pk_inventory_loc   PRIMARY KEY (id),
  CONSTRAINT uq_part_warehouse  UNIQUE (part_code, warehouse_id),
  CONSTRAINT fk_invloc_part     FOREIGN KEY (part_code)     REFERENCES item_master (part_code) ON UPDATE CASCADE,
  CONSTRAINT fk_invloc_wh       FOREIGN KEY (warehouse_id)  REFERENCES warehouses  (warehouse_id)
) ENGINE=InnoDB;

CREATE INDEX idx_invloc_part ON inventory_locations (part_code);
CREATE INDEX idx_invloc_wh   ON inventory_locations (warehouse_id);


-- ──────────────────────────────────────────────────────────────
-- C3. INVENTORY TRANSACTIONS TABLE
--     Full audit trail of every stock movement
-- ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS inventory_transactions (
  txn_id         BIGINT   NOT NULL AUTO_INCREMENT,
  txn_date       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  txn_type       ENUM('RECEIPT','ISSUE','TRANSFER','ADJUSTMENT','RETURN') NOT NULL,
  part_code      VARCHAR(20)  NOT NULL,
  warehouse_id   INT          NOT NULL,
  quantity       INT          NOT NULL  COMMENT 'Positive = IN, Negative = OUT',
  reference_id   VARCHAR(30)  NULL     COMMENT 'order_id or PO number',
  performed_by   VARCHAR(100) NULL,
  notes          TEXT         NULL,
  unit_cost      DECIMAL(12,2) NULL,
  CONSTRAINT pk_inv_txn         PRIMARY KEY (txn_id),
  CONSTRAINT fk_txn_part        FOREIGN KEY (part_code)    REFERENCES item_master (part_code)  ON UPDATE CASCADE,
  CONSTRAINT fk_txn_warehouse   FOREIGN KEY (warehouse_id) REFERENCES warehouses  (warehouse_id)
) ENGINE=InnoDB COMMENT='All inventory movements – full audit trail';

CREATE INDEX idx_txn_part      ON inventory_transactions (part_code);
CREATE INDEX idx_txn_date      ON inventory_transactions (txn_date);
CREATE INDEX idx_txn_type      ON inventory_transactions (txn_type);
CREATE INDEX idx_txn_reference ON inventory_transactions (reference_id);


-- ──────────────────────────────────────────────────────────────
-- C4. SUPPLIER PERFORMANCE TRACKING
--     Log every delivery for historical trending
-- ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS supplier_performance_log (
  log_id             INT          NOT NULL AUTO_INCREMENT,
  supplier_id        INT          NOT NULL,
  part_code          VARCHAR(20)  NOT NULL,
  po_number          VARCHAR(30)  NOT NULL,
  ordered_qty        INT          NOT NULL,
  received_qty       INT          NOT NULL,
  promised_date      DATE         NOT NULL,
  actual_date        DATE         NULL,
  on_time            TINYINT(1)   GENERATED ALWAYS AS (
                       CASE WHEN actual_date IS NOT NULL AND actual_date <= promised_date THEN 1 ELSE 0 END
                     ) VIRTUAL,
  delay_days         INT          GENERATED ALWAYS AS (
                       CASE WHEN actual_date IS NOT NULL THEN DATEDIFF(actual_date, promised_date) ELSE NULL END
                     ) VIRTUAL,
  quality_defects    INT          NOT NULL DEFAULT 0,
  unit_price         DECIMAL(12,2) NOT NULL,
  recorded_at        DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT pk_spl             PRIMARY KEY (log_id),
  CONSTRAINT fk_spl_supplier    FOREIGN KEY (supplier_id) REFERENCES suppliers   (supplier_id),
  CONSTRAINT fk_spl_part        FOREIGN KEY (part_code)   REFERENCES item_master (part_code) ON UPDATE CASCADE
) ENGINE=InnoDB COMMENT='Historical delivery records for supplier scorecards';

CREATE INDEX idx_spl_supplier ON supplier_performance_log (supplier_id);
CREATE INDEX idx_spl_date     ON supplier_performance_log (promised_date);


-- ──────────────────────────────────────────────────────────────
-- C5. ORDER STATUS TRACKING (change history)
-- ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS order_status_log (
  log_id       BIGINT       NOT NULL AUTO_INCREMENT,
  order_id     VARCHAR(20)  NOT NULL,
  old_status   VARCHAR(30)  NULL,
  new_status   VARCHAR(30)  NOT NULL,
  changed_by   VARCHAR(100) NULL,
  changed_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reason       TEXT         NULL,
  CONSTRAINT pk_osl       PRIMARY KEY (log_id),
  CONSTRAINT fk_osl_order FOREIGN KEY (order_id) REFERENCES orders (order_id) ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='Full history of order status changes';

CREATE INDEX idx_osl_order ON order_status_log (order_id);
CREATE INDEX idx_osl_date  ON order_status_log (changed_at);


-- ──────────────────────────────────────────────────────────────
-- C6. PURCHASE ORDERS TABLE (formal PO management)
-- ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS purchase_orders (
  po_id          VARCHAR(20)   NOT NULL,
  supplier_id    INT           NOT NULL,
  po_date        DATE          NOT NULL,
  expected_date  DATE          NOT NULL,
  received_date  DATE          NULL,
  po_status      ENUM('Draft','Sent','Confirmed','Partially Received','Received','Cancelled')
                   NOT NULL DEFAULT 'Draft',
  total_value    DECIMAL(14,2) NOT NULL DEFAULT 0.00,
  created_by     VARCHAR(100)  NULL,
  notes          TEXT          NULL,
  CONSTRAINT pk_po           PRIMARY KEY (po_id),
  CONSTRAINT fk_po_supplier  FOREIGN KEY (supplier_id) REFERENCES suppliers (supplier_id)
) ENGINE=InnoDB COMMENT='Purchase orders raised to suppliers';

CREATE TABLE IF NOT EXISTS purchase_order_lines (
  line_id    INT          NOT NULL AUTO_INCREMENT,
  po_id      VARCHAR(20)  NOT NULL,
  part_code  VARCHAR(20)  NOT NULL,
  qty_ordered   INT       NOT NULL,
  qty_received  INT       NOT NULL DEFAULT 0,
  unit_price    DECIMAL(12,2) NOT NULL,
  CONSTRAINT pk_po_line     PRIMARY KEY (line_id),
  CONSTRAINT uq_po_part     UNIQUE (po_id, part_code),
  CONSTRAINT fk_pol_po      FOREIGN KEY (po_id)      REFERENCES purchase_orders (po_id) ON DELETE CASCADE,
  CONSTRAINT fk_pol_part    FOREIGN KEY (part_code)  REFERENCES item_master (part_code) ON UPDATE CASCADE
) ENGINE=InnoDB;


-- ##############################################################
-- SECTION D: SAMPLE DATA FOR ENTERPRISE TABLES
-- ##############################################################

-- Warehouses
INSERT IGNORE INTO warehouses (warehouse_name, location, city, country, capacity) VALUES
('WH-MAIN',   '14, Industrial Area Phase-2', 'Pune',        'India', 50000),
('WH-NORTH',  '7, Sector 62 Industrial Estate', 'Noida',    'India', 30000),
('WH-SOUTH',  '22, Whitefield',                'Bangalore',  'India', 25000),
('WH-EXPORT', '3rd Floor, Cargo Complex',       'Chennai',   'India', 15000);

-- Inventory locations (key parts distributed across warehouses)
INSERT IGNORE INTO inventory_locations (part_code, warehouse_id, bin_location, quantity) VALUES
('P-101', 1, 'A-01-01', 800), ('P-101', 2, 'A-01-02', 440),
('P-104', 1, 'B-02-05',  12),
('P-107', 1, 'C-03-01', 300), ('P-107', 3, 'C-03-02', 150),
('P-113', 1, 'D-04-01',   5),
('P-116', 1, 'E-05-01',   8),
('P-120', 1, 'F-01-01', 3000), ('P-120', 2, 'F-01-02', 2600);

-- Supplier performance log (sample deliveries)
INSERT IGNORE INTO supplier_performance_log
  (supplier_id, part_code, po_number, ordered_qty, received_qty, promised_date, actual_date, quality_defects, unit_price)
VALUES
(1,'P-101','PO-2024-001', 500, 500, '2024-02-01','2024-01-31', 0, 42.00),
(1,'P-101','PO-2024-015', 300, 300, '2024-03-10','2024-03-10', 2, 42.00),
(2,'P-104','PO-2024-002', 200, 200, '2024-02-20','2024-03-05', 0,128.50),
(2,'P-106','PO-2024-016',  50,  50, '2024-03-01','2024-03-18', 0,185.00),
(5,'P-113','PO-2024-003',1000,1000, '2024-03-05','2024-03-05', 0,  3.40),
(6,'P-116','PO-2024-004',  50,  50, '2024-03-01','2024-03-22', 5, 22.00),
(3,'P-107','PO-2024-005', 200, 200, '2024-02-15','2024-02-14', 0, 12.20),
(7,'P-118','PO-2024-006', 150, 120, '2024-03-08','2024-03-12', 0,  6.50);

-- Order status log (history for first 5 orders)
INSERT IGNORE INTO order_status_log (order_id, old_status, new_status, changed_by, reason) VALUES
('ORD-2024-001', NULL,          'Confirmed',   'system',     'Order created'),
('ORD-2024-001', 'Confirmed',   'In-Progress', 'planner_01', 'Production started'),
('ORD-2024-002', NULL,          'Confirmed',   'system',     'Order created'),
('ORD-2024-004', NULL,          'Confirmed',   'system',     'Order created'),
('ORD-2024-004', 'Confirmed',   'Completed',   'planner_02', 'All parts received and built'),
('ORD-2024-006', NULL,          'Confirmed',   'system',     'Order created'),
('ORD-2024-006', 'Confirmed',   'Completed',   'planner_02', 'Delivered on time'),
('ORD-2024-010', NULL,          'Confirmed',   'system',     'Order created'),
('ORD-2024-010', 'Confirmed',   'In-Progress', 'planner_01', 'Partial stock allocated');


-- ##############################################################
-- SECTION E: ENTERPRISE ANALYTICAL VIEWS
-- ##############################################################

-- Supplier scorecard (uses performance log)
CREATE OR REPLACE VIEW vw_supplier_scorecard AS
SELECT
  s.supplier_id,
  s.supplier_name,
  s.country,
  COUNT(spl.log_id)                                             AS total_deliveries,
  SUM(spl.on_time)                                              AS on_time_deliveries,
  ROUND(SUM(spl.on_time) * 100.0 / NULLIF(COUNT(spl.log_id),0), 1) AS on_time_pct,
  ROUND(AVG(CASE WHEN spl.delay_days > 0 THEN spl.delay_days END), 1) AS avg_delay_days,
  SUM(spl.quality_defects)                                      AS total_defects,
  ROUND(SUM(spl.quality_defects) * 100.0 / NULLIF(SUM(spl.qty_received),0), 2) AS defect_rate_pct
FROM suppliers s
LEFT JOIN supplier_performance_log spl ON s.supplier_id = spl.supplier_id
GROUP BY s.supplier_id, s.supplier_name, s.country;

-- Inventory transaction summary (running balance per part per warehouse)
CREATE OR REPLACE VIEW vw_stock_movement_summary AS
SELECT
  part_code,
  warehouse_id,
  txn_type,
  COUNT(*)            AS txn_count,
  SUM(quantity)       AS net_movement,
  MIN(txn_date)       AS first_txn,
  MAX(txn_date)       AS last_txn
FROM inventory_transactions
GROUP BY part_code, warehouse_id, txn_type;


-- ##############################################################
-- SECTION F: BEST PRACTICES COMMENTS
-- ##############################################################
-- 1. PARTITIONING: For inventory_transactions, consider
--    PARTITION BY RANGE on YEAR(txn_date) when rows > 5M.
--
-- 2. ARCHIVING: Move orders older than 2 years to
--    orders_archive table to keep hot tables small.
--
-- 3. CONNECTION POOLING: Use ProxySQL or HaProxy in front
--    of MySQL for read replicas.
--
-- 4. INDEXING: Composite indexes on (supplier_id, status)
--    and (order_date, order_status) help dashboard queries.
--
-- 5. json COLUMNS: item_master can store extended attributes
--    (dimensions, certifications) in a JSON column to avoid
--    ALTER TABLE for every new attribute type.
--
-- 6. TRIGGERS: Use AFTER INSERT on bom to auto-update the
--    on_hand_quantity in item_master.
--
-- 7. EVENTS: Schedule a daily MySQL Event to flag all
--    item_master rows where on_hand < reorder_level as 'Shortage'.
-- ##############################################################
-- END OF SCRIPT
-- ##############################################################
