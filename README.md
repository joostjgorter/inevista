# 🩸 Ostrava

**A privacy-first social app for people with Type 1 Diabetes.**

Ostrava is inspired by Strava's engagement model but applied to the T1D lifestyle. Users log "Moments" — meals, hypos, wins, experiments — share them with the community, react, comment, and learn from each other's patterns.

> ⚕️ Ostrava is a peer-support and lifestyle platform. It does not provide medical advice and is not a medical device.

---

## Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + custom design system |
| UI Components | Radix UI primitives (shadcn-style) |
| Backend/DB | Supabase (Auth + Postgres + Storage) |
| Validation | Zod + React Hook Form |
| Toasts | Sonner |

---

## Setup

### 1. Clone and install

```bash
git clone <repo-url> ostrava
cd ostrava
npm install
```

### 2. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for it to provision (~2 minutes)

### 3. Set up the database

1. In Supabase dashboard, go to **SQL Editor**
2. Copy the contents of `supabase/schema.sql`
3. Paste and run it

### 4. Configure environment variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key  # only for seeding
```

Find these values in Supabase → **Settings → API**.

### 5. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 6. Seed demo data (optional)

```bash
npm run seed
```

This creates 8 demo users and 25 realistic Moments so the app feels alive immediately.

Demo login after seeding:
```
emma@ostrava.demo / demo-password-123
lucas@ostrava.demo / demo-password-123
```

---

## Project Structure

```
src/
├── app/
│   ├── page.tsx                    # Landing page
│   ├── layout.tsx                  # Root layout + font + toasts
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── signup/page.tsx
│   ├── (app)/                      # Protected app shell
│   │   ├── layout.tsx              # Top nav + bottom nav + auth check
│   │   ├── home/page.tsx           # Feed (community + following tabs)
│   │   ├── moments/
│   │   │   ├── new/page.tsx        # Create a Moment
│   │   │   └── [id]/page.tsx       # Moment detail + comments
│   │   ├── profile/[username]/page.tsx
│   │   ├── me/page.tsx             # Own profile + all moments
│   │   ├── discover/page.tsx       # Search + category + tag filter
│   │   ├── insights/page.tsx       # Community aggregate stats
│   │   └── settings/
│   │       ├── account/page.tsx    # Edit profile + export data
│   │       └── privacy/page.tsx    # Visibility settings
│   ├── onboarding/page.tsx         # Multi-step first-time setup
│   ├── privacy/page.tsx
│   ├── terms/page.tsx
│   └── community-guidelines/page.tsx
│
├── components/
│   ├── ui/                         # Base UI (button, input, card, etc.)
│   ├── layout/
│   │   ├── top-nav.tsx
│   │   └── bottom-nav.tsx          # Mobile sticky bottom nav
│   ├── moments/
│   │   ├── moment-card.tsx         # Feed card with reactions + save
│   │   ├── moment-form.tsx         # Create/log form with structured data
│   │   └── comment-section.tsx
│   ├── profile/
│   │   └── profile-header.tsx      # Avatar + stats + follow/unfollow
│   └── common/
│       ├── medical-disclaimer.tsx
│       ├── empty-state.tsx
│       └── loading-spinner.tsx
│
├── lib/
│   ├── supabase/
│   │   ├── client.ts               # Browser client
│   │   └── server.ts               # Server component client
│   ├── types.ts
│   ├── utils.ts
│   ├── validations.ts              # Zod schemas
│   └── constants.ts                # Categories, tags, etc.
│
└── middleware.ts                   # Auth route protection

supabase/
└── schema.sql                      # Full DB schema + RLS policies

scripts/
└── seed.ts                         # Demo data seeder
```

---

## Features

### Core MVP
- ✅ Email/password auth (Supabase Auth)
- ✅ User profile (display name, username, bio, T1D fields)
- ✅ Log Moments (title, description, category, tags, privacy level)
- ✅ Optional structured data (glucose before/after, carbs, insulin, duration)
- ✅ Community feed (public moments) + Following feed
- ✅ Moment detail page with full content + comments
- ✅ Reactions (Support / Useful / Relatable)
- ✅ Comments
- ✅ Save moments
- ✅ Follow / unfollow users
- ✅ Profile pages with stats
- ✅ Discover: search + category filter + tag filter
- ✅ Community Insights (category stats, tag trends, averages)
- ✅ Privacy controls: account visibility + per-post privacy
- ✅ Export my data as JSON
- ✅ Account deactivation (soft delete)
- ✅ Onboarding flow
- ✅ Medical disclaimer throughout
- ✅ Landing page with clear value prop

### Privacy by design
- ✅ All health fields optional
- ✅ Default post visibility: Friends (not Community)
- ✅ Row-level security on all tables
- ✅ No location tracking
- ✅ No ad-tech
- ✅ Export data at any time
- ✅ Explicit health data consent on signup

---

## Supabase Setup Details

### Row Level Security (RLS)

All tables have RLS enabled. Key policies:

| Table | Policy |
|---|---|
| `profiles` | Public profiles visible to authenticated users; private profiles only to owner |
| `moments` | Community moments visible to all auth users; Friends moments to followers only; Private only to owner |
| `comments` | Visible if parent moment is visible |
| `reactions` | Same as comments |
| `follows` | Readable by all authenticated users |
| `saved_moments` | Owner only |

### Storage (Optional)

For avatar uploads, create a public storage bucket called `avatars` in Supabase Storage and update `avatar_url` on the profile. The MVP uses DiceBear generated avatars as placeholder.

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | Public anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Seed only | Service role key (never expose client-side) |

---

## MVP Limitations

These are known gaps intentional to the MVP scope:

- **No real-time updates** — feed requires manual refresh for new posts
- **No push notifications** — notification bell is a placeholder
- **No avatar upload** — uses DiceBear initials avatars
- **No DMs** — not in MVP scope
- **No email verification flow UI** — Supabase sends emails automatically
- **No password reset UI** — use Supabase's hosted flow for now
- **No report content** — button placeholder only
- **Insights are simple** — aggregated counts, not ML-powered

---

## Future Extensions

Areas marked with `// Future:` comments in the code:

- **CGM integrations** — Dexcom, Libre API → real-time glucose overlays on Moments
- **AI insights** — Pattern detection across community data (e.g. "Your post-run glucose is 20% lower when you pre-bolus 45min vs 30min")
- **Native mobile app** — React Native or Flutter with the same Supabase backend
- **Group challenges** — Community streaks, weekly goals (e.g. "Log 7 days in a row")
- **Verified clinicians** — Badge system for endocrinologists and CDEs
- **Streak counter** — Consecutive days of logging
- **CGM data import** — Upload LibreView/Dexcom exports to augment Moments
- **Weekly digest** — Email summary of community patterns
- **Profile completeness meter** — Nudge to fill in optional T1D fields

---

## Contributing

This is an early-stage MVP. If you have T1D and want to contribute — whether code, UX feedback, or community moderation — open an issue.

---

*Made with 💙 for the T1D community.*
