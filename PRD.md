# FlowTrack - Product Requirements Document

## What We're Building

A Progressive Web App (PWA) for **Flow Mineral Water** — a bottled water distribution business operating across market halls in Kumasi. FlowTrack replaces manual record-keeping (notebooks, WhatsApp threads, mental notes) with a mobile-first tool that manages:

1. **Home** (default view) — Today's action queue, sales summary, risk alerts
2. **Ledger** — Pre-order queue for Sunday batch drop-offs, payment/delivery tracking
3. **People** — Customer directory with depletion risk indicators
4. **Stock & Crew** — Per-hall inventory management, crew payroll tracking
5. **Order Sheet** (modal) — Sell now or place a pre-order for any customer
6. **Customer Management** (modal) — Add/edit customers with interactive room maps

This is a **single-operator tool** — one business owner managing their water distribution across two physical halls with a small delivery crew.

## Target Users

**Primary:** Edwyna (business owner) — manages all customers, orders, stock, and crew payouts from a phone while moving between halls.

**They need:**
- Instant visibility into who needs water soon (depletion risk)
- A reliable pre-order queue for Sunday batch deliveries
- Per-hall stock levels to avoid stockouts
- Crew payout tracking tied to actual deliveries
- Quick order entry while talking to a customer face-to-face

**They should NOT need to:**
- Understand code or technical concepts
- Configure anything beyond initial setup
- Use a desktop computer — everything works on mobile

## Scope

### In Scope
- Customer relationship management (add, edit, delete, search, filter)
- Depletion risk tracking (days since last purchase, flame indicators)
- Dual-mode ordering (sell now vs. place pre-order)
- Pre-sales ledger with paid/delivered status tracking
- Per-hall stock management (Hall 7, Africa Hall)
- Inventory logging (tricycle drops, supplier deliveries)
- Crew payroll tracking (per-bag payout calculation)
- Interactive room map for customer location assignment
- WhatsApp message integration (order confirmations)
- Drag-to-reorder action queue on home screen
- Light/dark theme
- PWA with offline capability
- Push notifications for low stock and depletion alerts
- Supabase backend (auth, database, realtime, storage)

### Out of Scope
- Multi-user / multi-business support
- Automated ordering from suppliers
- Customer-facing app or portal
- Payment gateway integration (M-Money, mobile money)
- Route optimization for deliveries
- Reporting dashboards / analytics exports
- SMS notifications (WhatsApp only)
- Desktop-optimized layout

## Stack

