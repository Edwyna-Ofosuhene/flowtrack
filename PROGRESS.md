# Progress

Track progress through FlowTrack modules. Update this file as you complete tasks.

## Convention
- `[ ]` = Not started
- `[-]` = In progress
- `[x]` = Completed

## Modules

### Module 1: Project Scaffold + Auth
- [x] Next.js app with App Router + TypeScript
- [x] Tailwind CSS + shadcn/ui setup
- [x] PWA config (next-pwa, manifest, service worker)
- [x] Supabase project + client setup
- [x] Auth (login/signup) + protected routes
- [ ] Deploy to Vercel

### Module 2: Design System + UI Primitives
- [x] Theme tokens (light/dark)
- [x] Shared components (Avatar, FlameChip, Pill, Card, Button, Stepper, etc.)
- [x] Bottom tab navigation
- [x] Modal sheet system

### Module 3: Customer Management
- [x] Database tables + RLS policies
- [x] People list screen (search, filter, risk sort)
- [x] Add/Edit Customer modal + room map
- [x] Customer Detail modal
- [x] Delete with cascade

### Module 4: Order Entry + Sales
- [x] Pre-sales table + RLS
- [x] Order Sheet modal (sell now / place order)
- [x] Delivery method + runner assignment
- [x] Stock decrement on sale
- [x] WhatsApp message preview

### Module 5: Pre-Sales Ledger
- [x] Ledger screen with hall filter
- [x] Payment + delivery status badges
- [x] Progress ring (queue vs. target)
- [x] Sunday countdown
- [x] Mark delivered / undo / mark paid / clear completed

### Module 6: Stock & Crew Management
- [x] Stock + inventory log tables + RLS
- [x] Per-hall stock tiles + low-stock warnings
- [x] Add inventory modal
- [x] Crew table + payout calculation
- [x] Crew list with weekly totals

### Module 7: Home Screen + Action Queue
- [x] Summary cards (stock, presales)
- [x] Weekly sales trendline chart
- [x] Risk-sorted customer action queue
- [x] Risk-based sorting
- [x] Quick sell action
- [x] Toast notifications

### Module 8b: Enhancements (Round 4)
- [x] Dynamic halls — DB table + context, replacing hardcoded enum
- [x] Hall management UI (add/remove halls from Stock page)
- [x] All components updated to use dynamic halls from context
- [x] Date formatting uses local timezone across all displays
- [x] Batch-based stock tracking — progress ring shows current batch, sold incremented on delivery/sale
- [x] Unit tests updated for new API (56 tests passing)

### Module 8: Offline + PWA Polish
- [x] Service worker caching strategy
- [x] Offline write queue + sync
- [x] Install prompt
- [x] Push notifications (low stock, depletion alerts)
- [x] App icon + splash screen
