# CLAUDE.md

FlowTrack — a Next.js PWA for managing water distribution operations (customers, orders, stock, crew payroll) across market halls in Kumasi.

## Stack
- Framework: Next.js 14+ (App Router) + TypeScript
- Styling: Tailwind CSS + shadcn/ui
- PWA: next-pwa (service worker, offline, install prompt)
- Database: Supabase (Postgres + Auth + Realtime + Storage)
- Deployment: Vercel
- Icons: Lucide React

## Supabase
- CLI is installed and authenticated (`supabase` v2.101.0)
- Project linked: `piyjzgmqknlyfrgmgkcm` (FlowTrack Project, West EU)
- Use `supabase db push` or migrations to create/modify schemas — do NOT leave empty placeholders
- When a module requires database tables, create the migration and push it immediately
- Use `supabase/migrations/` for all schema changes

## Rules
- Mobile-first — design for 375px–430px viewport first, then scale up
- All business data persisted in Supabase — no local-only state for critical records
- Row-Level Security on all tables — `user_id` column, policies enforced
- Offline reads via service worker cache, offline writes queued and synced
- All prices in GHS (Ghana Cedis)
- Touch targets minimum 44px
- Use App Router conventions (server components by default, `"use client"` only when needed)
- No ORMs — use Supabase JS client directly

## Planning
- Save all plans to `.agent/plans/` folder
- Naming convention: `{sequence}.{plan-name}.md` (e.g., `1.project-scaffold.md`, `2.design-system.md`)
- Plans should be detailed enough to execute without ambiguity
- Each task in the plan must include at least one validation test to verify it works
- Include a complexity indicator at the top of each plan:
  - Simple — Single-pass executable, low risk
  - Medium — May need iteration, some complexity
  - Complex — Break into sub-plans before executing

## Development Flow
1. **Plan** — Create a detailed plan and save it to `.agent/plans/`
2. **Build** — Execute the plan to implement the feature
3. **Validate** — Test and verify the implementation works correctly
4. **Iterate** — Fix any issues found during validation

## Progress
Check PROGRESS.md for current module status. Update it as you complete tasks.
