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
Full roadmap: `~/.claude/plans/hello-so-i-want-hashed-petal.md`. Milestones 0–10 done & verified (M9 push: token storage verified, device delivery needs EAS), plus a per-hobby **seriousness scale** (1–5, filterable in Search) and **internationalization** (i18next + expo-localization device detection + persistent switcher at Settings → Language + RTL flag for Arabic; 24 languages selectable, 11 with core translations — en/es/fr/de/it/pt-BR/ru/ja/ko/zh-Hans/zh-Hant — covering tabs/common/auth/settings, rest fall back to English via en.ts which holds all keys). Earlier milestones: scaffold + schema + auth gate; create-profile wizard; community board (sections/posts/comments/search); profiles + follow + message; realtime 1:1 chat; and the **Home feed** (composer with text/image/visibility, likes, comments, delete-own) with the **messages inbox moved behind a 💬 icon** in the Home header; **follower/following list screens** (tappable counts, inline follow, block-aware); and **people search** (Search tab: text + hobby/experience/gender/area filters via the search_users RPC, honoring show_in_search + blocks + gender visibility); **group chat** (create a group from people you follow, group thread, leave/mute); **profile tags** (up to 10, add/remove); **image compression** on upload; and a **Settings hub** (privacy toggles, change password, disable/delete account) reached via the ⚙️ on the Profile tab; and **Atelier Plus** (paid tier): a manage-hobbies screen + paywall, with the hobby cap DB-enforced by tier (free 1–2, plus up to 10). Billing is a DEV stub (`dev_set_subscription`) — replace with RevenueCat/Stripe webhooks before launch; and **moderation** (report users/posts/messages, block/unblock, blocked-users screen; reports land in the `reports` table for an admin queue).

**i18n how-to:** strings live in `src/lib/i18n/translations/*.ts` (en.ts = source of truth with every key); add a language by creating a file + registering it in `translations/index.ts` (it's already in `locales.ts`). Use `const { t } = useTranslation()` then `t('namespace.key')`. Extraction so far covers tabs, auth, settings hub, and the language screen; remaining screens still have English literals to migrate with the same pattern.