| Layer | Choice |
|-------|--------|
| Framework | Next.js 14+ (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + shadcn/ui |
| PWA | next-pwa (service worker, manifest, offline) |
| Database | Supabase (Postgres + Auth + Realtime + Storage) |
| Auth | Supabase Auth (email/password or magic link) |
| State | React hooks + Supabase Realtime subscriptions |
| Deployment | Vercel |
| Icons | Lucide React (replacing custom SVGs) |

## Constraints

- Mobile-first — all layouts designed for 375px–430px viewport first
- Offline-capable — core reads must work without network, writes queue and sync
- Touch-optimized — minimum 44px tap targets, swipe gestures where natural
- Data persistence via Supabase — no local-only state for business data
- Row-Level Security on all tables — future-proofing for multi-operator
- All prices in GHS (Ghana Cedis)
- Sunday is the fixed batch delivery day — the app counts down to it

---

## Business Logic Constants

| Constant | Value | Description |
|----------|-------|-------------|
| `BASE_COST` | GHS 7 | Wholesale price per bag |
| `RETAIL_PRICE` | GHS 13 | Delivered price per bag |
| `PICKUP_PRICE` | GHS 11 | Self-pickup price per bag |
| `PAYOUT_RATE` | GHS 2 | Crew payout per delivered bag |
| `PRESALES_TARGET` | 50 bags | Weekly pre-order queue target |
| `REORDER_THRESHOLD` | 10 bags | Low stock warning trigger |
| `HIGH_RISK_DAYS` | 7+ | Days since last purchase = high depletion risk |
| `MEDIUM_RISK_DAYS` | 4–6 | Days since last purchase = medium risk |

---

## Data Model

### Customers
```
id              UUID (PK)
user_id         UUID (FK → auth.users, for RLS)
name            TEXT
phone           TEXT
hall            ENUM ('hall7', 'africa')
floor           INT (1–4)
room            INT (1–12)
last_sold       TIMESTAMPTZ
last_bags       INT
total_bags      INT
joined          TIMESTAMPTZ
created_at      TIMESTAMPTZ
```

### Pre-Sales (Orders)
```
id              UUID (PK)
user_id         UUID (FK → auth.users)
customer_id     UUID (FK → customers)
bags            INT
queued_at       TIMESTAMPTZ
payment         ENUM ('prepaid', 'on-delivery')
paid            BOOLEAN DEFAULT false
delivered       BOOLEAN DEFAULT false
delivery_method ENUM ('room', 'self', 'crew')
runner_id       UUID (FK → crew, nullable)
note            TEXT
created_at      TIMESTAMPTZ
```

### Stock
```
id              UUID (PK)
user_id         UUID (FK → auth.users)
hall            ENUM ('hall7', 'africa')
on_hand         INT
last_delivery   TIMESTAMPTZ
reorder_threshold INT DEFAULT 10
```

### Inventory Log
```
id              UUID (PK)
user_id         UUID (FK → auth.users)
hall            ENUM ('hall7', 'africa')
bags            INT
date            TIMESTAMPTZ
source          TEXT
unit_cost       DECIMAL
notes           TEXT
```

### Crew
```
id              UUID (PK)
user_id         UUID (FK → auth.users)
name            TEXT
initials        TEXT
is_owner        BOOLEAN DEFAULT false
```

---

## Module Breakdown

### Module 1: Project Scaffold + Auth

**Build:** Next.js app with PWA config, Tailwind + shadcn/ui setup, Supabase project, auth (login/signup), protected routes, service worker, web manifest

**Outcome:** Deployable shell that loads on mobile, authenticates a user, and shows an empty home screen

---

### Module 2: Design System + UI Primitives

**Build:** Theme tokens (light/dark), shared components (Avatar, FlameChip, Pill, Card, Button, Stepper, Segmented, TextField, ToggleSwitch, ProgressRing), bottom tab navigation, modal sheet system

**Outcome:** All reusable UI components built and themed, navigation works across all 5 tabs

---

### Module 3: Customer Management

**Build:** People list screen (search, filter by hall, sorted by risk), Add/Edit Customer modal with interactive room map, Customer Detail modal (profile, stats, activity timeline, call/WhatsApp actions), delete with cascade

**Outcome:** Full customer CRUD backed by Supabase, room map shows occupied/vacant rooms per floor

---

### Module 4: Order Entry + Sales

**Build:** Order Sheet modal (sell now / place order toggle), delivery method selection, runner assignment for crew delivery, bag quantity stepper, payment method for pre-orders, stock decrement on sale, WhatsApp message preview

**Outcome:** Can record a direct sale or queue a pre-order, stock updates in real-time

---

### Module 5: Pre-Sales Ledger

**Build:** Ledger screen with hall filter, paid/unpaid badges, delivered/pending badges, progress ring (queue vs. target), Sunday countdown timer, mark delivered (decrements stock, updates customer), undo delivery, mark paid, clear completed orders

**Outcome:** Full pre-order lifecycle from queue to delivery to payment confirmation

---

### Module 6: Stock & Crew Management

**Build:** Per-hall stock tiles with low-stock warnings, inventory log (add tricycle drops), crew list with weekly payout totals, payout calculation (bags delivered x rate)

**Outcome:** Real-time stock levels per hall, transparent crew compensation tracking

---

### Module 7: Home Screen + Action Queue

**Build:** Greeting with today's date, stock + presales summary cards, weekly sales trendline chart, draggable customer action queue (high-risk customers float to top), quick "Sell" action from queue, optional crew payout card, toast notifications

**Outcome:** Single-glance view of everything that needs attention today

---

### Module 8: Offline + PWA Polish

**Build:** Service worker caching strategy (cache-first for static, network-first for API), offline queue for writes (sync when back online), install prompt, splash screen, push notifications (low stock alerts, depletion risk alerts), app icon and manifest

**Outcome:** App works without network for reads, queues writes, installable on home screen

---

## Key User Flows

### 1. Morning Check-In
Open app → Home screen shows stock levels, pending pre-orders, high-risk customers → Tap a customer → Sell or place order

### 2. Customer Walks Up
Tap "+" → Add Customer (name, phone, hall, floor, room on map) → Optionally place first order inline → Save

### 3. Sunday Batch Delivery
Open Ledger → See all queued pre-orders → Filter by hall → Mark each as delivered (stock decrements) → Mark as paid when cash collected → Clear completed

### 4. Tricycle Arrives
Open Stock tab → Tap "Add Inventory" → Log bags, source, cost → Stock updates immediately

### 5. End-of-Week Crew Payout
Open Stock tab → Scroll to Crew section → See each runner's delivered bags and total payout → Pay out

---

## Success Criteria

By launch, the app should:
- Replace the paper notebook entirely for daily operations
- Load in under 3 seconds on a mid-range Android phone
- Work offline for at least read operations
- Be installable as a PWA on the home screen
- Surface depletion-risk customers without manual tracking
- Track every bag from supplier → stock → customer with no gaps
- Calculate crew payouts automatically from delivery records
- Handle the full Sunday batch delivery workflow end-to-end
