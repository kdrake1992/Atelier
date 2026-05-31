@AGENTS.md

# Atelier — project guide

Atelier is a HelloTalk-style social app, but for **hobbies**: find people/communities who share your hobby, with a per-hobby community board (its own sections + vocabulary), search, follows, and 1:1 chat.

## Stack
- **Expo SDK 56** (React Native 0.85, React 19.2) + **Expo Router** + **React Native Web** — one codebase for iOS, Android, web. Routes live in `src/app` (typed routes + React Compiler are enabled). Path alias `@/* -> src/*`.
- **Supabase** (Postgres + Auth + Realtime + Storage + RLS). CLI is a dev dependency; local stack via Docker.
- **TanStack Query** for server state, **Zustand** for session/UI state, **react-hook-form + zod** for forms.
- Styling: the template's **StyleSheet + theme** (`src/constants/theme.ts`, `useTheme`). NativeWind was intentionally skipped for now (SDK-56 compatibility risk); it can be added later.
- `web.output` is `"single"` (SPA) — do NOT switch to `"static"` unless you add SSR-safe guards (the eager Supabase session load touches `window`).

## Key conventions
- Auth flow: redirect gate in `src/app/_layout.tsx` (no session → `(auth)`, session w/o profile → `(onboarding)`, done → `(app)`).
- **Writes needing safety checks go through Postgres RPCs**, not raw inserts: `start_direct_conversation`, `send_message`, `mark_read`, `unread_counts`.
- Security is enforced in **RLS**, not the UI. After any migration, run `npm run gen:types`.
- Product decisions are locked: **18+ only**, **open messaging** (blocks + who_can_message; no request/accept inbox), launch hobbies = knitting/sewing, photography, climbing, music, sports. Location is a coarse `areas` FK — never GPS.

## Commands
`npm run web` · `npm run typecheck` · `npm run supabase:start` · `npm run db:reset` · `npm run gen:types`

## Plan & status
Full roadmap: `~/.claude/plans/hello-so-i-want-hashed-petal.md`. Milestones 0 and 1 are done: scaffold + schema + auth gate, full create-profile wizard, community board (sections/posts/comments/search), profiles + follow, and realtime 1:1 chat — all verified (typecheck, web bundle, two-user API + realtime). Next: Milestone 2 (Home post composer + feed) and beyond.
