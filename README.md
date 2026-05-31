# Atelier

A social app for finding people and communities who share your hobbies — like HelloTalk, but for hobbies instead of languages. Each hobby has its own community board with its own vocabulary, sections, and filters.

One codebase (Expo / React Native + React Native Web) runs on **iOS, Android, and web**, backed by **Supabase** (Postgres + Auth + Realtime + Storage + Row-Level Security).

> Full product/architecture plan: `~/.claude/plans/hello-so-i-want-hashed-petal.md`

## Prerequisites

- **Node.js** 20+ (this project was set up on Node 24 LTS)
- **Docker Desktop** — required to run the local Supabase stack
- That's it — the Supabase CLI is installed as a dev dependency.

## First-time setup

```bash
npm install                 # install dependencies
npm run supabase:start      # boot local Supabase (first run pulls Docker images — slow)
npm run gen:types           # generate typed DB bindings from the schema
```

`supabase:start` applies the migration in `supabase/migrations/` and the seed in `supabase/seed.sql` (the five launch hobbies + their boards). When it finishes it prints local URLs and keys; the defaults already match `.env`.

Copy `.env.example` to `.env` if you don't have one (it points at local Supabase).

## Running the app

```bash
npm run web        # open in a browser
npm run ios        # iOS simulator (macOS only)
npm run android    # Android emulator
npm start          # dev server with a QR code for Expo Go on a physical device
```

## Useful commands

| Command | What it does |
|---|---|
| `npm run typecheck` | TypeScript check (no emit) |
| `npm run lint` | Lint |
| `npm run db:reset` | Drop + recreate the local DB, re-apply migrations + seed |
| `npm run gen:types` | Regenerate `src/lib/supabase/database.types.ts` (run after every migration) |
| `npm run supabase:stop` | Stop the local Supabase stack |

Supabase Studio (local DB browser) runs at http://127.0.0.1:54323 while Supabase is up.

## Project structure

```
src/
  app/            Expo Router routes (and web URLs)
    (auth)/       login, signup, forgot-password
    (onboarding)/ create-profile (the gate)
    (app)/        authenticated area
      (tabs)/     Home · Board · Search · Profile
  features/       domain logic by feature (auth, profile, board, chat, …)
  components/     shared UI (ui/, layout/, themed primitives)
  lib/            supabase client, query client, env
  stores/         zustand stores (session, …)
supabase/
  migrations/     SQL schema (tables, RLS, triggers, RPCs)
  seed.sql        launch hobbies + boards + vocabulary
```

## Status

**Milestones 0–10 complete** (push delivery needs a device), plus seriousness scale and internationalization:
- Scaffold, full Postgres schema with Row-Level Security, auth + redirect gate
- Multi-step create-profile wizard (username, general-area, 1–2 hobbies + experience, gender, 18+, privacy)
- Community board per hobby — sections, posts, comments, text search, new-post composer
- Profiles (self + others), avatar upload, follow/unfollow, "Message" button
- Real-time 1:1 chat — live inbox with unread badges, optimistic send, blocks + who-can-message enforced
- **Home feed** — composer (text / image / public-or-followers visibility / hobby tag), likes, comments, delete-your-own; the **messages inbox now lives behind a 💬 icon** in the Home header
- **Follower / following lists** — tappable counts open list screens with inline follow/unfollow (block-aware)
- **People search** — Search tab with text + hobby / min-experience / gender / my-area filters; honors the `show_in_search` privacy flag, gender visibility, and blocks
- **Group chat** — create a group from people you follow, group thread (realtime), leave/mute; groups share the inbox with 1:1 chats
- **Profile tags** (up to 10, add/remove) shown on profiles; **image compression** before upload
- **Settings** (⚙️ on the Profile tab) — privacy toggles (visibility, who-can-message/follow, search/area/online), change password, disable/delete account
- **Atelier Plus (paid tier)** — manage-hobbies screen + paywall; the hobby cap is DB-enforced by tier (free 1–2, Plus up to 10). Billing is a dev stub — wire RevenueCat (mobile) / Stripe (web) before launch.
- **Moderation** — report users / posts (reason picker), block & unblock, blocked-users management screen; reports land in the `reports` table for an admin queue.
- **Push notifications (M9)** — Expo push-token registration, a `notify-on-message` Edge Function, and a DB trigger (no-op until configured). Token storage verified; full device delivery needs an EAS project + the function deployed.
- **Seriousness scale** — per-hobby 1–5 (relaxed → serious) next to experience, set in the wizard / manage-hobbies, shown on profiles, and filterable in Search.
- **Internationalization** — device-language detection + a persistent in-app language switcher (Settings → Language) + RTL flag for Arabic. 24 languages selectable; **11 have core translations** (English, Spanish, French, German, Italian, Brazilian Portuguese, Russian, Japanese, Korean, Simplified + Traditional Chinese) covering navigation, common actions, auth, and settings — other strings/languages fall back to English (files ready for translators).

All verified: TypeScript typecheck, web bundle, and multi-user API + realtime-delivery checks.

Before launch: real billing (RevenueCat/Stripe), push delivery (EAS + deploy the function), professional translations for the remaining strings/languages, and a hosted Supabase project + web host / EAS builds.
