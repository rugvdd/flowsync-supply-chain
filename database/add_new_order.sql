-- ==============================================================
--  HOW TO ADD A NEW ORDER – Copy, edit values, run in Workbench
--  Run supply_chain_schema.sql FIRST if you haven't already.
-- ==============================================================

USE supply_chain_db;

-- ──────────────────────────────────────────────────────────────
-- STEP 1: Add the new ORDER row
--   Change: order_id, order_date, product_name, delivery_date,
--           order_status, priority
-- ──────────────────────────────────────────────────────────────
INSERT INTO orders
  (order_id, order_date, product_name, delivery_date, order_status, priority)
VALUES
  ('ORD-2024-031',          -- unique order id
   '2024-04-01',            -- when order was placed
   'Smart Sensor Assembly SSA-1',  -- product name
   '2024-05-10',            -- customer delivery date
   'Confirmed',             -- Draft / Confirmed / In-Progress / Completed / Cancelled
   'High');                 -- Low / Medium / High / Critical


-- ──────────────────────────────────────────────────────────────
-- STEP 2: Add BOM lines (which parts does this order need?)
--   Each row = one part required for this order
--   Change: part_code, required_quantity, available_qty, bom_status
-- ──────────────────────────────────────────────────────────────
INSERT INTO bom
  (order_id, part_code, required_quantity, available_qty, bom_status)
VALUES
  -- Part 1: Proximity Sensor (need 40, have 90 → Available)
  ('ORD-2024-031', 'P-125', 40, 90, 'Available'),

  -- Part 2: Temperature Sensor (need 100, have 640 → Available)
  ('ORD-2024-031', 'P-124', 100, 640, 'Available'),

  -- Part 3: ARM Cortex MCU (need 20, have only 8 → Shortage!)
  ('ORD-2024-031', 'P-106', 20, 8, 'Shortage');


-- ──────────────────────────────────────────────────────────────
-- STEP 3: Verify the insert worked
-- ──────────────────────────────────────────────────────────────

-- Show the new order
SELECT * FROM orders WHERE order_id = 'ORD-2024-031';

-- Show BOM lines with full availability calculation
SELECT
  o.order_id,
  o.product_name,
  o.priority,
  b.part_code,
  im.description,
  b.required_quantity,
  im.on_hand_quantity                                          AS on_hand,
  (im.on_hand_quantity - b.required_quantity)                  AS available_qty,
  GREATEST(0, b.required_quantity - im.on_hand_quantity)       AS shortage_qty,
  CASE
    WHEN im.on_hand_quantity >= b.required_quantity             THEN 'Available'
    WHEN im.on_hand_quantity + im.purchase_order_quantity
         >= b.required_quantity                                 THEN 'Coming Soon'
    ELSE 'Shortage'
  END                                                          AS status,
  DATE_ADD(o.order_date, INTERVAL im.lead_time_days DAY)       AS expected_delivery,
  s.supplier_name
FROM orders o
JOIN bom         b  ON o.order_id    = b.order_id
JOIN item_master im ON b.part_code   = im.part_code
JOIN suppliers   s  ON im.supplier_id = s.supplier_id
WHERE o.order_id = 'ORD-2024-031';


-- ──────────────────────────────────────────────────────────────
-- COMMON EXAMPLES  (un-comment and run what you need)
-- ──────────────────────────────────────────────────────────────

-- Example A: Add a CRITICAL rush order
-- INSERT INTO orders (order_id, order_date, product_name, delivery_date, order_status, priority)
-- VALUES ('ORD-2024-032', CURDATE(), 'Emergency Battery Kit EBK-1', DATE_ADD(CURDATE(), INTERVAL 7 DAY), 'Confirmed', 'Critical');
-- INSERT INTO bom (order_id, part_code, required_quantity, available_qty, bom_status)
-- VALUES ('ORD-2024-032', 'P-101', 500, 1240, 'Available'),
--        ('ORD-2024-032', 'P-116',  15,    8, 'Shortage');

-- Example B: Check ALL shortages after adding orders
-- SELECT * FROM vw_order_shortage_summary WHERE shortage_line_count > 0 ORDER BY priority DESC;

-- Example C: Check inventory levels you might need
-- SELECT part_code, description, on_hand_quantity, purchase_order_quantity, reorder_level, status
-- FROM item_master
-- WHERE part_code IN ('P-101','P-104','P-106','P-113','P-116');
