# Coffee Shop — Pages & Interaction Spec

> Format: page layout sketch + button → action table + flow diagrams for complex interactions.
> Diagrams are structural, not visual design.
> All API paths are illustrative — match your NestJS route naming.

---

## Schema Issue Resolution Map

| # | Issue | Status | Pages Change |
|---|-------|--------|--------------|
| 1 | Recipe version `effective_from` | ✅ Already in spec — §2.7 had `effective_from` column + min-tomorrow date picker before schema caught up | none |
| 2 | Coupon usage not tracked (`coupon_redemptions` needed) | 🔧 Fixed — §2.10 adds [Redemption History] drawer; §1.5 shows per-customer use count for multi-use coupons | §1.5, §2.10 |
| 3 | Raw-material consumption has no ledger | 🔧 Fixed — §5.6 adds [Movement Log] button + drawer showing all stock movements | §5.6 |
| 4 | `unit_cost` not historical — COGS accuracy limited | 🔧 Fixed — §2.15 COGS tab carries MVP caveat; no historical reconstruction | §2.15 |
| 5 | `insta_made_availability` refresh arch | ✅ Impl-only — queued BullMQ job, not per-mutation refresh; no pages impact | none |
| 6 | Reservation holds don't cover insta_made | 🔧 Fixed — Option A enforced: reservation item selector shows bakery_made only; §1.6 + §5.8 updated | §1.6, §5.8 |
| 7 | Emergency production qty semantics | 🔧 Fixed — §4.4 partial-offer flow explicitly sets `planned_qty = offered_qty` in the accept path | §4.4 |
| 8 | `bakery_dispatch_items` missing unique constraint | 🔧 Fixed — §4.3 dispatch modal validates one-batch-per-item before POST; error shown if duplicate | §4.3 |
| 9 | `transfer_requests` is single-item by design | ✅ Already in spec — modal is single-item; note added to clarify intentional design | §5.5 |
| 10 | Order cancellation missing `cancelled_by` / `cancellation_reason` | 🔧 Fixed — §1.4 [Cancel Order] now opens reason modal before POST; `cancelled_by` = customer/system set server-side | §1.4 |
| 11 | Refund policy snapshot fields missing | ✅ Already resolved in schema — `cancellation_policy_code` + `cancellation_policy_rate` in `refunds`; §2.14 updated to show policy column | §2.14 |
| 12 | `orders.total_amount` meaning unclear | 🔧 Fixed — naming standardized: Subtotal = gross line-item sum; Discount = coupon reduction; Total = net (Subtotal − Discount). §1.2 was already correct; §6.2 cashier view renamed | §6.2 |
| 13 | Employee branch/role history | ✅ Already in spec — §3.3/§2.4 show history table; app must write `employee_history` row in same tx as `users` update | none |
| 14 | Offline POS insta‑made uses `shelf_qty` (insta‑made has no shelf row) | 🔧 Fixed — §7.1 availability note split by item type; §7.2 deduction logic differentiated; local server sync scope documented | §7.1, §7.2 |
| 15 | Delegated cashier has no action UI in portal | 🔧 Fixed — §6.3 Delegated Actions Panel added; sidebar made explicit; covers all four delegation flags with conditional panels | §6 sidebar, §6.3 |
| 16 | Returned‑order review has no manager UI or fate decision | 🔧 Fixed — §5.7 adds per‑row [Mark Waste] / [Restock to Shelf] with finalize gate; §9.2 return flow auto‑creates `waste_logs` draft rows | §5.7, §9.2 |
| 17 | Emergency dispatch confirm uses pool‑split form even though pool was pre‑declared | 🔧 Fixed — §5.3 badges emergency dispatches [🚨 Emergency]; confirm drawer auto‑populates pool read‑only; sets `emergency_bakery_orders.confirmed_by` + `confirmed_at` | §5.3 |
| 18 | Cross‑branch DM assignment for transfers has no UI | 🔧 Fixed — §5.5 accept flow defines three DM paths; §6.1 cashier queue adds transfer DM task panel; §6.3 covers cross‑branch assign | §5.5, §6.1, §6.3 |

---

## Portal Map

```
┌─────────────────────────────────────────────────────────────────┐
│                  WHO LANDS WHERE AFTER LOGIN                    │
├──────────────────┬──────────────────────────────────────────────┤
│ Role             │ Portal root                                  │
├──────────────────┼──────────────────────────────────────────────┤
│ customer         │ /                  (public web app)          │
│ admin            │ /admin             (admin portal)            │
│ hr               │ /hr                (HR portal)               │
│ bakery_manager   │ /bakery            (bakery portal)           │
│ branch_manager   │ /branch            (branch portal)           │
│ online_cashier   │ /cashier           (cashier portal)          │
│ offline_cashier  │ /pos               (offline POS)             │
│ chef             │ /kitchen           (chef display)            │
│ delivery_man     │ /dm                (DM app)                  │
└──────────────────┴──────────────────────────────────────────────┘
```

```
/login  ──role check──▶  redirect to portal root
              │
              ▼
        if session active + valid → skip login, go direct
        if leave_request active + no delegation → block login (branch manager only)
```

---

## 0. Auth

### 0.1 Login
**Route:** `/login`  
**Role:** all

```
┌─────────────────────────────┐
│        [Logo]               │
│   Email:    [__________]    │
│   Password: [__________]    │
│             [Login]         │
└─────────────────────────────┘
```

| Button | API | Result |
|--------|-----|--------|
| [Login] | POST /auth/login | JWT issued → redirect to role portal |

**Flow:**
```
POST /auth/login { email, password }
        │
        ▼
   role extracted from token
        │
        ▼
   redirect to portal root
        │
        ├─ branch_manager + active leave + no delegation?
        │       → show "You are on leave. Delegate before logging in."
        │
        └─ all other cases → go to portal
```

---

## 1. Customer Web App

### 1.1 Menu / Home
**Route:** `/`  
**Role:** public (no auth required)

```
┌────────────────────────────────────────────────────────┐
│  [Logo]   [Cart 🛒 (count)]   [Login/Profile]          │
├────────────────────────────────────────────────────────┤
│  Branch selector: [Select Branch ▼]                    │
├────────────────────────────────────────────────────────┤
│  Filter: [All] [Bakery Made] [Insta Made]              │
├────────────────────────────────────────────────────────┤
│  ┌───────┐ ┌───────┐ ┌───────┐ ┌───────┐              │
│  │ photo │ │ photo │ │ photo │ │ photo │              │
│  │ name  │ │ name  │ │ name  │ │ name  │              │
│  │ price │ │ price │ │ price │ │ price │              │
│  │ [Add] │ │ [Add] │ │ [Add] │ │ [Add] │              │
│  └───────┘ └───────┘ └───────┘ └───────┘              │
└────────────────────────────────────────────────────────┘
```

