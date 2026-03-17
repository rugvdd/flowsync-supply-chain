-- ============================================================
--  SUPPLY CHAIN PLANNING & SCHEDULING SYSTEM
--  MySQL Workbench compatible schema
--  Version : 1.0   Date: 2026-03-17
-- ============================================================

-- Create and use the database
CREATE DATABASE IF NOT EXISTS supply_chain_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE supply_chain_db;

-- ============================================================
-- 0. DROP TABLES (clean slate – safe re-run order)
-- ============================================================
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS bom;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS item_master;
DROP TABLE IF EXISTS suppliers;
SET FOREIGN_KEY_CHECKS = 1;


-- ============================================================
-- 1. SUPPLIERS
-- ============================================================
CREATE TABLE suppliers (
  supplier_id    INT           NOT NULL AUTO_INCREMENT,
  supplier_name  VARCHAR(100)  NOT NULL,
  contact_email  VARCHAR(150)  NOT NULL,
  contact_phone  VARCHAR(20)   NULL,
  country        VARCHAR(60)   NOT NULL DEFAULT 'India',
  on_time_rate   DECIMAL(5,2)  NOT NULL DEFAULT 0.00  COMMENT 'Delivery on-time % (0-100)',
  CONSTRAINT pk_suppliers PRIMARY KEY (supplier_id),
  CONSTRAINT uq_supplier_name UNIQUE (supplier_name)
) ENGINE=InnoDB COMMENT='Approved supplier master';

-- Index for name lookups
CREATE INDEX idx_suppliers_name ON suppliers (supplier_name);


