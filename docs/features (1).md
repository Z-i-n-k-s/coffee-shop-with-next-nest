# Coffee Shop System — Full Feature List

> Stack: Next.js · NestJS · PostgreSQL · MongoDB · Redis · BullMQ · Socket.IO  
> Last updated: 2026-08-09 (rev 2 — schema gap review + analytics expansion)  
> Status: schema gaps identified (§19) — resolve before entity schema + API routes

---

## Table of Contents

1. [Roles & Permissions](#1-roles--permissions)
2. [Item & Menu Management](#2-item--menu-management)
3. [Inventory Management](#3-inventory-management)
4. [Bakery Operations](#4-bakery-operations)
5. [Branch Operations](#5-branch-operations)
6. [Online Ordering](#6-online-ordering)
7. [Offline POS](#7-offline-pos)
8. [Kitchen Operations](#8-kitchen-operations)
9. [Delivery Management](#9-delivery-management)
10. [Inventory Transfer](#10-inventory-transfer)
11. [Scheduled Pickup](#11-scheduled-pickup)
12. [Payment & Refunds](#12-payment--refunds)
13. [HR System](#13-hr-system)
14. [Reporting & Analytics](#14-reporting--analytics)
15. [Notifications](#15-notifications)
16. [Auth & Sessions](#16-auth--sessions)
17. [Background Jobs (BullMQ)](#17-background-jobs-bullmq)
18. [Tech Stack — Storage Decisions](#18-tech-stack--storage-decisions)
19. [Schema Gaps & Required Fixes](#19-schema-gaps--required-fixes)

---

## 1. Roles & Permissions

| Role | Scope | Count |
|---|---|---|
| Admin | Main branch — full system access | Multiple, 1 always active |
| HR | Main branch — employee management only | — |
| Bakery Manager | Bakery — produce, dispatch, emergency orders | — |
| Branch Manager | Per branch — operations, inventory, reporting | 1 per branch |
| Online Cashier | Per branch — online order queue | Max 2 active/branch, min 1 during hours |
| Offline Cashier | Per branch — POS terminal | No hard limit on terminals |
| Chef | Per branch — kitchen queue | Admin sets max per branch |
| Delivery Man | Per branch — 1 task at a time | — |
| Customer | Online app | Registered account required |

### Permission Matrix

| Action | Admin | HR | Bakery Mgr | Branch Mgr | Online Cashier | Offline Cashier | Chef | DM | Customer |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| Create/edit items | ✅ | | | | | | | | |
| Set item price | ✅ | | | | | | | | |
| Set branch–item permissions | ✅ | | | | | | | | |
| Set max chefs per branch | ✅ | | | | | | | | |
| Approve mid-week raw mat request | ✅ | | | | | | | | |
| HR actions | ✅ | ✅ | | | | | | | |
| View/dispatch bakery produce | | | ✅ | | | | | | |
| Handle emergency bakery orders | | | ✅ | | | | | | |
| Confirm delivery + split shelf/kitchen | | | | ✅ | | | | | |
| Set day-start inventory pools | | | | ✅ | | | | | |
| Request inventory transfer | | | | ✅ | | | | | |
| Request emergency bakery order | | | | ✅ | | | | | |
| Request mid-week raw mats | | | | ✅ | | | | | |
| Trigger branch close sequence | | | | ✅ | | | | | |
| View sales/waste/inventory report | | | | ✅ | | | | | |
| Confirm/reject online orders | | | | | ✅ | | | | |
| Assign DM for customer delivery | | | | | ✅ | | | | |
| Take offline POS orders | | | | | | ✅ | | | |
| Log waste (damaged/dropped) | | | | | | | ✅ | | |
| Update order status (making → done) | | | | | | | ✅ | | |
| Self-assign from kitchen queue | | | | | | | ✅ | | |
| Accept/update delivery task | | | | | | | | ✅ | |
| Generate OTP/QR on delivery | | | | | | | | ✅ | |
| Place online order | | | | | | | | | ✅ |
| Schedule pickup | | | | | | | | | ✅ |
| Cancel pickup (within window) | | | | | | | | | ✅ |
| View own order history | | | | | | | | | ✅ |
| Everyone: view own action history | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

---

## 2. Item & Menu Management

### 2.1 Item Creation (Admin)

- Admin creates items from main branch dashboard.
- Fields per item:
  - Name, description, photo
  - Type: `bakery_made` or `insta_made`
  - Recipe (linked to raw materials)
  - Prep time (minutes, used for kitchen scheduling)
  - Raw materials list: `[{ raw_mat_id, qty_per_unit }]`
- Item type rules:
  - `bakery_made` — produced only at bakery, delivered to branches. Branches cannot make these in-kitchen.
  - `insta_made` — produced at branch kitchen on demand (coffee, latte, etc.)

### 2.2 Pricing

- Admin sets price per item.
- Price changes are **next-day effective** — not mid-day.
- Price table: `{ item_id, price, effective_from }` — always query `WHERE effective_from <= NOW()` for latest price.
- Price snapshotted at order confirmation time — stored in `order_line_items`. Immune to future changes.
- No cashier sees a price change mid-shift.

### 2.3 Branch–Item Permissions

- Admin assigns which branches can sell which items.
- Example: Branch A → cake, muffin. Branch B → cake, pie.
- Branches only see permitted items in their inventory and order screens.
- Permission changes take effect next day (to avoid mid-shift confusion).

### 2.4 Raw Material Registry

- Admin maintains master list of raw materials (flour, milk, coffee, sugar, etc.).
- Each raw material has a unit (kg, L, pcs, etc.).
- Raw material requirements are set per item per unit produced.

---

## 3. Inventory Management

### 3.1 Inventory Pools (Day-Start Split)

At day start, Branch Manager sets the split for each delivered item:

```
Total delivery (e.g. 60 cakes)
  → Online Pool  (e.g. 20)  — kitchen-locked, online orders only
  → Offline Pool (e.g. 40)  — shelf + kitchen, offline orders only
```

- Pools **never cross** mid-day. No manager override to swap.
- Online pool hits 0 → item shows "sold out" online. By design.
- Offline pool: manager manually moves items shelf ↔ kitchen as needed.
- Restock mid-day (transfer or emergency order) → manager declares "this goes to online pool" OR "offline pool" at confirm time.

### 3.2 Online Inventory Visibility

- Online customers see branch total available for their order type (online pool).
- Offline cashier sees offline pool (shelf count for bakery items, kitchen capacity for insta-made).

### 3.3 Raw Material Inventory

- Tracked separately at bakery and per branch.
- Branch raw mats: insta-made ingredients only.
- Bakery raw mats: baked-goods ingredients only.
- Every confirmed insta-made order → deduct raw mats from branch stock.
- Every bakery emergency order production → deduct from bakery raw mat stock.
- Alert threshold: when stock < X days of average consumption → notify Branch Manager + flag on admin dashboard. X is configurable per raw material.

### 3.4 End-of-Day (EOD) Waste Auto-Log

- Triggered by branch close sequence.
- Leftover online pool qty → auto-logged as waste for each item.
- Manager can review and edit before finalizing.

### 3.5 Weekly Raw Material Delivery (Main Branch)

- Main branch admin dispatches weekly raw mats:
  - To bakery: baked-goods raw mats only.
  - To each branch: insta-made raw mats only.
- Same dispatch/confirm flow as bakery delivery (see §4.2).
- Branch Manager confirms receipt → raw mat inventory updated.

### 3.6 Mid-Week Raw Material Request

- Branch Manager requests extra raw mats from main branch (item + qty).
- Active admin approves → dispatches.
- Branch Manager confirms receipt → inventory updated.
- SLA: if not approved in X hours → auto-escalate to next active admin.

---

## 4. Bakery Operations

### 4.1 Daily Produce

- Bakery Manager sees daily produce list (all items queued for production).
- Bakery Chef sub-role: logs batch produced, marks batch ready, tracks yield.
- Bakery Manager marks produce "ready for delivery" when done.

### 4.2 Daily Delivery to Branches

- Bakery Manager:
  1. Sees produce ready list.
  2. Sets qty per branch (how many of each item goes to which branch).
  3. Assigns a Delivery Man per branch run.
  4. Marks batch "dispatched."
- Branch Manager (8am): sees incoming delivery waiting for confirmation.
  1. Confirms delivery.
  2. Declares online/offline pool split for each item.
  3. Sets initial shelf qty within offline pool.
  4. Inventory updated: shelf count + kitchen count (separate fields), online pool count.

### 4.3 Emergency Orders from Branch

Triggered by Branch Manager when out of stock mid-day:

1. Branch Manager sends emergency request: item + qty needed.
2. Bakery Manager checks raw mat stock.
3. **Enough stock:** accept → produce → dispatch → Branch Manager confirms.
4. **Partial stock (only M, branch asked N):**
   - Bakery Manager notifies Branch: "can make M, want it?"
   - Branch accepts → produce M → dispatch.
   - Branch rejects → cancel. No raw mats deducted.
5. **No stock:** reject → notify Branch Manager.

- During this process: item blocked for ALL orders at that branch (online + offline).
- On receipt: manager declares which pool the stock goes to (online or offline).

---

## 5. Branch Operations

### 5.1 Day-Start Sequence

1. Branch Manager confirms bakery delivery (if pending).
2. Sets online/offline pool splits.
3. Sets initial shelf qtys within offline pool.
4. Online cashier sessions open (min 1 required).
5. System accepts online orders.

### 5.2 Mid-Day Stock Management

- Manual shelf ↔ kitchen moves within offline pool (Branch Manager or any designated staff).
- Restock arrivals (transfer or emergency) → manager declares pool at confirm time.

### 5.3 Branch Close Sequence

1. System flag: no new online orders accepted.
2. In-flight orders: complete normally. Kitchen drains.
3. Kitchen cutoff: no new items queued after close time.
4. DM can still be assigned for in-flight deliveries.
5. Online cashier sessions closed (min-1 rule released).
6. EOD waste auto-log triggered (online pool leftovers).
7. Daily sales report auto-generated.

- Triggered by Branch Manager manually or auto at configured close time.

### 5.4 Operating Hours

- Branch has configured open time + close time.
- System blocks online orders and scheduled pickups outside these hours.
- Pickup time validation: pickup_time must be < close_time at order placement.

---

## 6. Online Ordering

### 6.1 Customer Order Flow

1. Customer logs in → sees available branches + branch-specific inventory (online pool).
2. Customer selects branch, items, qty.
3. Customer selects: delivery or pickup.
   - Delivery → COD, no prepay.
   - Pickup → prepay required (see §11).
4. Order submitted → enters cashier queue.

### 6.2 Cashier Order Handling

**Redis locking:**
```
SET order:{id}:lock {cashierId} NX EX 60
```
- Cashier A locks → Cashier B gets `423 Locked`. No detail shown to B.
- Heartbeat: frontend pings every 30s → extends TTL. Tab close → heartbeat stops → TTL expires → order back to queue.
- Cashier A confirms/rejects → explicit `DEL order:{id}:lock`.

**Confirm flow:**
1. Verify Redis lock.
2. Postgres row-level lock on inventory (`SELECT ... FOR UPDATE`).
3. Check online pool qty ≥ order qty for all items.
4. All items available → deduct online pool → insert into kitchen queue → `DEL` lock.
5. Any item unavailable → reject whole order → notify customer with rejection reason → `DEL` lock.

**Rejection reasons returned to customer:**
- Item out of stock (specifies which item)
- No cashier available (timeout)
- Payment failed (pickup)

### 6.3 Auto-Reject (300s Timeout)

- BullMQ job `auto-reject-order` created at order creation with 300s delay.
- On fire: if order still unconfirmed → `DEL` lock if held → reject → notify customer: "No cashier available."
- If already confirmed → no-op.

### 6.4 Inventory Hard-Reserve (Pickup Prepay)

- Payment captured first.
- On payment success → hard-reserve raw mats immediately (locked, not general pool).
- Cashier review after reserve → if cashier rejects: release reserve + 100% refund (system fault, not customer fault).

### 6.5 Session Registry (Redis)

- At most 2 online cashiers active per branch at any time.
- Registry key: `branch:{id}:online_cashiers` → set of cashierIds (max size 2).
- Min 1 cashier enforced during configured working hours via Redis session set size check.

---

## 7. Offline POS

### 7.1 Architecture — Ghost Prevention

```
POS Terminal 1 ─┐
POS Terminal 2 ─┼──► Local Branch Server (NUC/RPi, LAN) ──► Kitchen Display
Manager Tablet  ─┘              │
                                 └──[internet, when available]──► Cloud DB (Postgres)
```

- **Local Branch Server** = single source of truth for offline pool inventory.
- All POS terminals hit local server, not each other and not cloud.
- No ghost between terminals: single authority, updates immediate on LAN.

### 7.2 Offline POS Features

- **Bakery items:** shows shelf count from local server.
- **Insta-made items:** shows kitchen capacity (can it be made or not).
- Order taken → deducted from local server immediately → both terminals see updated count.
- Order queued → local LAN WebSocket → kitchen display (no internet needed).
- Kitchen marks done → local LAN WebSocket → relevant POS terminal notified.
- Works fully without internet. Branch ops never interrupted by cloud outage.

### 7.3 Cloud Sync

- All events queued locally with idempotency keys: `{ eventId, orderId, type, payload, iKey, timestamp }`.
- On internet reconnect: event queue pushed to Postgres via `POST /sync/events`.
- Backend: processes each event with idempotency key check — duplicate events ignored.
- Version conflict (rare, concurrent edits): logged → Branch Manager alerted to resolve manually.
- Sync queue held in: local SQLite on POS terminal + Redis buffer when internet partially available.

---

## 8. Kitchen Operations

### 8.1 Kitchen Queue

Priority order (high → low):

1. **Scheduled pickup** — sorted by deadline (soonest pickup time first).
2. **Online delivery orders** — FIFO within tier.
3. **Offline walk-in orders** — FIFO within tier.

### 8.2 Chef Assignment

- Chef self-assigns from kitchen display queue.
- Kitchen display sections:
  - **UNASSIGNED** — available to pick up.
  - **IN PROGRESS** — shows chef name + item + time started.
- Chef logs out mid-order → order returns to UNASSIGNED with priority preserved.
- Admin sets max chefs per branch. System enforces this count.

### 8.3 Kitchen Busy Alert

- Queue depth > configured threshold → system notifies online cashier: "Kitchen busy, expect delay."
- Cashier can inform customer proactively.

### 8.4 Order Status Updates

Chef updates per order:
- `queued` → `making` → `done`
- `done` event → WebSocket push to relevant cashier (online or offline per order type).

### 8.5 Waste Logging by Chef

- Chef logs discarded items on kitchen display: item, qty, reason (burnt, dropped, spoiled).
- Deducted from inventory immediately.
- Appears in Branch Manager waste report.

---

## 9. Delivery Management

### 9.1 Delivery Man State Machine

```
free ──► assigned ──► in_transit ──► completed ──► free
```

- DB unique constraint: `(dm_id)` WHERE `status = 'assigned'` — enforces 1 task at a time.
- State transitions are atomic at DB level.

### 9.2 Task Types

| Task Type | Triggered By |
|---|---|
| Bakery daily delivery | Bakery Manager dispatch |
| Inventory transfer | Transfer request (branch-to-branch) |
| Customer order delivery | Online cashier assigns after chef marks done |

### 9.3 DM Assignment (Customer Delivery)

1. Chef marks order done → online cashier notified.
2. Cashier checks for free DM:
   - Free DM available → assign immediately.
   - No free DM → system queues assignment → notifies cashier when DM becomes free.
3. DM assigned → state: `assigned`.

### 9.4 Delivery Confirmation (OTP/QR)

- DM picks up order → state: `in_transit`.
- On arrival: DM generates OTP or QR code.
- OTP sent to customer's registered phone number.
- If order placed by Person A for Person B (different phone): OTP sent to Person A (the orderer).
- Customer/orderer submits OTP → confirmed → DM state: `completed` → `free`.

---

## 10. Inventory Transfer

### 10.1 Request Flow

Branch Manager A requests transfer from Branch B:

1. **Pre-check — deadlock prevention:**
   - Query: does active request `B → A` exist? If yes → `409 TRANSFER_CONFLICT`. A cannot request B while B is requesting A.
   - Cycle check (A→B→C→A): recursive CTE traversal. If cycle detected → `409 CYCLE_DETECTED`. Reject.
   - A can still request C, D, etc. Lock is directed and specific to the A↔B pair.

2. **DM assignment logic (if request accepted):**
   - Branch A has free DM? → A's DM fetches from B.
   - Branch A no free DM? → ask Branch B to assign their DM to deliver.
   - Neither has free DM? → Branch A queues task → assigns first DM that becomes free.

3. **Cancellation:**
   - Either manager cancels → assigned DM freed (state: `free`).
   - Branch B stock insufficient → notify Branch A → Branch A confirms cancel → DM freed.

4. **On receipt:**
   - Branch A Manager confirms → declares which pool (online or offline) → inventory updated.

5. **During transfer in progress:**
   - Item blocked for all orders at Branch A (online + offline) while awaiting stock.

### 10.2 Deadlock Prevention Rules

| Scenario | Handling |
|---|---|
| A→B active, B tries to request A | `409 TRANSFER_CONFLICT` |
| A→B→C→A cycle | `409 CYCLE_DETECTED` via recursive CTE |
| A→B active, B requests C | Allowed. No restriction on B→C. |
| A's request completes | B's lock on A is released. B can now request A. |

---

## 11. Scheduled Pickup

### 11.1 Order Placement

1. Customer selects pickup time (must be within branch operating hours).
2. System validates: `pickup_time < branch.close_time`. If not → reject at placement.
3. Payment captured immediately (prepay).
4. On payment success: raw mats hard-reserved (locked from general pool).

### 11.2 Kitchen Auto-Queue

```
prep_time = SUM(item.prep_time × qty) + 5 min buffer
trigger_at = pickup_time - prep_time
```

- BullMQ job `trigger-pickup-kitchen` scheduled at order time with delay = `trigger_at - now`.
- On fire: order pushed to kitchen queue at highest priority (soonest deadline first).
- Chef makes → marks done → cashier notified → customer arrives with OTP → confirmed.

### 11.3 Customer Cancellation Policy

| When Customer Cancels | Refund |
|---|---|
| > 3 hours before pickup | 100% |
| 2 hr – 3 hr before | 70% |
| 30 min – 2 hr before | 50% |
| < 30 min before | ❌ Locked — cannot cancel |

### 11.4 System-Initiated Cancellation

Triggered by: raw mat spoilage, kitchen failure, stock event.

| When System Cancels | Refund |
|---|---|
| > 30 min before pickup | 50% |
| < 30 min before pickup | 0% |

- Note: system cancel < 30 min = 0% refund. Documented for future UX review.
- On any cancel: reserved raw mats released immediately → back to branch pool.
- System auto-logs the cancelled order as waste.
- Refund triggered via payment gateway (see §12).

---

## 12. Payment & Refunds

### 12.1 Payment Methods by Order Type

| Order Type | Payment | Timing |
|---|---|---|
| Online pickup | Prepay (Stripe or TBD gateway) | At order placement |
| Online delivery | Cash on delivery (COD) | At door |
| Offline walk-in | Cash at POS | At POS counter |

- Refund logic applies **only to pickup (prepay) orders**.
- COD orders: no refund flow (payment not captured until delivery).

### 12.2 COD Risk Mitigation

- Before COD order confirmed: OTP sent to customer's phone number.
- Customer submits OTP → order confirmed → enters kitchen queue.
- Risk (customer not home, refuses payment) accepted for now. Future: COD deposit option.

### 12.3 Refund Flow

1. Cancellation triggers refund calculation (policy in §11.3 / §11.4).
2. Refund record created: `refunds` table.
3. BullMQ job `process-refund` enqueued:
   - `attempts: 3`
   - `backoff: { type: 'exponential', delay: 5000 }` → retries at T+5s, T+10s, T+20s.
4. On success: `refunds.status = 'done'` → push notification to customer.
5. On all attempts failed: `refunds.status = 'failed'` → admin alert → customer sees "Refund pending — contact support."

### 12.4 Refund Table Schema

```sql
refunds (
  id              UUID PRIMARY KEY,
  order_id        UUID REFERENCES orders(id),
  amount_bdt      NUMERIC(10,2),
  status          ENUM('pending','retrying','done','failed','admin_resolved'),
  attempts        INT DEFAULT 0,
  max_attempts    INT DEFAULT 3,
  next_retry_at   TIMESTAMPTZ,
  last_error      TEXT,
  gateway_ref     VARCHAR,
  customer_id     UUID,
  created_at      TIMESTAMPTZ,
  updated_at      TIMESTAMPTZ
)
```

### 12.5 Admin Refund Dashboard Panel

- Lists all `status = 'failed'` refunds.
- Per row: customer, order, amount, attempts, last_error, timestamp.
- Actions:
  - **Manual Retry** — creates new BullMQ `process-refund` job.
  - **Mark Resolved** — admin confirms done outside system (bank transfer, etc.). Logs admin actor.

### 12.6 Customer Refund Status (Order History)

| Internal Status | Customer Sees |
|---|---|
| `pending` / `retrying` | "Refund processing" |
| `done` | "Refunded ৳X on [date]" |
| `failed` | "Refund pending — contact support" |
| `admin_resolved` | "Refunded ৳X (confirmed)" |

---

## 13. HR System

Operated by Admin and HR role from main branch.

### 13.1 Employee Management

- Add new employee: name, role, branch assignment, contact info, start date.
- Terminate employee: mark inactive, record end date, reason.
- Transfer employee: change branch assignment, log transfer history.
- Role change: update role, log who changed it and when.

### 13.2 Leave Management

- Employee submits leave request: dates, type (sick, annual, emergency).
- HR / Admin approves or rejects.
- Approved leave: employee session blocked for the leave period.
- Leave history visible per employee.

### 13.3 Cashier Coverage Enforcement

- No shift scheduling table. Coverage enforced entirely via Redis session registry.
- Min 1 online cashier rule: `cashier-coverage-check` job reads `branch:{id}:online_cashiers` set size.
- Job fires on two triggers: (1) periodic cron during branch hours, (2) immediate on cashier logout event.
- If set size = 0 during branch hours → alert sent to branch manager.
- Activity audit trail covered by `employee_history` and MongoDB action logs — no separate shift record.

### 13.4 History & Audit

- All HR actions logged: who did what, when, to whom.
- HR dashboard shows action feed per employee.

---

## 14. Reporting & Analytics

### 14.1 Branch Manager Reports (Daily)

- **Sales report:** total orders, revenue, items sold (breakdown by item).
- **Waste report:** all waste events (EOD online pool, chef-logged, expired, cancelled orders).
- **Inventory report:** current stock (online pool, offline pool, shelf, kitchen, raw mats).

### 14.2 Waste Log Sources

| Source | Who Logs | How |
|---|---|---|
| EOD unsold online pool | Auto-job | At branch close |
| Damaged/dropped item | Chef | Kitchen display input |
| Expired shelf item | Branch Manager or anyone | Manual entry |
| System-cancelled pickup | System | Triggered on system cancel event |
| Customer-cancelled pickup | System | On cancel confirm |
| Returned/rejected order | Cashier | At rejection |

### 14.3 Personal History (All Roles)

- Every user sees their own action history:
  - Cashier: orders confirmed/rejected.
  - Chef: orders prepared, waste logged.
  - DM: deliveries completed.
  - Customer: order history, refund status.
  - Branch Manager: inventory actions, reports.

### 14.4 Advanced Analytics (Admin)

All reports derive from existing Postgres tables — no new schema required.

#### Price History Dashboard
- Source: `item_prices` (full history, `set_by`, `effective_from`).
- Show: price trend per item over time, who changed it and when.
- Useful for: pricing audit, margin analysis.

#### Recipe Version Diff
- Source: `item_recipe_versions` + `item_recipe_lines`.
- Show: side-by-side diff between any two recipe versions per item — raw materials added, removed, quantity changed.
- Useful for: bakery manager awareness, cost impact of recipe changes.

#### Batch Yield Efficiency
- Source: `bakery_produce_batches.planned_qty` vs `produced_qty` per `produced_by`.
- Show: yield rate per batch, per bakery chef, per item, over time.
- Useful for: bakery staffing and waste attribution.

#### Chef Throughput Report
- Source: `kitchen_queue.completed_at − started_at` grouped by `assigned_chef_id`.
- Show: avg time per order per chef, orders completed per shift.
- Useful for: identifying bottlenecks, scheduling decisions.

#### Cashier Confirmation Speed
- Source: `orders.confirmed_at − orders.created_at` grouped by `confirmed_by`.
- Show: avg confirmation time per cashier, outliers flagged.
- Useful for: identifying slow responders before auto-reject fires.

#### DM Delivery Time Report
- Source: `delivery_tasks.completed_at − picked_up_at` grouped by `dm_id`.
- Show: avg delivery time per DM, per route, per period.
- Useful for: DM performance review, routing decisions.

#### Emergency Order Frequency
- Source: `emergency_bakery_orders` grouped by `branch_id + item_id`, over time.
- Show: which branches chronically request emergency stock for which items.
- Useful for: adjust daily dispatch allocations, reduce emergency order load.

#### Transfer Demand Map
- Source: `transfer_requests` grouped by `requesting_branch_id + source_branch_id + item_id`.
- Show: recurring transfer patterns between branches per item.
- Useful for: optimize daily dispatch splits, pre-empt shortfalls.

#### Coupon ROI
- Source: `coupons + customer_coupons + orders.discount_amount`.
- Show: total discount given, orders influenced, avg order value with/without coupon, net revenue impact.
- Useful for: campaign effectiveness review before renewing or pausing.

#### Customer Lifetime Value (LTV)
- Source: `orders` grouped by `customer_id`.
- Show: total spend, order count, avg order value, cancellation rate, first/last order date.
- Useful for: loyalty program design, high-value customer identification.

#### Refund Rate by Order Type
- Source: `refunds` joined to `orders.type`.
- Show: refund rate (refunds / orders) for online_pickup vs online_delivery vs offline.
- Useful for: policy review, gateway reliability tracking.

#### HR Turnover Report
- Source: `employee_history` filtered by `event_type = 'termination'`.
- Show: termination rate per branch, per role, per quarter. Average tenure at termination.
- Useful for: retention problem detection per branch.

#### Leave Pattern Alerts
- Source: `leave_requests` by `user_id + leave_type`.
- Show: sick leave frequency per employee, flag users above rolling average.
- Useful for: early HR intervention before absences cascade.

### 14.5 COGS & Gross Margin Reporting

Derived entirely from: `order_line_items`, `item_recipe_lines`, `raw_materials.unit_cost`, `item_prices`.

**Cost of Goods Sold (COGS) per order line:**
```
COGS per unit = SUM(raw_material.unit_cost × recipe_line.quantity_required)
                for all raw materials in item's current recipe version
```

**Gross margin per order:**
```
margin = order_line_items.unit_price − COGS_per_unit
margin% = margin / unit_price × 100
```

**Waste cost report:**
```
waste_cost = SUM(waste_logs.qty × item_prices.price)
             WHERE effective_from ≤ waste_logs.created_at
```

**Reports available:**
- Daily COGS vs revenue by branch (gross margin per branch).
- COGS trend over time (tracks when recipe changes impact unit cost).
- Waste cost in ৳ by source (EOD pool vs chef-logged vs expired).
- Margin per item (identify low-margin items for repricing or removal).

> Note: COGS for `insta_made` items uses current recipe version. COGS for `bakery_made` items uses `produce_batch.recipe_version_id` locked at batch start — more accurate for retrospective P&L.

### 14.6 Reservation Analytics

- Source: `reservations + reservation_items`.
- **Future demand view:** aggregate `reservation_items` by `event_date` to see how many units of each item are committed to upcoming events. Helps branch manager plan pool splits.
- **Reservation conversion rate:** `confirmed / (pending + hold + confirmed)` per period.
- **Cancellation rate by lead time:** how far in advance do customers cancel — useful for deposit policy design.
- Note: reservation items currently do NOT deduct from `branch_inventory`. This is a gap — see §19.

---

## 15. Notifications

| Event | Recipient | Channel |
|---|---|---|
| Order ready (chef marks done) | Online / Offline cashier | WebSocket (LAN or cloud) |
| Order locked by another cashier | Cashier B | WebSocket → UI toast |
| DM now free (was no DM available) | Online cashier | WebSocket push |
| Raw mat stock < threshold | Branch Manager + Admin | In-app + email |
| Order rejected + reason | Customer | Push notification / SMS |
| Order confirmed | Customer | Push notification |
| Refund processed | Customer | Push notification |
| Refund failed (all retries) | Admin | Push + email |
| Emergency bakery order status | Branch Manager | In-app |
| Partial bakery stock offer | Branch Manager | In-app (requires response) |
| Transfer request accepted/cancelled | Both branch managers | In-app |
| Kitchen busy | Online cashier | WebSocket |
| DM status update (in transit, delivered) | Customer | Push notification |
| Pickup order ready | Customer | Push notification |
| Pickup auto-queued to kitchen | System log (no user notif) | — |
| Branch close EOD report ready | Branch Manager | In-app |
| Mid-week raw mat request response | Branch Manager | In-app |

---

## 16. Auth & Sessions

### 16.1 Authentication

- JWT-based auth for all roles.
- Role encoded in token. Route guards enforce permissions.
- Refresh token rotation.
- All sessions logged for audit.

### 16.2 Online Cashier Session Registry

```
Redis key: branch:{branchId}:online_cashiers  → SET of cashierIds
Max size: 2 per branch
```

- Login attempt when set size = 2 → `403 SESSION_LIMIT`.
- On logout / session expiry → removed from set.
- Min-1 enforcement: cron job checks coverage during working hours → alerts manager if 0 cashiers active.

### 16.3 Order Lock Registry

```
Redis key: order:{orderId}:lock  → value: cashierId  → TTL: 60s
```

- `SET order:{id}:lock {cashierId} NX EX 60` — NX prevents overwrite.
- Heartbeat: frontend pings every 30s → `EXPIRE order:{id}:lock 60`.
- Heartbeat miss → TTL auto-expires → order back to queue.
- Explicit `DEL` on confirm or reject.

### 16.4 Customer Accounts

- Registration required to place online orders.
- Profile: name, phone (used for OTP), address book.
- Order history, refund status accessible after login.

---

## 17. Background Jobs (BullMQ)

| Job Name | Trigger | Action |
|---|---|---|
| `auto-reject-order` | 300s after order creation | Reject unconfirmed order, notify customer |
| `trigger-pickup-kitchen` | `pickup_time - prep_time - 5min` | Push scheduled pickup to kitchen queue |
| `process-refund` | On pickup cancellation | Call payment gateway refund. Retry ×3 with exponential backoff. |
| `eod-waste-log` | Branch close event | Log leftover online pool as waste per item |
| `eod-sales-report` | Branch close event | Generate and store daily sales report |
| `raw-mat-alert-check` | Daily cron / after each inventory deduction | Check all raw mats vs threshold. Alert if below. |
| `sync-retry-offline` | On reconnect / scheduled retry | Push offline event queue to Postgres with idempotency check |
| `refund-dead-letter-alert` | After all refund retries exhausted | Alert admin, set customer status to `refund_pending` |
| `cashier-coverage-check` | Cron during working hours | Verify min 1 cashier active per branch. Alert manager if 0. |

---

## 18. Tech Stack — Storage Decisions

### PostgreSQL (transactional, strong consistency)

- Orders + order line items (price snapshot included)
- Inventory (branch pools, shelf/kitchen counts, raw mat stock)
- Payments + refunds
- Employees, HR records
- Delivery tasks + transfer requests
- Kitchen queue
- Refund queue

### MongoDB (flexible, report-heavy)

- Item catalog (recipes, raw mat lists, prep times, branch permissions)
- Price history
- Activity logs / audit trail (all role actions)
- Sales reports, waste reports
- Customer order history
- Notification event log

### Redis

- Order locks (`SETNX` + TTL)
- Online cashier session registry per branch
- DM availability cache (current state per DM)
- Offline sync event queue buffer (short-term, until push to Postgres)

### BullMQ (job scheduler, backed by Redis)

- All scheduled and retry jobs (see §17)
- Dead-letter queue for failed refunds

### Socket.IO via NestJS WebSocket Gateway

- Chef → cashier order-ready events (cloud path)
- DM status updates to customer
- Inventory change broadcast to cashier screens
- Kitchen busy alerts
- LAN-only socket: offline POS ↔ kitchen display (local branch server, no internet)

### Local Branch Server (NUC / Raspberry Pi)

- Runs local NestJS instance
- Hosts local SQLite or LevelDB for offline inventory
- LAN WebSocket server for POS terminals + kitchen display
- Event queue buffer for cloud sync
- Idempotency key check before every cloud push

---

---

## 19. Schema Gaps & Required Fixes

These are blocking issues — features will silently break or can't be built without addressing them. Ordered by severity.

### 19.1 Missing Tables

| Gap | Feature Broken | Fix |
|---|---|---|
| No `branch_item_permissions` table | §2.3 — can't enforce branch-specific menus | Add `branch_item_permissions(id, branch_id, item_id, effective_from, set_by, created_at)` with unique index `(branch_id, item_id)` |
| No `cancellation_policies` table | §11.3/11.4 — policy is hardcoded; snapshot saved correctly, but policy not configurable from DB | Add `cancellation_policies(code, description, min_hours_before, refund_rate, initiator_type)` |

### 19.2 Missing Columns

| Table | Missing Field | Feature Broken | Fix |
|---|---|---|---|
| `items` | `description text`, `photo_url varchar(500)` | §2.1 — customer menu has no description or image | Add both columns |
| `branch_inventory` | `transfer_locked boolean default false`, `pending_transfer_id uuid ref transfer_requests` | §10.1 — "item blocked during transfer" has no DB mechanism | Add both columns; set `transfer_locked = true` when transfer request accepted, clear on confirm/cancel |
| `emergency_bakery_orders` | `bakery_dispatch_id uuid ref bakery_dispatches` | Traceability — can't link emergency order to its dispatch | Add column; set when dispatch created for the emergency batch |
| `raw_material_requests` | `escalation_count int default 0` | §3.6 — `escalated_at` loses first escalation time on second escalation | Add `escalation_count`; increment each time SLA fires |

### 19.3 Schema Contradictions

| Contradiction | Details | Resolution |
|---|---|---|
| Bakery DM delivery — schema vs features | `delivery_tasks` comment: "NOT bakery dispatch." `delivery_tasks.task_type` has no `bakery_delivery` value. But features.md §9.2 lists "Bakery daily delivery" as a DM task type. | **Decide:** does bakery use its own transport (schema says yes) or DM (features.md implies yes)? If own transport — remove from §9.2 task table. If DM — add `task_type = 'bakery_delivery'` and add `bakery_dispatch_id` to `delivery_tasks`. |
| `orders.otp_code` dual purpose | Single field serves COD pre-confirm OTP (online_delivery) AND pickup counter OTP (online_pickup). Both use same `otp_verified_at`. Functionally correct today; ambiguous at query time. | Rename to `otp_code` + add `otp_purpose varchar(20) [cod_confirm, pickup_counter]` or split into `cod_otp_code` / `pickup_otp_code`. |

### 19.4 Functional Gaps (No DB Mechanism)

| Gap | Feature Reference | Impact |
|---|---|---|
| No insta_made availability pre-computation | §3.2 — online pool for insta_made derived from raw_material_stock at query time | Expensive under concurrent load. Consider materialized view or cached availability updated on every stock deduction. |
| No return flow for refused COD delivery | §9 — customer refuses at door; DM returns order | No `delivery_return` status, no inventory credit-back, no waste log auto-trigger. Define return flow end-to-end. |
| Reservation items don't deduct inventory | §14.6 — reservation_items exist but don't touch branch_inventory | Events can be overbooked against available stock. Add inventory reservation at `reservations.status = confirmed`. |
| No notification table in Postgres | §15 — all notifications go to MongoDB | If MongoDB unavailable, notification history is inaccessible from main DB. Add `notifications(id, user_id, event_type, payload, sent_at, read_at)` in Postgres as fallback log. |
| Manager delegation gaps during leave | §5, §10 — transfer requests + raw mat requests not delegated | During manager leave, these flows stall. Consider expanding `manager_delegations.can_handle_transfers boolean` + `can_handle_raw_mat_requests boolean`. |

### 19.5 Background Jobs — Missing Triggers

| Job | Current Trigger | Gap |
|---|---|---|
| `raw-mat-alert-check` | Daily cron + after inventory deduction | No trigger after bakery dispatch confirm — bakery raw mat stock drops at batch produce but alert doesn't fire until next cron |
| `cashier-coverage-check` | Cron during working hours | No trigger on cashier logout — min-1 breach detected up to cron interval late |
| Transfer deadlock cleanup | None | If a transfer request goes `in_transit` and DM goes offline indefinitely, no timeout/escalation defined |

---

## Appendix: Resolved Design Issues

| # | Issue | Resolution |
|---|---|---|
| 1 | Offline POS ghosting | Local branch server on LAN = single source of truth for all POS terminals |
| 2 | Inventory split | Day-start pools (online/offline), never cross, restock = new stock event |
| 3 | Order locking | Redis SETNX + TTL + heartbeat + BullMQ auto-reject |
| 4 | Transfer deadlock | Directed lock (A→B blocks B→A) + recursive CTE cycle detection |
| 5 | Raw mat depletion | Per-order deduction + threshold alert + mid-week request flow |
| 6 | Price change mid-shift | Next-day effective + snapshot at order confirm |
| 7 | Shelf replenishment | Manual by branch manager or designated staff |
| 8 | Chef capacity + queue | Self-assign, 3-tier priority, kitchen busy alert |
| 9 | DM GPS tracking | Out of scope (future feature) |
| 10 | Partial order | Whole order rejected if any item unavailable. Reason returned to customer. |
| 11 | Pickup cancellation | Tiered refund policy (customer) + flat policy (system cancel) |
| 13 | Waste logging | Multi-source: auto, chef, manager, cashier, system cancel |
| N2 | Refund failure | BullMQ retry ×3 → dead-letter → admin dashboard + customer pending state |
| N6 | Restock pool selector | Manager declares at request time (not at delivery confirm) |
| N7 | Mid-week raw mat approval | Active admin approves (1 always active) |
| N8 | COD risk | OTP phone verify before confirm. Future: COD deposit. |
| N9 | Pickup prepay race | Hard-reserve at payment time. Cashier reject = 100% refund. |
| N10 | Branch close sequence | Defined 6-step close process |
| N11 | Pickup past closing hour | Blocked at order placement (pickup_time < close_time validation) |