**Data on load:** GET /menu?branchId=X (active items + today's price + availability from branch_item_permissions + branch_inventory / insta_made_availability)

| Action | Triggers | Result |
|--------|----------|--------|
| Select branch | GET /menu?branchId=X | Item grid refreshes for branch |
| [Add] on item | local cart state | Cart count increments |
| [+]/[-] on item | local cart state | Qty changes |
| Click item card | → Quick view drawer | See description, photo, price |
| [Cart 🛒] | → /cart | Navigate to cart |

**Rules:**
- Items where `branch_item_permissions.is_active = false` for selected branch → hidden.
- `bakery_made` items: show qty available from `branch_inventory.online_pool_qty`.
- `insta_made` items: show qty from `insta_made_availability`.
- 0 available → greyed out, no [Add] button.

---

### 1.2 Cart
**Route:** `/cart`  
**Role:** public

```
┌─────────────────────────────────────────────┐
│  Your Cart                                  │
├─────────────────────────────────────────────┤
│  Item A  x2   ৳200    [-] [+]   [Remove]    │
│  Item B  x1   ৳150    [-] [+]   [Remove]    │
├─────────────────────────────────────────────┤
│  Coupon: [____________] [Apply]             │
├─────────────────────────────────────────────┤
│  Subtotal:   ৳350                           │
│  Discount:   -৳50                           │
│  Total:      ৳300                           │
├─────────────────────────────────────────────┤
│  [← Continue Shopping]   [Checkout →]       │
└─────────────────────────────────────────────┘
```

| Button | Triggers | API | Result |
|--------|----------|-----|--------|
| [Apply] coupon | POST /coupons/validate | Discount shown or error |
| [Remove] | local state | Item removed |
| [-]/[+] | local state | Qty updated |
| [Checkout →] | → /checkout | Navigate |

---

### 1.3 Checkout
**Route:** `/checkout`  
**Role:** customer (must be logged in)

```
┌────────────────────────────────────────────────┐
│  Order Type:                                   │
│  ◉ Delivery   ○ Pickup                         │
├────────────────────────────────────────────────┤
│  IF DELIVERY:                                  │
│    Address: [select saved ▼] or [+ New]        │
│    Payment: ◉ Prepay  ○ COD                   │
│                                                │
│  IF PICKUP:                                    │
│    Pickup time: [date] [time]                  │
│    Payment: prepay only                        │
├────────────────────────────────────────────────┤
│  Order summary (readonly)                      │
├────────────────────────────────────────────────┤
│  [Place Order]                                 │
└────────────────────────────────────────────────┘
```

**Flow — COD order:**
```
[Place Order]
      │
      ▼
POST /orders { type: online_delivery, payment_method: cod, ... }
      │
      ▼
OTP sent to customer phone
      │
      ▼
OTP modal opens: "Enter OTP sent to +880..."
      │
      ▼ OTP entered
POST /orders/:id/verify-cod-otp { otp }
      │
      ▼
order.cod_otp_verified_at set
      │
      ▼
→ /orders/:id/tracking
```

**Flow — Prepay order:**
```
[Place Order]
      │
      ▼
POST /orders { type: online_delivery, payment_method: prepay, ... }
      │
      ▼
→ Payment gateway redirect
      │
      ▼
payment captured → POST /payments/confirm (webhook)
      │
      ▼
→ /orders/:id/tracking
```

**Flow — Scheduled Pickup:**
```
[Place Order]
      │
      ▼
POST /orders { type: online_pickup, pickup_time: ..., payment_method: prepay }
      │
      ▼
raw_material_reserves created (insta_made)
OR branch_inventory.online_pool_qty decremented (bakery_made)
      │
      ▼
→ /orders/:id/tracking
kitchen queue entry auto-scheduled at pickup_time - prep_time
```

---

### 1.4 Order Tracking
**Route:** `/orders/:id/tracking`  
**Role:** customer

```
┌──────────────────────────────────────────┐
│  Order #1234   [status badge]            │
├──────────────────────────────────────────┤
│  Progress stepper:                       │
│  ● Placed → ● Confirmed → ○ Making       │
│  ○ Ready  → ○ Delivered                  │
├──────────────────────────────────────────┤
│  Items (readonly)                        │
│  Total: ৳300                             │
├──────────────────────────────────────────┤
│  IF status = pending:                    │
│    [Cancel Order]                        │
│                                          │
│  IF type = online_pickup + status=ready: │
│    Show: pickup OTP code                 │
│                                          │
│  IF type = delivery + DM assigned:       │
│    Show: DM name + phone                 │
└──────────────────────────────────────────┘
```

**Real-time:** WS subscription to `order:{id}:status` → stepper updates live.

| Button | API | Result |
|--------|-----|--------|
| [Cancel Order] | Modal → POST /orders/:id/cancel | Reason captured → cancellation policy applied → refund created if prepay |

**[Cancel Order] flow (Issue #10 — captures cancellation_reason; cancelled_by set server-side as customer):**
```
[Cancel Order]
      │
      ▼
┌─ Confirm Cancellation ─────────────────────┐
│ Are you sure you want to cancel order #X?  │
│                                             │
│ Reason (optional):                          │
│  ◉ Changed my mind                         │
│  ○ Ordered by mistake                      │
│  ○ Waiting too long                        │
│  ○ Other: [_____________________]          │
│                                             │
│             [Keep Order]  [Cancel Order]   │
└─────────────────────────────────────────────┘
      │ [Cancel Order]
      ▼
POST /orders/:id/cancel { cancellation_reason }
      │
      ▼
server sets: cancelled_by = null (customer-initiated)
             cancellation_reason = submitted reason
cancellation policy evaluated → refund row created if prepay
Customer WS push: "Order cancelled"
```

---

### 1.5 Profile + Order History
**Route:** `/profile`  
**Role:** customer

```
┌─────────────────────────────────────┐
│  Name: [editable]   [Save]          │
│  Phone: [readonly]                  │
│  Email: [editable]                  │
├─────────────────────────────────────┤
│  Saved Addresses         [+ Add]    │
│  Home: 123 Abc St   [Edit][Delete]  │
│  Office: 456 Xyz Ave [Edit][Delete] │
├─────────────────────────────────────┤
│  My Coupons                              │
│  CODE123 — 20% off (expires 30 Aug)     │
│  MULTI5  — ৳50 off  Used: 1 of 3 times  │
├─────────────────────────────────────┤
│  Order History                      │
│  #1234 | 10 Aug | ৳300 | Delivered  │
│  #1100 | 5 Aug  | ৳150 | Cancelled  │
│                  [View] per row      │
└─────────────────────────────────────┘
```

| Button | API | Result |
|--------|-----|--------|
| [Save] profile | PATCH /customers/me | Toast "Saved" |
| [+ Add] address | Modal → POST /customer-addresses | Address added |
| [Edit] address | Modal → PATCH /customer-addresses/:id | Updated |
| [Delete] address | DELETE /customer-addresses/:id | Removed |
| [View] order | → /orders/:id/tracking | Navigate |

**Coupon usage rule (Issue #2):** "Used: X of Y times" shown only when `coupons.max_uses_per_customer > 1`. Count sourced from `COUNT(coupon_redemptions WHERE customer_id = me AND coupon_id = X)`. Single-use coupons (default) show no counter — status flips to `used` on first redemption.

---

### 1.6 Reservation Request
**Route:** `/reservations`  
**Role:** customer (logged in)

```
┌──────────────────────────────────────────┐
│  Book a Party / Event                    │
├──────────────────────────────────────────┤
│  Branch:     [select ▼]                  │
│  Date:       [date picker]               │
│  Time:       [time picker]               │
│  Guests:     [number]                    │
│  Items:      [bakery_made item selector + qty]   │
│              ℹ️ Only bakery-made items available  │
│              for reservations.                    │
│  Notes:      [textarea]                           │
│              [Submit Request]                     │
├──────────────────────────────────────────┤
│  My Reservations                         │
│  12 Sep | 7pm | 20 guests | Pending      │
│  5 Aug  | 6pm | 10 guests | Confirmed    │
└──────────────────────────────────────────┘
```

| Button | API | Result |
|--------|-----|--------|
| [Submit Request] | POST /reservations | `status = pending`. Branch manager notified via WS. |
| [Cancel] (if pending/hold) | PATCH /reservations/:id/cancel | `reservation_inventory_holds` released |

**Reservation item restriction (Issue #6 — Option A):** Item selector filters `items WHERE type = 'bakery_made' AND branch_item_permissions.is_active = true`. Insta-made items are excluded because `reservation_inventory_holds` deducts from `branch_inventory.offline_pool_qty`, which only tracks bakery_made stock. Server validates `item.type = 'bakery_made'` on POST; reject with 422 if violated.

---

## 2. Admin Portal

**Sidebar:**
```
┌─────────────────┐
│ ☰ Admin         │
│ ─────────────── │
│ 📊 Dashboard    │
│ 🏪 Branches     │
│ 👤 Users        │
│ 🍰 Items        │
│ 🧂 Raw Materials│
│ 🔐 Permissions  │
│ 🏷️  Coupons      │
│ 📋 Policies     │
│ 📦 RM Requests  │
│ 🚚 RM Dispatch  │
│ 💸 Refunds      │
│ 📈 Analytics    │
└─────────────────┘
```

---

### 2.1 Admin Dashboard
**Route:** `/admin`  

```
┌────────────────────────────────────────────────────────┐
│  KPI Cards                                             │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐  │
│  │ Orders   │ │ Revenue  │ │ Waste ৳  │ │ Refunds  │  │
│  │ today    │ │ today    │ │ today    │ │ pending  │  │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘  │
├────────────────────────────────────────────────────────┤
│  🔴 Alerts                                             │
│  • RM Request #45 — escalated 2x (from Branch A)       │
│  • Refund #12 — failed 3x (admin resolve needed)       │
│  • Raw mat: Flour < threshold at Branch B              │
├────────────────────────────────────────────────────────┤
│  Recent RM Requests (pending)         [View All →]     │
│  Branch A | Flour 20kg | 2h ago | [Approve][Reject]    │
├────────────────────────────────────────────────────────┤
│  Recent Failed Refunds                [View All →]     │
│  Order #99 | ৳300 | 3 attempts | [Resolve]             │
└────────────────────────────────────────────────────────┘
```

**Data on load:**
- GET /analytics/kpis?period=today
- GET /alerts (RM request escalations, refund failures, low stock)
- GET /raw-material-requests?status=pending&limit=5
- GET /refunds?status=failed&limit=5

| Button | Triggers | Result |
|--------|----------|--------|
| [Approve] RM request | PATCH /raw-material-requests/:id/approve | Status → approved. Branch manager notified. |
| [Reject] RM request | Modal (note) → PATCH /raw-material-requests/:id/reject | Status → rejected. |
| [Resolve] refund | Modal → PATCH /refunds/:id/resolve | `status = admin_resolved`. |
| [View All →] | Navigate to section | |

---

### 2.2 Branches
**Route:** `/admin/branches`  

```
┌────────────────────────────────────────────────────────┐
│  Branches                          [+ New Branch]      │
├──────┬───────────┬──────┬──────────┬───────────────────┤
│ Name │ Type      │ Status│ Manager │ Actions           │
├──────┼───────────┼──────┼──────────┼───────────────────┤
│ A    │ regular   │ active│ John    │ [Edit] [Archive]  │
│ B    │ regular   │ active│ Sara    │ [Edit] [Archive]  │
│ Main │ main      │ active│ —       │ [Edit]            │
│ Bkry │ bakery    │ active│ Ali     │ [Edit]            │
└──────┴───────────┴──────┴──────────┴───────────────────┘
```

| Button | Triggers | API | Result |
|--------|----------|-----|--------|
| [+ New Branch] | Modal (form) | POST /branches | Branch created |
| [Edit] | Modal (prefilled) | PATCH /branches/:id | Branch updated |
| [Archive] | Confirm dialog | PATCH /branches/:id {status: archived} | Row greyed |

**New/Edit branch modal fields:** name, type, address, timezone, open_time, close_time, max_chefs, kitchen_busy_threshold, assign manager (user select).

---

### 2.3 Users
**Route:** `/admin/users`  

```
┌────────────────────────────────────────────────────────────┐
│  Users       Filter: [Role ▼] [Branch ▼] [Status ▼]       │
│                                          [+ Add Employee]  │
├────────┬────────┬────────────────┬────────┬────────────────┤
│ Name   │ Role   │ Branch         │ Status │ Actions        │
├────────┼────────┼────────────────┼────────┼────────────────┤
│ John   │ branch_│ Branch A       │ active │[View][Transfer]│
│        │ manager│                │        │[Terminate]     │
│ Sara   │ chef   │ Branch B       │ active │[View][Transfer]│
│        │        │                │        │[Terminate]     │
└────────┴────────┴────────────────┴────────┴────────────────┘
```

| Button | Triggers | API | Result |
|--------|----------|-----|--------|
| [+ Add Employee] | → /hr/employees/new | HR handles creation |
| [View] | → /admin/users/:id | User detail page |
| [Transfer] | Modal: pick new branch + role | POST /employee-history | `employee_history` row created, `users.branch_id` updated |
| [Terminate] | Modal: reason field | PATCH /users/:id/terminate | `status = terminated`, `end_date` set, `employee_history` created |

---

### 2.4 User Detail
**Route:** `/admin/users/:id`  

```
┌──────────────────────────────────────────────┐
│  John Doe — Branch Manager — Branch A        │
│  Status: Active   Started: 1 Jan 2024        │
│                              [Terminate]      │
├──────────────────────────────────────────────┤
│  Employment History                          │
│  1 Jan 24  | Hire        | Branch A | Manager│
│  1 Mar 24  | Role Change | — → Manager       │
├──────────────────────────────────────────────┤
│  Leave Requests                              │
│  10 Aug | Sick | 2 days | Approved           │
└──────────────────────────────────────────────┘
```

**Data:** GET /users/:id, GET /employee-history?userId=X, GET /leave-requests?userId=X

---

### 2.5 Items
**Route:** `/admin/items`  

```
┌──────────────────────────────────────────────────┐
│  Items        Filter: [Type ▼] [Status ▼]        │
│                                   [+ New Item]   │
├───────────┬──────────────┬────────┬──────────────┤
│ Name      │ Type         │ Price  │ Actions      │
├───────────┼──────────────┼────────┼──────────────┤
│ Croissant │ bakery_made  │ ৳120   │[Edit][Price] │
│           │              │        │[Recipe]      │
│ Latte     │ insta_made   │ ৳150   │[Edit][Price] │
│           │              │        │[Recipe]      │
└───────────┴──────────────┴────────┴──────────────┘
```

| Button | Triggers | API | Result |
|--------|----------|-----|--------|
| [+ New Item] | Modal | POST /items | Item created, price + recipe still needed |
| [Edit] | Modal | PATCH /items/:id | Updated |
| [Price] | → /admin/items/:id/prices | Price history page |
| [Recipe] | → /admin/items/:id/recipe | Recipe version page |

**New/Edit item modal:** name, description, photo_url (upload), type, prep_time.

---

### 2.6 Item — Price History
**Route:** `/admin/items/:id/prices`  

```
┌──────────────────────────────────────────────────┐
│  Croissant — Price History     [Set New Price]   │
├────────────────┬─────────┬────────────────────────┤
│ Effective From │ Price   │ Set By                 │
├────────────────┼─────────┼────────────────────────┤
│ 10 Aug 2026    │ ৳120    │ Admin (current)        │
│ 1 Jun 2026     │ ৳100    │ Admin                  │
│ 1 Jan 2026     │ ৳90     │ Admin                  │
└────────────────┴─────────┴────────────────────────┘
```

**[Set New Price] flow:**
```
[Set New Price]
      │
      ▼
┌─ Modal ──────────────────┐
│ Item: Croissant (locked) │
│ Price: [________]        │
│ Effective From: [date]   │
│ (min: tomorrow)          │
│ [Cancel] [Save]          │
└──────────────────────────┘
      │ [Save]
      ▼
POST /item-prices { item_id, price, effective_from }
      │
      ▼
New row in table. Toast "Price scheduled for [date]"
```

---

### 2.7 Item — Recipe Versions
**Route:** `/admin/items/:id/recipe`  

```
┌──────────────────────────────────────────────────┐
│  Croissant — Recipe                              │
│                         [Create New Version]     │
├──────────┬────────────────┬──────────────────────┤
│ Version  │ Effective From │ Status               │
├──────────┼────────────────┼──────────────────────┤
│ v3       │ 11 Aug 2026    │ ● CURRENT   [View]   │
│ v2       │ 1 Jun 2026     │ archived    [View]   │
│ v1       │ 1 Jan 2026     │ archived    [View]   │
└──────────┴────────────────┴──────────────────────┘
```

**[View] → recipe line drawer:**
```
┌─ Recipe v3 ──────────────────────────┐
│ Raw Material    │ Qty per unit        │
│ Flour           │ 0.150 kg            │
│ Butter          │ 0.080 kg            │
│ Eggs            │ 2 pcs               │
└──────────────────────────────────────┘
```

**[Create New Version] flow:**
```
[Create New Version]
      │
      ▼
Opens full-page form (or large modal):
  - Pre-populated with current version lines
  - Admin edits quantities, adds/removes materials
  - effective_from: [date] (min: tomorrow)
      │
      ▼
POST /item-recipe-versions { item_id, lines: [...], effective_from }
      │
      ▼
New version created, is_current flipped on effective_from date (via job)
Bakery manager + branch managers notified via WS / notification_log
```

---

### 2.8 Raw Materials
**Route:** `/admin/raw-materials`  

```
┌──────────────────────────────────────────────────────────┐
│  Raw Materials                         [+ New Material]  │
├────────┬──────┬──────────┬───────────────┬───────────────┤
│ Name   │ Unit │ Unit Cost│ Alert (days)  │ Actions       │
├────────┼──────┼──────────┼───────────────┼───────────────┤
│ Flour  │ kg   │ ৳50      │ 3             │ [Edit]        │
│ Milk   │ L    │ ৳30      │ 2             │ [Edit]        │
└────────┴──────┴──────────┴───────────────┴───────────────┘
```

**[Edit] modal:** name, unit, unit_cost, alert_threshold_days.

---

### 2.9 Branch Item Permissions
**Route:** `/admin/permissions`  

```
┌──────────────────────────────────────────────────────────┐
│  Branch Item Permissions                                 │
│  Branch: [Branch A ▼]              [Manage Permissions]  │
├────────────────┬───────────────┬───────────────────────  │
│ Item           │ Status Today  │ Next Change             │
├────────────────┼───────────────┼─────────────────────────┤
│ Croissant      │ ✅ Active     │ —                       │
│ Almond Tart    │ ✅ Active     │ Revoked from 11 Aug     │
│ Latte          │ ❌ Inactive   │ —                       │
└────────────────┴───────────────┴─────────────────────────┘
```

**[Manage Permissions] → drawer:**
```
┌─ Branch A Permissions ──────────────────────────────┐
│ Item           │ Permitted? │ Effective From         │
│ Croissant      │ [✅ toggle]│ already active         │
│ Latte          │ [❌ toggle]│ [date picker] if on    │
│ Almond Tart    │ [✅ toggle]│ [date picker] if off   │
│                                                      │
│ [Save Changes]                                       │
└──────────────────────────────────────────────────────┘
      │ [Save Changes]
      ▼
POST /branch-item-permissions (batch upsert)
      │
      ▼
Toast "Changes scheduled". Takes effect on effective_from dates.
```

---

### 2.10 Coupons
**Route:** `/admin/coupons`  

```
┌────────────────────────────────────────────────────────┐
│  Coupons                                 [+ New Coupon]│
├────────┬────────┬───────┬──────────┬────────┬──────────┤
│ Code   │ Type   │ Value │ Uses (total) │ Status │ Actions              │
├────────┼────────┼───────┼──────────────┼────────┼──────────────────────┤
│ EID20  │ %      │ 20%   │ 45/100       │ active │[Edit][⏸][History]   │
│ FLAT50 │ fixed  │ ৳50   │ 12/∞         │ active │[Edit][⏸][History]   │
│ AUTO10 │ %      │ 10%   │ —/∞          │ active │[Edit][⏸][History]   │
│        │ (auto) │       │              │        │                      │
└────────┴────────┴───────┴──────────────┴────────┴──────────────────────┘
```

| Button | API | Result |
|--------|-----|--------|
| [+ New Coupon] | Modal → POST /coupons | Created |
| [Edit] | Modal → PATCH /coupons/:id | Updated |
| [⏸ Pause] | PATCH /coupons/:id {status: paused} | Coupon inactive immediately |
| [History] | → drawer | Redemption history for this coupon |

**Coupon modal fields:** code, type (percentage/fixed), value, min_order_amt, public (auto-apply), max_uses_total, max_uses_per_customer, valid_from, valid_until.

**Uses column (Issue #2):** `COUNT(coupon_redemptions WHERE coupon_id = X)` / `max_uses_total`. Not from `customer_coupons.used_at` — that table is the customer wallet only, not the audit trail.

**[History] drawer:**
```
┌─ EID20 — Redemption History ────────────────────────────────┐
│  Total used: 45 / 100                                        │
├───────────┬──────────────┬──────────────┬────────────────────┤
│ Customer  │ Order        │ Discount ৳   │ Redeemed At        │
├───────────┼──────────────┼──────────────┼────────────────────┤
│ Rina      │ #1234        │ ৳50          │ 10 Aug 2:31pm      │
│ Karim     │ #1220        │ ৳50          │ 10 Aug 1:15pm      │
└───────────┴──────────────┴──────────────┴────────────────────┘
```
GET /coupon-redemptions?couponId=X&limit=50  
Source: `coupon_redemptions` table. Shows customer name, order ref, discount_amount, redeemed_at.  
For multi-use coupons (max_uses_per_customer > 1) → per-customer count shown in a grouped sub-view.

---

### 2.11 Cancellation Policies
**Route:** `/admin/policies`  

```
┌──────────────────────────────────────────────────────────────────┐
│  Cancellation Policies                                           │
├──────────────┬───────────┬───────────┬──────────┬───────────────┤
│ Code         │ Initiator │ Window    │ Refund % │ Actions       │
├──────────────┼───────────┼───────────┼──────────┼───────────────┤
│ CUST_GT3H    │ customer  │ > 3h      │ 100%     │ [Edit]        │
│ CUST_2H_3H   │ customer  │ 2h–3h     │ 70%      │ [Edit]        │
│ CUST_30M_2H  │ customer  │ 30m–2h    │ 50%      │ [Edit]        │
│ CUST_LT30M   │ customer  │ < 30m     │ 0% (🚫)  │ [Edit]        │
│ SYS_GT30M    │ system    │ > 30m     │ 50%      │ [Edit]        │
│ SYS_LT30M    │ system    │ < 30m     │ 0%       │ [Edit]        │
└──────────────┴───────────┴───────────┴──────────┴───────────────┘
```

**[Edit] modal:** refund_rate, min_hours_before, max_hours_before, is_cancellable. Code not editable.

---

### 2.12 Raw Material Requests
**Route:** `/admin/rm-requests`  

```
┌────────────────────────────────────────────────────────────────┐
│  Raw Material Requests   Filter: [Status ▼] [Branch ▼]        │
├─────────┬──────────┬──────────┬──────┬─────────┬──────────────┤
│ Branch  │ Material │ Qty      │ Esc. │ Status  │ Actions      │
├─────────┼──────────┼──────────┼──────┼─────────┼──────────────┤
│ A       │ Flour    │ 20 kg    │ 2x   │ pending │[✅ Approve]  │
│         │          │          │      │         │[❌ Reject]   │
│ B       │ Milk     │ 10 L     │ 0x   │ pending │[✅ Approve]  │
│         │          │          │      │         │[❌ Reject]   │
│ A       │ Sugar    │ 5 kg     │ 0x   │ approved│ dispatched   │
└─────────┴──────────┴──────────┴──────┴─────────┴──────────────┘
```

**[Approve] flow:**
```
[Approve]
    │
    ▼
PATCH /raw-material-requests/:id/approve
    │
    ▼
status → approved
branch manager notified
row updates in table
```

**[Reject] flow:**
```
[Reject]
    │
    ▼
Modal: "Reason for rejection: [textarea]" [Cancel][Reject]
    │
    ▼
PATCH /raw-material-requests/:id/reject { reason }
    │
    ▼
status → rejected. Branch manager notified.
```

---

### 2.13 Raw Material Dispatch
**Route:** `/admin/rm-dispatch`  

```
┌──────────────────────────────────────────────────────────┐
│  Raw Material Dispatches            [Create Dispatch]    │
├──────────┬──────────┬────────────┬──────────┬───────────┤
│ Date     │ Branch   │ Type       │ Status   │ Actions   │
├──────────┼──────────┼────────────┼──────────┼───────────┤
│ 10 Aug   │ Branch A │ mid_week   │dispatched│ [View]    │
│ 7 Aug    │ Branch B │ weekly     │ confirmed│ [View]    │
└──────────┴──────────┴────────────┴──────────┴───────────┘
```

**[Create Dispatch] flow:**
```
[Create Dispatch]
      │
      ▼
┌─ Modal Step 1 ─────────────────────┐
│ Destination Branch: [select ▼]     │
│ Type: ◉ Weekly  ○ Mid-week         │
│ Link to RM Request: [select ▼]     │
│ (auto-populated if mid_week)       │
└────────────────────────────────────┘
      │ [Next]
      ▼
┌─ Modal Step 2 ─────────────────────┐
│ Add materials:                     │
│ [Material ▼] Qty: [__] [+ Add]     │
│ Flour — 20 kg                 [x]  │
│ Sugar — 5 kg                  [x]  │
│             [Cancel] [Dispatch]    │
└────────────────────────────────────┘
      │ [Dispatch]
      ▼
POST /raw-material-dispatches { ... items }
      │
      ▼
status = dispatched. Branch manager notified.
```

---

### 2.14 Refunds (Failed Queue)
**Route:** `/admin/refunds`  

```
┌──────────────────────────────────────────────────────────────┐
│  Refunds       Filter: [Status ▼]                            │
├──────────┬────────┬──────────┬──────────┬────────────────────┤
│ Order    │ Amount │ Policy         │ Rate  │ Attempts │ Status   │ Actions             │
├──────────┼────────┼────────────────┼───────┼──────────┼──────────┼─────────────────────┤
│ #1234    │ ৳300   │ CUST_GT3H      │ 100%  │ 3/3      │ failed   │[🔁 Retry][✅Resolve]│
│ #1100    │ ৳150   │ CUST_2H_3H     │ 70%   │ 2/3      │ retrying │ (auto-retrying)     │
│ #980     │ ৳200   │ SYS_GT30M      │ 50%   │ 3/3      │ failed   │[🔁 Retry][✅Resolve]│
└──────────┴────────┴────────────────┴───────┴──────────┴──────────┴─────────────────────┘
```

| Button | Triggers | API | Result |
|--------|----------|-----|--------|
| [🔁 Retry] | POST /refunds/:id/retry | Resets attempts, queues gateway call |
| [✅ Resolve] | Modal: "Mark as manually resolved? (e.g. bank transfer done)" → PATCH /refunds/:id/resolve | `status = admin_resolved`, `resolved_by` set |

**Policy snapshot (Issue #11 — ✅ already in schema):** `refunds.cancellation_policy_code` + `refunds.cancellation_policy_rate` are snapshotted at cancellation time. Policy/Rate columns here read from those snapshot fields — not from the live `cancellation_policies` table. Historical accuracy preserved even if policy rates change later.

---

### 2.15 Analytics
**Route:** `/admin/analytics`  

```
┌────────────────────────────────────────────────────────────┐
│  Analytics   Period: [Today ▼] [This Week] [Custom range]  │
├────────────────────────────────────────────────────────────┤
│  Tab: [Sales] [COGS & Margin] [Waste] [Staff] [Inventory]  │
├────────────────────────────────────────────────────────────┤
│  SALES TAB:                                                │
│  Revenue by branch (bar chart data)                        │
│  Top items by qty sold (table)                             │
│  Order type split: delivery / pickup / offline (donut)     │
├────────────────────────────────────────────────────────────┤
│  COGS TAB:                                                 │
│  COGS vs Revenue by branch (grouped bar)                   │
│  Margin % per item (sorted table)                          │
│  ⚠️ MVP: COGS uses current raw_materials.unit_cost.         │
│  Historical accuracy not guaranteed if unit costs change.  │
├────────────────────────────────────────────────────────────┤
│  WASTE TAB:                                                │
│  Waste ৳ by source (eod / chef / expired / returned)       │
│  Waste by branch over time (line)                          │
├────────────────────────────────────────────────────────────┤
│  STAFF TAB:                                                │
│  Chef throughput (orders/hr)                               │
│  DM delivery time (avg)                                    │
│  Cashier confirmation speed                                │
├────────────────────────────────────────────────────────────┤
│  INVENTORY TAB:                                            │
│  Emergency order frequency per branch                      │
│  Transfer demand map (branch pairs)                        │
│  Raw mat alert history                                     │
└────────────────────────────────────────────────────────────┘
```

All tabs → GET /analytics/:tab?from=...&to=...&branchId=... (optional filter)  
No mutation on this page. Read-only.

---

## 3. HR Portal

**Sidebar:** Dashboard | Employees | Leave Requests

### 3.1 HR Dashboard
**Route:** `/hr`  

```
┌──────────────────────────────────────────────────────────┐
│  HR Overview                                             │
│  Active: 42   On Leave: 3   Terminated this month: 1    │
├──────────────────────────────────────────────────────────┤
│  Pending Leave Requests                    [View All →]  │
│  John | sick | 11–13 Aug | [Approve][Reject]             │
│  Sara | annual | 15 Aug  | [Approve][Reject]             │
├──────────────────────────────────────────────────────────┤
│  Recent Activity                                         │
│  Ali transferred to Branch B (by HR, 9 Aug)             │
│  Rina role changed to online_cashier (9 Aug)             │
└──────────────────────────────────────────────────────────┘
```

---

### 3.2 Employees
**Route:** `/hr/employees`  

```
┌───────────────────────────────────────────────────────────┐
│  Employees   Filter: [Role ▼][Branch ▼][Status ▼]        │
│                                        [+ Add Employee]   │
├────────┬─────────────────┬──────────┬────────┬───────────┤
│ Name   │ Role            │ Branch   │ Status │ Actions   │
├────────┼─────────────────┼──────────┼────────┼───────────┤
│ John   │ branch_manager  │ Branch A │ active │ [View]    │
│ Sara   │ chef            │ Branch B │ active │ [View]    │
│ Ali    │ delivery_man    │ Branch A │ active │ [View]    │
└────────┴─────────────────┴──────────┴────────┴───────────┘
```

**[+ Add Employee] flow:**
```
[+ Add Employee]
      │
      ▼
┌─ Form page: /hr/employees/new ────────────┐
│ Name, Email, Phone, Password (temp)       │
│ Role: [select ▼]                          │
│ Branch: [select ▼]                        │
│ Start Date: [date]                        │
│                          [Create Employee]│
└───────────────────────────────────────────┘
      │
      ▼
POST /users { ...fields }
employee_history row: { event_type: 'hire', to_branch_id, to_role }
      │
      ▼
→ /hr/employees/:id
```

---

### 3.3 Employee Detail
**Route:** `/hr/employees/:id`  

```
┌──────────────────────────────────────────────────────┐
│  John Doe                                            │
│  Role: Branch Manager | Branch A | Active            │
│  Start: 1 Jan 2024                                   │
│  [Transfer] [Role Change] [Terminate]                │
├──────────────────────────────────────────────────────┤
│  Employment History                                  │
│  10 Aug | Role Change | Cashier → Branch Manager     │
│  1 Jan  | Hire        | Branch A                     │
├──────────────────────────────────────────────────────┤
│  Leave History                                       │
│  5–7 Aug | Sick | Approved (by HR, 4 Aug)            │
└──────────────────────────────────────────────────────┘
```

| Button | Triggers | API | Result |
|--------|----------|-----|--------|
| [Transfer] | Modal: new branch + new role | PATCH /users/:id, POST /employee-history | Branch + role updated, history logged |
| [Role Change] | Modal: new role only | PATCH /users/:id, POST /employee-history | Role updated, history logged |
| [Terminate] | Modal: reason + end_date | PATCH /users/:id/terminate | `status = terminated`, history logged |

---

### 3.4 Leave Requests
**Route:** `/hr/leave-requests`  

```
┌──────────────────────────────────────────────────────────┐
│  Leave Requests    Filter: [Status ▼] [Role ▼]           │
├────────┬──────────┬─────────────┬──────────┬────────────┤
│ Employee│ Type    │ Dates       │ Status   │ Actions    │
├────────┼──────────┼─────────────┼──────────┼────────────┤
│ John   │ sick     │ 11–13 Aug   │ pending  │[✅][❌]    │
│ Sara   │ annual   │ 15 Aug      │ pending  │[✅][❌]    │
│ Ali    │ emergency│ 10 Aug      │ approved │ —          │
└────────┴──────────┴─────────────┴──────────┴────────────┘
```

**[✅ Approve] flow — branch_manager leave triggers delegation check:**
```
[Approve]
      │
      ▼
employee.role == 'branch_manager'?
      │
  YES ▼
  Modal: "Branch manager leave requires delegation setup."
  "Delegation will be configured by the manager before their leave starts."
  [Approve Anyway]
      │
  NO  ▼
PATCH /leave-requests/:id/approve
      │
      ▼
status → approved. Employee notified.
```

---

## 4. Bakery Portal

**Sidebar:** Dashboard | Batches | Dispatches | Emergency Orders

### 4.1 Bakery Dashboard
**Route:** `/bakery`  

```
┌────────────────────────────────────────────────────────────┐
│  Bakery — Today: [date]                                    │
├───────────────────────────┬────────────────────────────────┤
│  Today's Batches          │  Pending Emergency Orders      │
│  Croissant: 200 planned   │  Branch A: 50 Croissants 🔴   │
│  Almond Tart: 100 planned │  Branch B: 30 Tarts 🟡        │
│  [Go to Batches]          │  [Go to Emergency Orders]      │
├───────────────────────────┴────────────────────────────────┤
│  Today's Dispatches                                        │
│  Branch A: draft  [Finalize & Dispatch]                    │
│  Branch B: dispatched                                      │
└────────────────────────────────────────────────────────────┘
```

---

### 4.2 Produce Batches
**Route:** `/bakery/batches`  

```
┌──────────────────────────────────────────────────────────────┐
│  Batches   Date: [10 Aug ▼]              [+ Plan New Batch]  │
├──────────┬──────────┬───────────┬──────────┬────────────────┤
│ Item     │ Planned  │ Produced  │ Status   │ Actions        │
├──────────┼──────────┼───────────┼──────────┼────────────────┤
│ Croissant│ 200      │ —         │ planned  │[Start][Edit]   │
│ Alm. Tart│ 100      │ —         │ planned  │[Start][Edit]   │
│ Muffin   │ 50       │ 50        │ ready    │[Mark Dispatch] │
└──────────┴──────────┴───────────┴──────────┴────────────────┘
```

**[+ Plan New Batch] modal:** item, produce_date, planned_qty. → POST /bakery-produce-batches

**[Start] flow:**
```
[Start]
    │
    ▼
PATCH /bakery-produce-batches/:id { status: in_progress }
    │
    ▼
Emit RawMatConsumed { bakery_branch_id, materialIds }  ← job trigger 14A
raw_material_stock deducted at bakery branch
    │
    ▼
Row: status = in_progress. Chef enters produced_qty when done.
```

**[Edit produced qty + mark ready]:**
```
Batch row inline: "Produced: [___] [Mark Ready]"
    │
    ▼
PATCH /bakery-produce-batches/:id { produced_qty, status: ready }
    │
    ▼
approved_by set. Batch available for dispatch.
```

---

### 4.3 Dispatches
**Route:** `/bakery/dispatches`  

```
┌──────────────────────────────────────────────────────────────┐
│  Dispatches   Date: [10 Aug ▼]      [+ Create Dispatch]     │
├────────────────┬──────────┬──────────┬────────────────────  │
│ Destination    │ Date     │ Status   │ Actions              │
├────────────────┼──────────┼──────────┼──────────────────────┤
│ Branch A       │ 10 Aug   │ draft    │[Edit][Dispatch]      │
│ Branch B       │ 10 Aug   │dispatched│ —                    │
│ Branch C       │ 9 Aug    │confirmed │ —                    │
└────────────────┴──────────┴──────────┴──────────────────────┘
```

**[+ Create Dispatch] flow:**
```
[+ Create Dispatch]
      │
      ▼
┌─ Modal ────────────────────────────────────────┐
│ Destination Branch: [select ▼]                 │
│ Date: [date]                                   │
│ Items from ready batches:                      │
│ Croissant batch (200 ready) → send: [___]      │
│ Almond Tart batch (100 ready) → send: [___]    │
│                       [Save Draft][Dispatch]   │
└────────────────────────────────────────────────┘
      │ [Dispatch]
      ▼
POST /bakery-dispatches { items: [...], status: dispatched }
      │
      ▼
bakery_dispatch_items created
Branch manager notified: "Dispatch incoming from bakery"
```

**[Edit] dispatch (draft only):** Same modal, pre-filled, can adjust quantities.

**[Dispatch]:** PATCH /bakery-dispatches/:id { status: dispatched } if already draft.

**Batch uniqueness constraint (Issue #8):** Each batch can appear at most once per dispatch. The modal populates one row per `produce_batch_id` — UI prevents duplicate rows. Server validates `(bakery_dispatch_id, produce_batch_id) UNIQUE` on POST; returns 422 if violated.

---

### 4.4 Emergency Orders
**Route:** `/bakery/emergency-orders`  

```
┌────────────────────────────────────────────────────────────────┐
│  Emergency Orders                                              │
├──────────┬──────────┬─────────┬──────────────┬───────────────┤
│ Branch   │ Item     │ Qty Req │ Status       │ Actions       │
├──────────┼──────────┼─────────┼──────────────┼───────────────┤
│ Branch A │ Croissant│ 50      │ pending      │[Handle]       │
│ Branch B │ Tart     │ 30      │ partial_offer│[Handle]       │
│ Branch A │ Muffin   │ 20      │ producing    │ —             │
└──────────┴──────────┴─────────┴──────────────┴───────────────┘
```

**[Handle] flow:**
```
[Handle]
      │
      ▼
┌─ Modal ────────────────────────────────────────────────┐
│ Branch A requests 50 Croissants                        │
│ Bakery raw mat stock check:                            │
│   Can produce: 50 (full) / 30 (partial)                │
│                                                        │
│ ◉ Accept full (50)  ○ Offer partial ([___])            │
│ ○ Reject                                               │
│                                     [Confirm]          │
└────────────────────────────────────────────────────────┘
      │ [Confirm]
      ▼
IF accept full:
  PATCH /emergency-bakery-orders/:id { status: accepted }
  POST /bakery-produce-batches { item_id, planned_qty: 50, ... }
  emergency_bakery_orders.produce_batch_id set
  Branch manager notified: "Emergency order accepted"

IF partial offer:
  PATCH /emergency-bakery-orders/:id { status: partial_offered, offered_qty: 30 }
  Branch manager notified: "Bakery can offer 30 of 50"
  (Branch manager then accepts or rejects the partial offer)

  ↳ IF branch accepts partial (Issue #7 — qty invariant):
    PATCH /emergency-bakery-orders/:id { status: accepted }
    POST /bakery-produce-batches { item_id, planned_qty: 30 }
    ← planned_qty = offered_qty (not requested_qty)
    Invariant: produced_qty <= planned_qty enforced at batch update

IF reject:
  PATCH /emergency-bakery-orders/:id { status: rejected }
  Branch manager notified
```

---

## 5. Branch Manager Portal

**Sidebar:** Dashboard | Inventory | Bakery | Emergency | Transfers | Raw Materials | Waste | Reservations | Delegation

### 5.1 Branch Dashboard
**Route:** `/branch`  

```
┌────────────────────────────────────────────────────────────┐
│  Branch A — 10 Aug                                         │
├──────────────────────┬─────────────────────────────────────┤
│  🔴 Alerts           │  Inventory Snapshot                 │
│  Flour < 3 days      │  Croissant: Online 20 | Offline 30  │
│  Transfer pending    │  Tart: Online 5 | Offline 12        │
│  Bakery dispatch     │  Latte: ~40 available (insta)       │
│  incoming            │                                     │
├──────────────────────┴─────────────────────────────────────┤
│  Today's Orders: 45 confirmed  |  Kitchen: 3 in queue      │
│  [Go to Inventory] [Go to Kitchen view]                    │
└────────────────────────────────────────────────────────────┘
```

**Real-time:** WS updates for kitchen queue depth, alerts, incoming dispatches.

---

### 5.2 Inventory
**Route:** `/branch/inventory`  

```
┌─────────────────────────────────────────────────────────────────┐
│  Inventory — Branch A                                           │
├────────────┬─────────┬──────────┬───────┬────────┬────────────┤
│ Item       │ Online  │ Offline  │ Shelf │Kitchen │ Actions    │
│            │ Pool    │ Pool     │       │        │            │
├────────────┼─────────┼──────────┼───────┼────────┼────────────┤
│ Croissant  │ 20      │ 30       │ 10    │ 20     │[Adjust]    │
│            │         │          │       │        │[Replenish] │
│ Alm. Tart  │ 5       │ 12       │ 4     │ 8      │[Adjust]    │
└────────────┴─────────┴──────────┴───────┴────────┴────────────┘
```

| Button | Triggers | API | Result |
|--------|----------|-----|--------|
| [Adjust] | Modal: move units online↔offline, shelf↔kitchen | PATCH /branch-inventory/:id | Counts updated |
| [Replenish shelf] | POST /branch-inventory/:id/replenish | Moves auto_move_qty from kitchen → shelf |
| [Set thresholds] | Modal: low_shelf_threshold + auto_move_qty | PATCH /branch-inventory/:id | Threshold saved |

---

### 5.3 Bakery Delivery Confirmation
**Route:** `/branch/bakery-deliveries`  

```
┌────────────────────────────────────────────────────────────┐
│  Incoming Bakery Deliveries                                │
├────────────┬──────────┬──────────┬──────────┬────────────┤
│ Date       │ Items    │ Qty      │ Status   │ Actions    │
├────────────┼──────────┼──────────┼──────────┼────────────┤
│ 10 Aug     │ 2 items  │ 150 pcs  │dispatched│[Confirm]   │
│ 9 Aug      │ 1 item   │ 80 pcs   │confirmed │[View]      │
└────────────┴──────────┴──────────┴──────────┴────────────┘
```

**[Confirm] flow:**
```
[Confirm]
      │
      ▼
Drawer: Dispatch detail
  Croissant: dispatched 100
    → Online pool: [___]   Offline pool: [___]   Shelf: [___]
  Almond Tart: dispatched 50
    → Online pool: [___]   Offline pool: [___]   Shelf: [___]
  Constraint shown: online + offline must = dispatched qty

  [Confirm Receipt]
      │
      ▼
PATCH /bakery-dispatches/:id/confirm { items: [{ online_pool_qty, offline_pool_qty, initial_shelf_qty }] }
      │
      ▼
branch_inventory.online_pool_qty += online_pool_qty (per item)
branch_inventory.offline_pool_qty += offline_pool_qty
branch_inventory.shelf_qty += initial_shelf_qty
bakery_dispatches.status = confirmed
bakery_dispatches.confirmed_by = current user (or delegatee)

**Emergency dispatch variant** (row shows `[🚨 Emergency]` badge — identified via JOIN on `emergency_bakery_orders.bakery_dispatch_id = bakery_dispatches.id`; API returns `is_emergency: bool`):
- Pool allocation is **read-only**, pre-populated from `emergency_bakery_orders.destination_pool` declared at request time.
  - `destination_pool = online`  → `online_pool_qty = dispatched_qty`, `offline_pool_qty = 0` (auto-filled, not editable)
  - `destination_pool = offline` → `offline_pool_qty = dispatched_qty`, `online_pool_qty = 0`; `initial_shelf_qty` input still shown.
- Pool-split input fields hidden; constraint label replaced with: `"Pool declared at order time: [Online / Offline]"`.
- On confirm: additionally sets `emergency_bakery_orders.confirmed_by = current user (or delegatee)` and `emergency_bakery_orders.confirmed_at = NOW()` in the same transaction.
- PATCH endpoint: `PATCH /bakery-dispatches/:id/confirm` — server detects `is_emergency` and writes both records.
```

---

### 5.4 Emergency Bakery Order
**Route:** `/branch/emergency-order`  

```
┌─────────────────────────────────────────────────────┐
│  Emergency Bakery Order                             │
│                                                     │
│  Item: [select ▼]                                   │
│  Qty:  [______]                                     │
│  Goes to pool: ◉ Online   ○ Offline                 │
│               [Submit Emergency Order]              │
├─────────────────────────────────────────────────────┤
│  My Active Emergency Orders                         │
│  Croissant | 50 req | producing | [Cancel if pending]│
└─────────────────────────────────────────────────────┘
```

**Partial offer response:**
```
Notification: "Bakery can offer 30 of your 50 requested Croissants"
    │
    ▼
Alert banner on this page:
  "Bakery offered 30. Accept or reject?"
  [Accept Partial] [Reject]
      │
      ▼
PATCH /emergency-bakery-orders/:id/respond { accept: true/false }
```

---

### 5.5 Transfer Requests
**Route:** `/branch/transfers`  
Two tabs: **Outgoing** (I requested) | **Incoming** (I'm the source)

```
┌──────────────────────────────────────────────────────────────┐
│  Transfers    [Outgoing] [Incoming]      [Request Transfer]  │
├──────────────────────────────────────────────────────────────┤
│  OUTGOING TAB:                                               │
│  Croissant | 20 from Branch B | pending  | [Cancel]         │
│  Tart      | 10 from Branch C | in_transit| —               │
│                                                              │
│  INCOMING TAB:                                               │
│  Muffin | Branch A wants 15 | pending | [Accept][Reject]    │
│  Latte  | Branch D wants 5  | in_transit| confirm on receipt │
└──────────────────────────────────────────────────────────────┘
```

**[Request Transfer] flow:**
```
[Request Transfer]
      │
      ▼
┌─ Modal ────────────────────────────────────────────────┐
│ Item: [select ▼]                                       │
│ Qty:  [_____]                                          │
│ Source Branch: [select ▼]                              │
│ Goes to pool: ◉ Online  ○ Offline                      │
│                              [Submit Request]          │
│ ℹ️ One item per request (by design — Issue #9).        │
│   Submit multiple requests for multiple items.         │
└────────────────────────────────────────────────────────┘
      │
      ▼
Deadlock check (app layer: does B→A already exist and pending?)
      │
POST /transfer-requests { requesting_branch_id, source_branch_id, item_id, requested_qty, destination_pool }
      │
      ▼
Source branch manager notified: "Transfer request from Branch A"
branch_inventory.transfer_locked = true on requesting branch (once accepted)
```

**Incoming [Accept] flow:**
```
[Accept]
      │
      ▼
PATCH /transfer-requests/:id/accept
      │
      ▼
status → accepted
branch_inventory.transfer_locked = true (requesting branch)
branch_inventory.pending_transfer_id = transfer_request_id
delivery_tasks record created: { task_type: 'transfer', transfer_request_id, status: 'awaiting_dm' }

**DM assignment — three paths (evaluated server-side at accept time, using Redis DM availability cache):**

**Path A — Requesting branch (A) has a free DM:**
WS push to Branch A cashier: "Transfer accepted — assign your DM."
Task stays `awaiting_dm`. Branch A cashier assigns from §6.1 transfer task panel (see §6.1).

**Path B — Branch A has no free DM:**
WS push to SOURCE branch (B) cashier: "Transfer accepted — Branch A has no DM, assign yours."
Task stays `awaiting_dm`. Branch B cashier assigns from §6.1 transfer task panel on their screen.
Branch B's DM picks up items from Branch B and delivers to Branch A.

**Path C — Neither branch has a free DM:**
Task stays `awaiting_dm`. WS push to BOTH branch cashiers: "Transfer pending — no DM available, assign when free."
First available DM at either branch → that branch's cashier assigns from §6.1 panel.

Path re-evaluation: on any DM `status → free` event, server checks pending `awaiting_dm` transfer tasks for that branch and re-runs path logic.
```

**On DM completing delivery → [Confirm Receipt] button appears:**
```
[Confirm Receipt]
      │
      ▼
Modal: actual qty received: [___]
      │
PATCH /transfer-requests/:id/confirm { transferred_qty }
      │
branch_inventory.transfer_locked = false (requesting branch)
branch_inventory.pending_transfer_id = null
pool updated += transferred_qty
in_transit_deadline cleared
```

---

### 5.6 Raw Material Request
**Route:** `/branch/raw-materials`  

```
┌──────────────────────────────────────────────────────────────────┐
│  Raw Material Stocks                      [+ Request Restock]    │
├────────────────┬──────────┬────────────────┬─────────────────────┤
│ Material       │ Stock    │ Alert Status   │ Actions             │
├────────────────┼──────────┼────────────────┼─────────────────────┤
│ Flour          │ 12.5 kg  │ 🔴 < threshold │ [Movement Log]      │
│ Milk           │ 8 L      │ ✅ OK          │ [Movement Log]      │
│ Sugar          │ 2 kg     │ 🟡 Low         │ [Movement Log]      │
└────────────────┴──────────┴────────────────┴─────────────────────┘
```

**[Movement Log] drawer (Issue #3 — raw_material_stock_movements):**
```
┌─ Flour — Movement Log ─────────────────────────────────────────────────┐
│ Branch A                                                                │
├───────────┬──────────────┬───────────┬──────────────┬──────────────────┤
│ When      │ Type         │ Qty       │ Reference    │ By               │
├───────────┼──────────────┼───────────┼──────────────┼──────────────────┤
│ 10 Aug 9am│ purchase     │ +20.0 kg  │ Dispatch #12 │ Admin            │
│ 10 Aug 2pm│ production   │ -3.5 kg   │ Batch #88    │ Chef Ali         │
│ 10 Aug 4pm│ waste        │ -0.2 kg   │ Waste log #5 │ Chef Ali         │
│ 9 Aug 3pm │ transfer_in  │ +5.0 kg   │ Transfer #33 │ Branch Mgr       │
└───────────┴──────────────┴───────────┴──────────────┴──────────────────┘
```
GET /raw-material-movements?branchId=X&rawMaterialId=Y&limit=50  
Source: `raw_material_stock_movements` table.  
movement_type values: purchase, production, order, waste, transfer_in, transfer_out, adjustment, reservation, reservation_release.  
Positive qty = stock increase. Negative qty = stock decrease.

**[+ Request Restock] modal:**
```
┌─ Request Restock ──────────────┐
│ Material: [select ▼]           │
│ Qty:      [_____] kg/L/pcs     │
│               [Submit Request] │
└────────────────────────────────┘
      │
POST /raw-material-requests
      │
Admin notified. Status = pending.
```

**Incoming dispatch confirmation:**
```
Alert: "Raw material dispatch incoming from Main"
      │
      ▼
[Confirm Receipt] → drawer per item → actual confirmed_qty: [___]
      │
PATCH /raw-material-dispatches/:id/confirm { items: [{ confirmed_qty }] }
      │
raw_material_stock += confirmed_qty per material
```

---

### 5.7 Waste EOD Review
**Route:** `/branch/waste`  

```
┌────────────────────────────────────────────────────────────┐
│  EOD Waste Review — 10 Aug                                 │
│  Status: ⏳ Pending Finalization              [Finalize]   │
├──────────┬──────┬─────────────────────────────────────────┤
│ Item     │ Qty  │ Source                                  │
├──────────┼──────┼─────────────────────────────────────────┤
│ Croissant│ 5    │ eod_online_pool (auto)                  │
│ Tart     │ 2    │ chef_logged (Chef Ali at 14:30)          │
│ Muffin   │ 1    │ customer_cancel                         │
│ Latte    │ 3    │ returned (Order #1234 — customer absent) │
└──────────┴──────┴─────────────────────────────────────────┘
│  + [Log Additional Waste]                                  │
└────────────────────────────────────────────────────────────┘
```

| Button | Triggers | API | Result |
|--------|----------|-----|--------|
| [Log Additional Waste] | Modal: item, qty, reason | POST /waste-logs | Row added |
| [Finalize] | Confirm dialog: "Finalize today's waste? Cannot undo." | PATCH /waste-logs/finalize { date, branch_id } | All draft logs → finalized. Report locked. |

**Returned-order rows** (source = `returned`, status = `draft`):
When a delivery is returned (§9.2), the system auto-creates one `waste_logs` draft row per order line item. These rows appear in the EOD review table with a `↩ returned` source badge and require manager resolution before finalize.

| Button | API | Result |
|--------|-----|--------|
| [🗑 Mark Waste] | PATCH /waste-logs/:id/finalize-as-waste | `waste_logs.status → finalized`. `orders.return_status → wasteable`. Qty counted in waste tally. Default path. |
| [📦 Restock to Shelf] | PATCH /orders/:id/restock | `orders.return_status → restocked`. `branch_inventory.shelf_qty += qty` per line item. `waste_logs` draft row deleted. Restocked to offline shelf only — never back to online pool. |

**Finalize gate:** [Finalize] button is **disabled** while any `returned` draft rows remain unresolved. Manager must action every returned row (Mark Waste or Restock) before EOD can be finalized.

---

### 5.8 Reservations
**Route:** `/branch/reservations`  

```
┌──────────────────────────────────────────────────────────────────┐
│  Reservations                                                    │
│  [Upcoming] [Past]                                               │
├────────────┬──────────┬──────────┬────────────┬─────────────────┤
│ Date/Time  │ Customer │ Guests   │ Status     │ Actions         │
├────────────┼──────────┼──────────┼────────────┼─────────────────┤
│ 15 Aug 7pm │ Rina     │ 20       │ pending    │[Hold][Confirm]  │
│            │          │          │            │[Reject]         │
│ 20 Aug 6pm │ John     │ 10       │ hold       │[Confirm][Cancel]│
│ 25 Aug 8pm │ Sara     │ 15       │ confirmed  │[Cancel]         │
└────────────┴──────────┴──────────┴────────────┴─────────────────┘
```

**[Hold] flow (Quick-Hold via WhatsApp action or dashboard):**
```
PATCH /reservations/:id/hold
    │
    ▼
status → hold, held_at = NOW()
Customer notified: "Your reservation is on hold"
```

**[Confirm] flow:**
```
[Confirm]
    │
    ▼
PATCH /reservations/:id/confirm
    │
    ▼
status → confirmed
FOR each reservation_item:                       ← all items are bakery_made (enforced at creation)
  INSERT reservation_inventory_holds (status: active)
  UPDATE branch_inventory SET offline_pool_qty -= held_qty
  ← branch_inventory only tracks bakery_made; insta_made excluded (Issue #6 — Option A)
Customer notified.
```

**Inventory hold rule (Issue #6):** `reservation_inventory_holds` deducts from `branch_inventory.offline_pool_qty`. This table covers bakery_made items only. Insta-made items cannot be held for reservations. Enforced both at item-selection time (customer form) and at server POST /reservations validation.

**[Cancel] flow:**
```
[Cancel]
    │
    ▼
PATCH /reservations/:id/cancel
    │
    ▼
reservation_inventory_holds: status → released
branch_inventory.offline_pool_qty += held_qty (per item)
Customer notified.
```

---

### 5.9 Delegation Setup
**Route:** `/branch/delegation`  
Only accessible when branch_manager has an approved leave request pending.

```
┌───────────────────────────────────────────────────────────┐
│  Delegation for Leave: 11–13 Aug                          │
├───────────────────────────────────────────────────────────┤
│  Delegate to: [select cashier from this branch ▼]        │
├───────────────────────────────────────────────────────────┤
│  Grant permissions:                                       │
│  ☑ Receive bakery deliveries                             │
│  ☑ Receive emergency orders                              │
│  ☐ Handle transfer requests                              │
│  ☐ Handle raw material requests                          │
├───────────────────────────────────────────────────────────┤
│  Valid: 11 Aug – 13 Aug (auto-expires)                    │
│                                  [Save Delegation]        │
└───────────────────────────────────────────────────────────┘
```

**[Save Delegation] → POST /manager-delegations**  
After save → manager can now log out / start leave.  
Delegatee sees delegated actions in their cashier portal during leave period.

---

## 6. Online Cashier Portal

**Sidebar:** Order Queue | Delegated Actions _(visible only when `manager_delegations.delegatee_id = me AND status = active AND today BETWEEN valid_from AND valid_until`)_

### 6.1 Order Queue (Live)
**Route:** `/cashier`  

```
┌────────────────────────────────────────────────────────────┐
│  Live Orders — Branch A         ⚡ Live                    │
│  Filter: [All ▼] [Pending] [Confirmed] [Making] [Ready]   │
├────────────────────────────────────────────────────────────┤
│  🟡 PENDING (3)                                            │
│  #1234 | COD | Delivery | 2m ago      [View & Handle]     │
│  #1235 | Prepay | Pickup 3pm | 1m ago [View & Handle]     │
│  #1236 | Cash | Offline — (offline sync)  [View]          │
├────────────────────────────────────────────────────────────┤
│  🔵 CONFIRMED (5)                                          │
│  #1230 | Making | DM: Ali                [View]           │
├────────────────────────────────────────────────────────────┤
│  🟢 READY (2)                                              │
│  #1220 | Pickup — waiting customer       [View]           │
└────────────────────────────────────────────────────────────┘
```

**Real-time:** WS `branch:{id}:orders` → new order arrives → row appears in PENDING with 🔔.

**Transfer DM Task Panel** (rendered below the order queue when any `delivery_tasks` with `task_type = transfer AND status = awaiting_dm` is assigned to this branch for DM assignment — Path A, B, or C from §5.5):

```
┌──────────────────────────────────────────────────────────────┐
│  🔄 TRANSFER DM TASKS                                        │
├──────────────────────────────────────────────────────────────┤
│  Transfer #T01 — Croissant x20 → Branch A (Path A: our DM)  │
│  [Assign DM: Ali ▼]  [Assign]                                │
│                                                              │
│  Transfer #T02 — Tart x10 from us → Branch C (Path B: theirs│
│  requested our DM)                                           │
│  [Assign DM: Karim ▼]  [Assign]                              │
└──────────────────────────────────────────────────────────────┘
```

DM dropdown shows **free DMs from this branch only** (same-branch always — the path determines WHICH branch's cashier sees the task, not cross-branch selection in a single dropdown).

| Button | API | Result |
|--------|-----|--------|
| [Assign] | PATCH /delivery-tasks/:id/assign { dm_id } | `delivery_tasks.dm_id` set, `status → assigned`. WS push to DM app. |

Panel hidden when no pending transfer DM tasks exist for this branch.

---

### 6.2 Order Detail
**Route:** `/cashier/orders/:id`  
(also accessible as a drawer from the queue)

```
┌────────────────────────────────────────────────────────────┐
│  Order #1234                                               │
│  Type: online_delivery  |  Payment: COD                   │
│  Customer: Rina  |  Phone: +880...                        │
│  Address: 123 Abc St                                       │
├────────────────────────────────────────────────────────────┤
│  Items:                                                    │
│  Croissant x2  ৳240                                       │
│  Latte x1      ৳150                                       │
│  Subtotal: ৳390   Discount: -৳50   Total: ৳340            │
├────────────────────────────────────────────────────────────┤
│  Status: pending                                           │
│  COD OTP: ✅ Verified at 2:31pm                           │
├────────────────────────────────────────────────────────────┤
│  [Confirm Order]          [Reject Order]                   │
└────────────────────────────────────────────────────────────┘
```

**Amount naming invariant (Issue #12):** Subtotal = `SUM(order_line_items.subtotal)`. Discount = `orders.discount_amount`. Total = `orders.total_amount` = Subtotal − Discount. Consistent across cart (§1.2), order tracking (§1.4), and this view. Never use "Final" or "Grand Total" as field labels.

**[Confirm Order] flow:**
```
[Confirm Order]
      │
      ▼
  order.type == 'online_delivery' (COD)?
      │ check cod_otp_verified_at ≠ null
      ▼
PATCH /orders/:id/confirm { confirmed_by: cashier_id }
      │
      ▼
order.status → confirmed
kitchen_queue entry created { priority: online_delivery, status: queued }
inventory deducted (online_pool_qty)
Customer WS push: "Order confirmed"
DM task created (awaiting_dm) if delivery
      │
      ▼
→ back to queue
```

**[Reject Order] flow:**
```
[Reject Order]
      │
      ▼
Modal: "Rejection reason: [textarea]" [Cancel][Reject]
      │
PATCH /orders/:id/reject { rejection_reason }
      │
order.status → rejected
Customer WS push + notification: "Order rejected: [reason]"
If prepay → refund created (100% refund)
→ back to queue
```

**Assign DM (when order status = ready + type = delivery):**
```
Order status = ready
      │
      ▼
Section appears: "Assign Delivery Man"
Available DMs shown (no active task, same branch)
[Assign DM: Ali ▼] [Assign]
      │
PATCH /delivery-tasks/:id/assign { dm_id }
      │
DM notified. delivery_tasks.status → assigned
```

> **Note — transfer DM assignment** is handled in the Transfer DM Task Panel in §6.1, not here. This [Assign DM] section is for customer delivery orders only and shows same-branch free DMs exclusively.

**Pickup counter OTP verification (online_pickup + status=ready):**
```
Customer arrives, shows OTP code
      │
Cashier enters: OTP: [_______] [Verify]
      │
POST /orders/:id/verify-pickup-otp { otp }
      │
pickup_otp_verified_at set
order.status → delivered
Customer receives "Thank you" notification
```

---

### 6.3 Delegated Actions Panel
**Route:** `/cashier/delegated`  
**Role:** online_cashier — rendered only when active delegation exists (`manager_delegations.delegatee_id = me AND status = active`)

Accessed via "Delegated Actions" sidebar entry. Each sub-panel renders only if the corresponding flag is `true` in the delegation record. All delegated actions write `delegatee_id` as the acting user (not the absent manager).

---

#### 6.3a Incoming Bakery Dispatches (Delegated)
**Condition:** `can_receive_bakery_delivery = true`

```
┌──────────────────────────────────────────────────────┐
│  Incoming Bakery Dispatches (Delegated)              │
├──────────────┬──────────┬──────────┬─────────────────┤
│ Date         │ Items    │ Qty      │ Actions         │
├──────────────┼──────────┼──────────┼─────────────────┤
│ 11 Aug       │ 2 items  │ 120 pcs  │ [Confirm]       │
└──────────────┴──────────┴──────────┴─────────────────┘
```

Data: `GET /bakery-dispatches?branchId=myBranch&status=dispatched`  
[Confirm] flow: identical to §5.3. `bakery_dispatches.confirmed_by = delegatee_id`. Delegation check enforced server-side.

---

#### 6.3b Incoming Emergency Orders (Delegated)
**Condition:** `can_receive_emergency_order = true`

```
┌──────────────────────────────────────────────────────┐
│  Incoming Emergency Dispatches (Delegated)           │
├──────────────┬──────────┬──────────┬─────────────────┤
│ Item         │ Qty      │ Pool     │ Actions         │
├──────────────┼──────────┼──────────┼─────────────────┤
│ Croissant 🚨 │ 20 pcs   │ Online   │ [Confirm]       │
└──────────────┴──────────┴──────────┴─────────────────┘
```

Data: `GET /bakery-dispatches?branchId=myBranch&status=dispatched&isEmergency=true`  
[Confirm] flow: emergency variant from §5.3 (pool read-only). Sets `emergency_bakery_orders.confirmed_by = delegatee_id` and `confirmed_at = NOW()`.

---

#### 6.3c Transfer Requests (Delegated)
**Condition:** `can_handle_transfers = true`

```
┌───────────────────────────────────────────────────────────┐
│  Transfers (Delegated) — Incoming tab only                │
├─────────────────────────────────────┬─────────────────────┤
│ Branch A wants Croissant x15        │ [Accept] [Reject]   │
│ Branch D wants Tart x8 | in_transit │ [Confirm Receipt]   │
└─────────────────────────────────────┴─────────────────────┘
```

Data: `GET /transfer-requests?sourceBranchId=myBranch&status=pending,in_transit`  
[Accept] → `PATCH /transfer-requests/:id/accept` — `accepted_by = delegatee_id`. Three-path DM logic (§5.5) fires as normal; delegated cashier sees resulting transfer DM tasks in §6.1 panel.  
[Confirm Receipt] → `PATCH /transfer-requests/:id/confirm { transferred_qty }` — `confirmed_by = delegatee_id`.

---

#### 6.3d Raw Material Requests (Delegated)
**Condition:** `can_handle_raw_mat_requests = true`

```
┌────────────────────────────────────────────────────────────┐
│  Raw Material Requests (Delegated)  [+ Request Restock]    │
├─────────────┬──────────┬────────────┬──────────────────────┤
│ Material    │ Qty      │ Status     │ Submitted            │
├─────────────┼──────────┼────────────┼──────────────────────┤
│ Flour       │ 20 kg    │ pending    │ 1h ago               │
│ Sugar       │ 5 kg     │ approved   │ awaiting dispatch    │
└─────────────┴──────────┴────────────┴──────────────────────┘
```

[+ Request Restock] modal: material, qty → `POST /raw-material-requests { requested_by: delegatee_id }`.  
List: `GET /raw-material-requests?branchId=myBranch` — read + submit only. No approve/reject (admin action).

---

## 7. Offline POS (Offline Cashier)

Service worker + IndexedDB. Works without internet.

### 7.1 Item Grid
**Route:** `/pos`  

```
┌────────────────────────────────────────────────────────────┐
│  POS — Branch A  |  Cashier: Karim  |  🟢 Online / 🔴Offline│
├────────────────────────────────────────────────────────────┤
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐              │
│  │Croissan│ │  Tart  │ │ Latte  │ │ Muffin │              │
│  │  ৳120  │ │  ৳90   │ │  ৳150  │ │  ৳80   │              │
│  │shelf:10│ │shelf:4 │ │avail:~5│ │shelf:6 │              │
│  │  [+]   │ │  [+]   │ │  [+]   │ │  [+]   │              │
│  └────────┘ └────────┘ └────────┘ └────────┘              │
├────────────────────────────────────────────────────────────┤
│  Cart (3 items)  Total: ৳390           [Checkout →]        │
└────────────────────────────────────────────────────────────┘
```

**Availability source (offline, by item type):**
- `bakery_made` → `shelf_qty` from local IndexedDB snapshot (synced from local branch server at session start). POS card shows `shelf:N`.
- `insta_made` → computed from local raw-material snapshot: `floor(min over recipe lines of (rm_stock / qty_required))`. POS card shows `avail:~N`. Recomputed after each order deduction locally.

**Local branch server sync scope (at POS session start):** pushes `branch_inventory.shelf_qty` for all permitted bakery_made items + `raw_material_stock` for every raw material used in permitted insta_made items at this branch. Both written to IndexedDB.

---

### 7.2 POS Checkout
**Route:** `/pos/checkout`  

```
┌────────────────────────────────────────────────────────────┐
│  Checkout                                                  │
│  Croissant x2  ৳240                                       │
│  Latte x1      ৳150                                       │
│  Total: ৳390                                               │
├────────────────────────────────────────────────────────────┤
│  Payment: ◉ Cash (offline only)                           │
├────────────────────────────────────────────────────────────┤
│  Customer phone (optional): [__________]                   │
│  (for record only — no OTP for offline cash)               │
├────────────────────────────────────────────────────────────┤
│  [Place Order]                                             │
└────────────────────────────────────────────────────────────┘
```

**[Place Order] flow:**
```
[Place Order]
      │
      ▼
Generate local order ID + idempotency_key
Save to IndexedDB: { order, order_line_items, inventory_deduction }
FOR each line item:
  IF item.type == 'bakery_made':
    IndexedDB: shelf_qty[item_id] -= qty
  IF item.type == 'insta_made':
    FOR each recipe_line: IndexedDB raw_material_stock[rm_id] -= qty × quantity_required
    Recompute avail for each insta_made item sharing those raw materials
      │
      ▼
🟢 Online? → POST /offline-sync-events { idempotency_key, event_type: order_created, payload }
              Server deduplicates by idempotency_key
              kitchen_queue entry created server-side
🔴 Offline? → Queue to sync buffer. Syncs when connection restored.
      │
      ▼
Receipt shown. Cart cleared.
```

---

## 8. Chef Display

Mobile-optimized. Large text. No sidebar.

### 8.1 Kitchen Queue Display
**Route:** `/kitchen`  

```
┌──────────────────────────────────────────────────────────┐
│  Kitchen — Branch A          👨‍🍳 Chef: Ali               │
├──────────────────────────────────────────────────────────┤
│  📌 UNASSIGNED                                           │
│  ┌────────────────────────┐  ┌────────────────────────┐  │
│  │ #1234  DELIVERY        │  │ #1235  PICKUP 3:00PM   │  │
│  │ Croissant x2           │  │ Latte x1               │  │
│  │ Latte x1               │  │ Muffin x2              │  │
│  │         [Take Order]   │  │         [Take Order]   │  │
│  └────────────────────────┘  └────────────────────────┘  │
├──────────────────────────────────────────────────────────┤
│  🔵 MY ORDERS (Ali)                                      │
│  ┌────────────────────────┐                              │
│  │ #1230  DELIVERY        │                              │
│  │ Tart x3                │                              │
│  │ Making since 2:45pm    │                              │
│  │   [Log Waste] [Done]   │                              │
│  └────────────────────────┘                              │
└──────────────────────────────────────────────────────────┘
```

**Real-time:** WS `branch:{id}:kitchen` → queue updates live.

| Button | API | Result |
|--------|-----|--------|
| [Take Order] | PATCH /kitchen-queue/:id/assign { chef_id } | Card moves to MY ORDERS section |
| [Done] | PATCH /kitchen-queue/:id/done | status → done. Order status → ready. Cashier notified. DM task activated if delivery. |
| [Log Waste] | → Waste log modal | |

---

### 8.2 Waste Log Entry
**Route:** `/kitchen/waste` (or modal from kitchen display)

```
┌─ Log Waste ────────────────────────────┐
│ Item:   [select ▼]                     │
│ Qty:    [___]                          │
│ Reason: [textarea]                     │
│ Linked Order (optional): [___]         │
│               [Cancel] [Log Waste]     │
└────────────────────────────────────────┘
```

POST /waste-logs { item_id, qty, source: 'chef_logged', reason, order_id, logged_by }  
Row appears in branch manager's EOD review (status: draft).

---

## 9. DM App

Mobile-only. Minimal UI.

### 9.1 Active Task
**Route:** `/dm`  

```
┌──────────────────────────────────────────────┐
│  Delivery Man — Ali                          │
├──────────────────────────────────────────────┤
│  CURRENT TASK                                │
│  Type: Customer Delivery                     │
│  Order #1234 — Rina                          │
│  📍 123 Abc St, Dhaka                        │
│  Items: Croissant x2, Latte x1               │
│  Total (COD): ৳390                           │
├──────────────────────────────────────────────┤
│  [📍 Navigate]                               │
│                                              │
│  At door → enter OTP customer gives:        │
│  OTP: [______]   [Verify & Complete]         │
│                                              │
│  [Can't Deliver — Return]                    │
└──────────────────────────────────────────────┘
```

**[Verify & Complete] flow:**
```
OTP: [entered]
      │
POST /delivery-tasks/:id/verify-otp { otp }
      │
      ├─ OTP valid →
      │   delivery_tasks.status → completed
      │   delivery_tasks.otp_verified_at = NOW()
      │   orders.status → delivered
      │   Customer WS push: "Order delivered"
      │   DM screen: "✅ Delivery complete"
      │
      └─ OTP invalid →
          Toast "Incorrect OTP. Ask customer to check."
```

**Transfer task view:**
```
┌──────────────────────────────────────────────┐
│  CURRENT TASK                                │
│  Type: Transfer                              │
│  From: Branch B  →  To: Branch A            │
│  Item: Croissant x20                         │
│                                              │
│  [Picked Up from Branch B]                   │
│  (shows after pickup confirmed)              │
│  [Delivered to Branch A]                     │
└──────────────────────────────────────────────┘
```

---

### 9.2 Return Flow
**Route:** `/dm/return` (or bottom sheet from active task)

```
┌─ Can't Deliver ────────────────────────────┐
│ Reason:                                    │
│  ◉ Customer not home                       │
│  ○ Customer refused payment                │
│  ○ Wrong address                           │
│  ○ Other: [_____]                          │
│                      [Confirm Return]      │
└────────────────────────────────────────────┘
      │
PATCH /delivery-tasks/:id/return { return_reason }
      │
delivery_tasks.return_initiated_at = NOW()
delivery_tasks.status → returning
orders.return_status → returning
Online cashier WS push: "Order #1234 returning — customer not home"
      │
DM travels back to branch
      │
Cashier confirms physical receipt:
  PATCH /delivery-tasks/:id/returned
      │
orders.return_status → returned
FOR each order_line_item in returned order:
  INSERT waste_logs { branch_id, item_id, qty, source: 'returned',
                     order_id, logged_by: null (system), status: 'draft' }
Draft rows appear in §5.7 Waste EOD Review under source = 'returned'.
Cashier portal toast: "Return confirmed. Items pending manager review in Waste EOD."
```

---

## Page Count Summary

```
┌────────────────────────────┬───────────────────────────────────┐
│ Portal                     │ Pages / Views                     │
├────────────────────────────┼───────────────────────────────────┤
│ Auth                       │ 1  (login)                        │
│ Customer Web               │ 6  (menu, cart, checkout,         │
│                            │     tracking, profile, reserv.)   │
│ Admin Portal               │ 15 (dashboard, branches, users,   │
│                            │     user detail, items, price,    │
│                            │     recipe, raw mat, permissions, │
│                            │     coupons, policies, rm-req,    │
│                            │     rm-dispatch, refunds,         │
│                            │     analytics)                    │
│ HR Portal                  │ 4  (dashboard, employees, emp     │
│                            │     detail, leave requests)       │
│ Bakery Portal              │ 4  (dashboard, batches,           │
│                            │     dispatches, emergency)        │
│ Branch Manager Portal      │ 9  (dashboard, inventory, bakery  │
│                            │     delivery, emergency, transfer,│
│                            │     raw mat, waste, reservations, │
│                            │     delegation)                   │
│ Online Cashier Portal      │ 3  (queue, order detail,          │
│                            │     delegated actions)            │
│ Offline POS                │ 2  (item grid, checkout)          │
│ Chef Display               │ 2  (kitchen queue, waste log)     │
│ DM App                     │ 2  (active task, return)          │
├────────────────────────────┼───────────────────────────────────┤
│ Total                      │ 48 pages / views                  │
└────────────────────────────┴───────────────────────────────────┘
```

---

## Shared Patterns

**Toast notifications:** All POST/PATCH success → toast. Error → error toast with message.

**WS subscription model:**
```
customer connects  → subscribes to order:{id}:status
cashier connects   → subscribes to branch:{id}:orders
chef connects      → subscribes to branch:{id}:kitchen
dm connects        → subscribes to dm:{id}:tasks
branch mgr conn.   → subscribes to branch:{id}:alerts
bakery mgr conn.   → subscribes to bakery:emergency-orders
```

**Delegation flag middleware:**
```
Request hits protected route
      │
      ▼
Is current user's role the required role?
  YES → allow
  NO  →
    Is there an active manager_delegation for this branch?
      Is delegatee_id = current user?
        Does delegation flag cover this action?
          YES → allow
          NO  → 403
```

**Notification bell (all portals):**
All portals show a 🔔 bell → drawer with unread `notification_log` entries for this user.  
GET /notification-log?userId=me&status=pending  
Mark read → PATCH /notification-log/:id/read