-- ============================================================
-- 2. ITEM MASTER
-- ============================================================
CREATE TABLE item_master (
  part_code              VARCHAR(20)    NOT NULL,
  description            VARCHAR(200)   NOT NULL,
  cost                   DECIMAL(12,2)  NOT NULL DEFAULT 0.00  COMMENT 'Unit cost in INR',
  lead_time_days         TINYINT UNSIGNED NOT NULL DEFAULT 7   COMMENT 'Procurement lead time in days',
  supplier_id            INT            NOT NULL,
  on_hand_quantity       INT            NOT NULL DEFAULT 0,
  purchase_order_quantity INT           NOT NULL DEFAULT 0,
  reorder_level          INT            NOT NULL DEFAULT 50     COMMENT 'Trigger reorder below this qty',
  unit_of_measure        VARCHAR(20)    NOT NULL DEFAULT 'PCS',
  status                 ENUM('Available','Shortage','Discontinued') NOT NULL DEFAULT 'Available',
  created_at             DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at             DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT pk_item_master PRIMARY KEY (part_code),
  CONSTRAINT fk_item_supplier
    FOREIGN KEY (supplier_id) REFERENCES suppliers (supplier_id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB COMMENT='Item / part master record';

-- Indexes
CREATE INDEX idx_item_supplier   ON item_master (supplier_id);
CREATE INDEX idx_item_status     ON item_master (status);
CREATE INDEX idx_item_lead_time  ON item_master (lead_time_days);


-- ============================================================
-- 3. ORDERS
-- ============================================================
CREATE TABLE orders (
  order_id      VARCHAR(20)  NOT NULL,
  order_date    DATE         NOT NULL,
  product_name  VARCHAR(200) NOT NULL,
  delivery_date DATE         NULL,
  order_status  ENUM('Draft','Confirmed','In-Progress','Completed','Cancelled') NOT NULL DEFAULT 'Confirmed',
  priority      ENUM('Low','Medium','High','Critical') NOT NULL DEFAULT 'Medium',
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT pk_orders PRIMARY KEY (order_id)
) ENGINE=InnoDB COMMENT='Customer / production orders';

-- Indexes
CREATE INDEX idx_orders_date    ON orders (order_date);
CREATE INDEX idx_orders_status  ON orders (order_status);
CREATE INDEX idx_orders_priority ON orders (priority);


-- ============================================================
-- 4. BOM  (Bill of Materials)
-- ============================================================
CREATE TABLE bom (
  id                INT          NOT NULL AUTO_INCREMENT,
  order_id          VARCHAR(20)  NOT NULL,
  part_code         VARCHAR(20)  NOT NULL,
  required_quantity INT          NOT NULL DEFAULT 1,
  available_qty     INT          NOT NULL DEFAULT 0   COMMENT 'Snapshot at order creation',
  shortage_qty      INT          GENERATED ALWAYS AS
                      (GREATEST(0, required_quantity - available_qty)) VIRTUAL
                      COMMENT 'Auto-calculated shortage',
  bom_status        ENUM('Available','Shortage','Coming Soon','Delayed')
                      NOT NULL DEFAULT 'Available',
  CONSTRAINT pk_bom PRIMARY KEY (id),
  CONSTRAINT uq_bom_order_part UNIQUE (order_id, part_code),
  CONSTRAINT fk_bom_order
    FOREIGN KEY (order_id) REFERENCES orders (order_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_bom_part
    FOREIGN KEY (part_code) REFERENCES item_master (part_code)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_bom_required_qty CHECK (required_quantity > 0)
) ENGINE=InnoDB COMMENT='Bill of Materials linking orders to parts';

-- Indexes
CREATE INDEX idx_bom_order     ON bom (order_id);
CREATE INDEX idx_bom_part      ON bom (part_code);
CREATE INDEX idx_bom_status    ON bom (bom_status);


-- ============================================================
-- 5.  SEED DATA
-- ============================================================

-- ---- 5a. SUPPLIERS (10 rows) --------------------------------
INSERT INTO suppliers (supplier_name, contact_email, contact_phone, country, on_time_rate) VALUES
('CellTech Ltd',      'orders@celltech.com',      '+91-9800001111', 'India',  87.00),
('MicroChip Inc',     'supply@microchip.com',     '+1-4085550100',  'USA',    72.00),
('MetalForm Co',      'info@metalform.in',         '+91-9800002222', 'India',  95.00),
('WireTech',          'hello@wiretech.in',         '+91-9800003333', 'India',  91.00),
('ElecParts',         'sales@elecparts.com',       '+91-9800004444', 'India',  98.00),
('BondChem',          'contact@bondchem.com',      '+91-9800005555', 'India',  68.00),
('ThermoShield',      'procurement@thermoshield.in','+91-9800006666','India',  83.00),
('FastFix Supply',    'orders@fastfix.in',         '+91-9800007777', 'India',  96.00),
('GlobalConnect',     'biz@globalconnect.com',     '+44-2079460100', 'UK',     79.00),
('NanoTech Materials','sales@nanotech.jp',         '+81-357671234',  'Japan',  93.00);


-- ---- 5b. ITEM MASTER (30 rows) ------------------------------
INSERT INTO item_master
  (part_code, description, cost, lead_time_days, supplier_id, on_hand_quantity, purchase_order_quantity, reorder_level, unit_of_measure, status)
VALUES
-- Supplier 1 – CellTech Ltd
('P-101','Lithium Ion Cell 18650',           42.00, 14, 1, 1240, 500,  200, 'PCS', 'Available'),
('P-102','Lithium Polymer Cell LP803040',    68.50, 18, 1,  320, 200,  100, 'PCS', 'Available'),
('P-103','NiMH Rechargeable Cell AA',         8.75, 10, 1,  890, 300,  150, 'PCS', 'Available'),
-- Supplier 2 – MicroChip Inc
('P-104','Control Circuit Board CCB-200',   128.50, 30, 2,   12, 200,   50, 'PCS', 'Shortage'),
('P-105','Motor Driver IC L298N',            22.30, 25, 2,  540, 100,   80, 'PCS', 'Available'),
('P-106','ARM Cortex-M4 MCU',               185.00, 45, 2,    8,  50,   20, 'PCS', 'Shortage'),
-- Supplier 3 – MetalForm Co
('P-107','Thermal Housing Unit TH-100',      12.20,  7, 3,  450,   0,  100, 'PCS', 'Available'),
('P-108','Stainless Bracket M8 SB-M8',        1.90,  3, 3, 2200,   0,  300, 'PCS', 'Available'),
('P-109','Aluminium Heat Sink 40×40mm',       9.50,  5, 3,  780, 150,  100, 'PCS', 'Available'),
-- Supplier 4 – WireTech
('P-110','Copper Winding Coil CW-050',        8.75, 10, 4,  890, 300,  200, 'PCS', 'Available'),
('P-111','Shielded Cable 5m SC-500',         34.00, 12, 4,  120,  80,   50, 'PCS', 'Available'),
('P-112','Ribbon Cable 40-Pin RC-40',        15.60,  8, 4,  230, 100,   60, 'PCS', 'Available'),
-- Supplier 5 – ElecParts
('P-113','Capacitor Array 200μF CA-200',      3.40,  5, 5,    5, 1000, 200, 'PCS', 'Shortage'),
('P-114','Resistor Pack 1kΩ 1/4W',            0.15,  3, 5, 9800,    0, 500, 'PCS', 'Available'),
('P-115','LED Indicator Green 5mm',            0.50,  4, 5, 3200,  500, 400, 'PCS', 'Available'),
-- Supplier 6 – BondChem
('P-116','High-Temp Adhesive HTA-500',       22.00, 21, 6,    8,  50,   20, 'PCS', 'Shortage'),
('P-117','Conformal Coating CC-1B',          45.00, 28, 6,   35,  30,   15, 'LTR', 'Shortage'),
-- Supplier 7 – ThermoShield
('P-118','Insulation Wrap R-30 IW-R30',       6.50, 12, 7,  340, 150,   80, 'MTR', 'Available'),
('P-119','Thermal Paste TG-X500',            18.95, 14, 7,  260,  90,   60, 'PCS', 'Available'),
-- Supplier 8 – FastFix Supply
('P-120','Hex Bolt M6×20 Grade 8',            0.35,  2, 8, 5600,   0,  500, 'PCS', 'Available'),
('P-121','Self-Locking Nut M6',               0.25,  2, 8, 4800,   0,  400, 'PCS', 'Available'),
('P-122','Spring Washer M6',                  0.12,  2, 8, 7200,   0,  600, 'PCS', 'Available'),
-- Supplier 9 – GlobalConnect
('P-123','Pressure Sensor PS-100 Bar',       92.00, 20, 9,   78,  40,   25, 'PCS', 'Available'),
('P-124','Temperature Sensor NTC 10K',        5.80,  9, 9,  640, 200,  100, 'PCS', 'Available'),
('P-125','Proximity Sensor Inductive 8mm',   38.50, 15, 9,   90,  60,   30, 'PCS', 'Available'),
-- Supplier 10 – NanoTech Materials
('P-126','Carbon Fibre Sheet 2mm CF-2',     340.00, 35,10,   22,  10,    8, 'PCS', 'Available'),
('P-127','Graphene Thermal Pad 100×100mm',   78.00, 30,10,   15,  20,   10, 'PCS', 'Available'),
('P-128','Nano-coating Spray NC-X1',         55.00, 22,10,   40,  25,   15, 'CAN', 'Available'),
-- Extra (mixed suppliers)
('P-129','Fuse 5A 250V Glass Tube',           1.20,  3, 5, 1800,   0,  200, 'PCS', 'Available'),
('P-130','Din Rail 35mm 1m Length',           8.90,  7, 3,  420, 100,   80, 'PCS', 'Available');


-- ---- 5c. ORDERS (30 rows) -----------------------------------
INSERT INTO orders (order_id, order_date, product_name, delivery_date, order_status, priority) VALUES
('ORD-2024-001','2024-03-01','Battery Pack Assembly LX-900',      '2024-04-15','Confirmed',   'High'),
('ORD-2024-002','2024-03-02','Control Board Sub-Assembly CB-200', '2024-04-10','Confirmed',   'Medium'),
('ORD-2024-003','2024-03-03','Thermal Housing Module TH-100',     '2024-04-22','In-Progress', 'Medium'),
('ORD-2024-004','2024-03-04','Coil Winding Assembly CW-050',      '2024-04-08','Completed',   'Low'),
('ORD-2024-005','2024-03-05','Capacitor Sub-Module CA-200',       '2024-05-01','Confirmed',   'Critical'),
('ORD-2024-006','2024-03-06','Bracket & Fastener Kit SB-M8',      '2024-04-05','Completed',   'Low'),
('ORD-2024-007','2024-03-07','Insulation Wrap Set IW-R30',        '2024-05-15','Confirmed',   'Medium'),
('ORD-2024-008','2024-03-08','High-Temp Adhesive Batch HTA-500',  '2024-05-10','Confirmed',   'High'),
('ORD-2024-009','2024-03-10','Motor Driver Board MD-L298',        '2024-04-20','In-Progress', 'High'),
('ORD-2024-010','2024-03-11','MCU Development Kit CM-4K',         '2024-05-05','Confirmed',   'Critical'),
('ORD-2024-011','2024-03-12','Sensor Integration Module PS-TMP',  '2024-04-28','Draft',       'Medium'),
('ORD-2024-012','2024-03-13','Li-Po Cell Pack LP-803',            '2024-04-30','Confirmed',   'High'),
('ORD-2024-013','2024-03-14','NiMH AA Cell Kit NK-100',           '2024-04-25','Confirmed',   'Low'),
('ORD-2024-014','2024-03-15','Heat Sink Assembly HS-40',          '2024-04-18','In-Progress', 'Medium'),
('ORD-2024-015','2024-03-16','Shielded Cable Harness SC-5K',      '2024-05-02','Confirmed',   'Medium'),
('ORD-2024-016','2024-03-17','Ribbon Cable Bundle RC-40B',        '2024-04-29','Draft',       'Low'),
('ORD-2024-017','2024-03-18','LED Indicator Panel LIP-5G',        '2024-04-12','Confirmed',   'Low'),
('ORD-2024-018','2024-03-19','Fastener Complete Set FCS-M6',      '2024-04-07','Completed',   'Low'),
('ORD-2024-019','2024-03-20','Thermal Paste Kit TPK-X5',         '2024-04-22','Confirmed',   'Medium'),
('ORD-2024-020','2024-03-21','Conformal Coating Batch CCB-1K',   '2024-05-20','Confirmed',   'High'),
('ORD-2024-021','2024-03-22','Proximity Sensor Array PSA-8',     '2024-04-26','In-Progress', 'Medium'),
('ORD-2024-022','2024-03-23','Temperature Sensor Kit TSK-10K',   '2024-04-24','Confirmed',   'Medium'),
('ORD-2024-023','2024-03-24','Carbon Fibre Panel CFP-200',       '2024-05-25','Draft',       'High'),
('ORD-2024-024','2024-03-25','Graphene Pad Set GPS-100',         '2024-05-22','Confirmed',   'Medium'),
('ORD-2024-025','2024-03-26','Nano-Coating Batch NCB-X10',       '2024-05-18','Confirmed',   'High'),
('ORD-2024-026','2024-03-27','Fuse Protection Kit FPK-5A',       '2024-04-15','Confirmed',   'Medium'),
('ORD-2024-027','2024-03-28','Din Rail Assembly DRA-35',         '2024-04-20','Confirmed',   'Low'),
('ORD-2024-028','2024-03-29','Full Power Electronics Kit PEK-1', '2024-05-30','Draft',       'Critical'),
('ORD-2024-029','2024-03-30','Emergency Repair Kit ERK-2024',    '2024-04-10','Confirmed',   'Critical'),
('ORD-2024-030','2024-03-31','Smart Controller Assembly SCA-1',  '2024-06-01','Draft',       'High');


-- ---- 5d. BOM  (40 rows) ------------------------------------
-- Each order can have 1-3 BOM lines

INSERT INTO bom (order_id, part_code, required_quantity, available_qty, bom_status) VALUES
-- ORD-2024-001  (Battery Pack)
('ORD-2024-001','P-101', 2500, 1240, 'Shortage'),
('ORD-2024-001','P-107',  500,  450, 'Coming Soon'),
('ORD-2024-001','P-120', 1000, 2200, 'Available'),
-- ORD-2024-002  (Control Board)
('ORD-2024-002','P-104',  100,  200, 'Available'),
('ORD-2024-002','P-113',  800,    5, 'Shortage'),
-- ORD-2024-003  (Thermal Housing)
('ORD-2024-003','P-107',  500,  450, 'Coming Soon'),
('ORD-2024-003','P-119',  200,  260, 'Available'),
-- ORD-2024-004  (Coil Winding)
('ORD-2024-004','P-110',  300,  890, 'Available'),
-- ORD-2024-005  (Capacitor Module)
('ORD-2024-005','P-113',  800,    5, 'Shortage'),
('ORD-2024-005','P-114',  500, 9800, 'Available'),
-- ORD-2024-006  (Bracket Kit)
('ORD-2024-006','P-108', 1000, 2200, 'Available'),
('ORD-2024-006','P-120', 2000, 5600, 'Available'),
('ORD-2024-006','P-121', 2000, 4800, 'Available'),
-- ORD-2024-007  (Insulation Kit)
('ORD-2024-007','P-118',  200,  150, 'Delayed'),
-- ORD-2024-008  (HTA Batch)
('ORD-2024-008','P-116',   50,    8, 'Shortage'),
-- ORD-2024-009  (Motor Driver Board)
('ORD-2024-009','P-105',   80,  540, 'Available'),
('ORD-2024-009','P-114', 1000, 9800, 'Available'),
('ORD-2024-009','P-115',  200, 3200, 'Available'),
-- ORD-2024-010  (MCU Kit)
('ORD-2024-010','P-106',   30,    8, 'Shortage'),
('ORD-2024-010','P-105',   30,  540, 'Available'),
-- ORD-2024-011  (Sensor Module)
('ORD-2024-011','P-123',   50,   78, 'Available'),
('ORD-2024-011','P-124',  200,  640, 'Available'),
-- ORD-2024-012  (Li-Po Pack)
('ORD-2024-012','P-102',  500,  320, 'Coming Soon'),
-- ORD-2024-013  (NiMH Kit)
('ORD-2024-013','P-103',  400,  890, 'Available'),
-- ORD-2024-014  (Heat Sink Assembly)
('ORD-2024-014','P-109',  300,  780, 'Available'),
('ORD-2024-014','P-119',  150,  260, 'Available'),
-- ORD-2024-015  (Cable Harness)
('ORD-2024-015','P-111',   80,  120, 'Available'),
-- ORD-2024-016  (Ribbon Cable Bundle)
('ORD-2024-016','P-112',  200,  230, 'Available'),
-- ORD-2024-017  (LED Panel)
('ORD-2024-017','P-115', 1000, 3200, 'Available'),
-- ORD-2024-018  (Fastener Set)
('ORD-2024-018','P-120', 3000, 5600, 'Available'),
('ORD-2024-018','P-121', 3000, 4800, 'Available'),
('ORD-2024-018','P-122', 3000, 7200, 'Available'),
-- ORD-2024-019  (Thermal Paste Kit)
('ORD-2024-019','P-119',  100,  260, 'Available'),
-- ORD-2024-020  (Conformal Coating)
('ORD-2024-020','P-117',   40,   35, 'Coming Soon'),
-- ORD-2024-021  (Proximity Array)
('ORD-2024-021','P-125',   60,   90, 'Available'),
-- ORD-2024-022  (Temperature Sensor Kit)
('ORD-2024-022','P-124',  500,  640, 'Available'),
-- ORD-2024-023  (Carbon Fibre Panel)
('ORD-2024-023','P-126',   25,   22, 'Coming Soon'),
-- ORD-2024-024  (Graphene Pads)
('ORD-2024-024','P-127',   20,   15, 'Coming Soon'),
-- ORD-2024-025  (Nano-Coating)
('ORD-2024-025','P-128',   30,   40, 'Available'),
-- ORD-2024-026  (Fuse Kit)
('ORD-2024-026','P-129',  500, 1800, 'Available'),
-- ORD-2024-027  (Din Rail Assembly)
('ORD-2024-027','P-130',  200,  420, 'Available'),
-- ORD-2024-028  (Full Power Electronics Kit)
('ORD-2024-028','P-101', 1000, 1240, 'Available'),
('ORD-2024-028','P-104',  150,   12, 'Shortage'),
('ORD-2024-028','P-113',  600,    5, 'Shortage'),
-- ORD-2024-029  (Emergency Repair Kit)
('ORD-2024-029','P-116',   20,    8, 'Shortage'),
('ORD-2024-029','P-129',  100, 1800, 'Available'),
-- ORD-2024-030  (Smart Controller)
('ORD-2024-030','P-106',   15,    8, 'Shortage'),
('ORD-2024-030','P-105',   20,  540, 'Available'),
('ORD-2024-030','P-115',  500, 3200, 'Available');


-- ============================================================
-- 6.  USEFUL ANALYTICAL VIEWS
-- ============================================================

-- 6a. Full inventory view with supplier details
CREATE OR REPLACE VIEW vw_inventory_detail AS
SELECT
  im.part_code,
  im.description,
  im.cost,
  im.lead_time_days,
  s.supplier_name,
  s.on_time_rate          AS supplier_on_time_pct,
  im.on_hand_quantity,
  im.purchase_order_quantity,
  im.reorder_level,
  im.unit_of_measure,
  im.status,
  CASE WHEN im.on_hand_quantity < im.reorder_level THEN 'REORDER NOW' ELSE 'OK' END AS reorder_flag
FROM item_master im
JOIN suppliers s ON im.supplier_id = s.supplier_id;


-- 6b. Order shortage summary (joins orders + bom)
CREATE OR REPLACE VIEW vw_order_shortage_summary AS
SELECT
  o.order_id,
  o.order_date,
  o.product_name,
  o.delivery_date,
  o.order_status,
  o.priority,
  COUNT(b.id)                                    AS total_bom_lines,
  SUM(b.required_quantity)                       AS total_required_qty,
  SUM(b.available_qty)                           AS total_available_qty,
  SUM(b.shortage_qty)                            AS total_shortage_qty,
  SUM(CASE WHEN b.bom_status='Shortage' THEN 1 ELSE 0 END) AS shortage_line_count,
  MAX(b.bom_status)                              AS worst_status
FROM orders o
LEFT JOIN bom b ON o.order_id = b.order_id
GROUP BY o.order_id, o.order_date, o.product_name,
         o.delivery_date, o.order_status, o.priority;


-- 6c. Supplier performance summary
CREATE OR REPLACE VIEW vw_supplier_performance AS
SELECT
  s.supplier_id,
  s.supplier_name,
  s.country,
  s.on_time_rate,
  COUNT(DISTINCT im.part_code)        AS parts_supplied,
  ROUND(AVG(im.lead_time_days),1)     AS avg_lead_time_days,
  SUM(im.on_hand_quantity)            AS total_stock_held,
  SUM(CASE WHEN im.status='Shortage' THEN 1 ELSE 0 END) AS shortage_parts
FROM suppliers s
LEFT JOIN item_master im ON s.supplier_id = im.supplier_id
GROUP BY s.supplier_id, s.supplier_name, s.country, s.on_time_rate;


-- ============================================================
-- 7.  SAMPLE QUERIES  (run these in MySQL Workbench)
-- ============================================================

-- Q1: All items with stock below reorder level
-- SELECT * FROM vw_inventory_detail WHERE reorder_flag = 'REORDER NOW';

-- Q2: Orders with at least one shortage
-- SELECT * FROM vw_order_shortage_summary WHERE shortage_line_count > 0 ORDER BY priority DESC;

-- Q3: Supplier performance ranked by on-time rate
-- SELECT * FROM vw_supplier_performance ORDER BY on_time_rate DESC;

-- Q4: Full BOM for a specific order
-- SELECT b.*, im.description, im.cost, s.supplier_name
-- FROM bom b
-- JOIN item_master im ON b.part_code = im.part_code
-- JOIN suppliers s    ON im.supplier_id = s.supplier_id
-- WHERE b.order_id = 'ORD-2024-001';

-- Q5: Total shortage value (cost × shortage_qty) per order
-- SELECT b.order_id, SUM(b.shortage_qty * im.cost) AS shortage_value_inr
-- FROM bom b
-- JOIN item_master im ON b.part_code = im.part_code
-- GROUP BY b.order_id
-- ORDER BY shortage_value_inr DESC;

-- ============================================================
-- END OF SCRIPT
-- ============================================================
