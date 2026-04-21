# Snackbar 🍽

Your personal food journal. Log restaurants you visit, rate the full experience, add photos and tags, and see everything pinned on a beautiful parchment-style map.

---

## Stack
- **Next.js 14** (App Router)
- **Supabase** — database + photo storage
- **Google Maps JS API** — parchment map + custom pins
- **Google Places API** — restaurant search/autocomplete
- **Vercel** — deployment
- **Tailwind CSS**

---

## Setup (one-time, ~20 minutes)

### 1. Supabase

1. Go to [supabase.com](https://supabase.com) → New project
2. Once created, go to **SQL Editor** → paste the entire contents of `supabase-schema.sql` → **Run**
3. Go to **Settings → API** → copy:
   - Project URL
   - `anon` public key
   - `service_role` secret key (keep this safe, never commit it)

### 2. Google Maps + Places API

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a project (or use an existing one)
3. Go to **APIs & Services → Library** and enable:
   - **Maps JavaScript API**
   - **Places API**
4. Go to **APIs & Services → Credentials → Create Credentials → API Key**
5. (Recommended) Restrict the key:
   - HTTP referrers: `https://your-app.vercel.app/*` and `http://localhost:3000/*`
   - APIs: Maps JavaScript API + Places API only

### 3. Local environment

```bash
cp .env.example .env.local
```

Fill in `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
NEXT_PUBLIC_GOOGLE_MAPS_KEY=AIza...
```

### 4. Install and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Deploy to Vercel

### Option A — Vercel CLI (fastest)
```bash
npm i -g vercel
vercel
```

### Option B — GitHub
1. Push this folder to a GitHub repo
2. Go to [vercel.com](https://vercel.com) → New Project → Import repo
3. Add all four environment variables in the Vercel dashboard under **Settings → Environment Variables**
4. Deploy

---

## How to use

- **Map view** — your logged places appear as teardrop pins. Tap a pin to see the floating card.
- **+ button** — opens the log drawer. Search for the restaurant by name (Google Places autocomplete), fill in what you ate, rate it 1–10, add tags and photos.
- **Journal view** — scrollable list of everything you've logged, filterable by tag and city.
- **Filters** — city dropdown + meal/vibe chips at the top filter both the map and the journal.
- **Edit** — tap any card (journal) or the edit button on the floating map card to update details, add more photos, or delete.

---

## Project structure

```
snackbar/
├── app/
│   ├── api/places/          # Google Places proxy (keeps key server-side)
│   │   ├── route.ts         # Autocomplete
│   │   └── details/route.ts # Place details (lat/lng)
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx             # Main app shell
├── components/
│   ├── MapView.tsx          # Google Map + custom pins
│   ├── TopBar.tsx           # City selector + filter chips
│   ├── BottomNav.tsx        # Map / Journal tabs + FAB
│   ├── PlaceCard.tsx        # Floating card when pin is tapped
│   ├── JournalView.tsx      # Scrollable list
│   └── AddEditDrawer.tsx    # Log / edit form
├── lib/
│   ├── supabase.ts          # Supabase client + Place type
│   ├── useGoogleMaps.ts     # Lazy Maps loader hook
│   └── usePlaces.ts         # Places autocomplete hook
├── public/
│   └── manifest.json        # PWA manifest
├── supabase-schema.sql      # Paste into Supabase SQL Editor
├── .env.example
└── vercel.json
```

---

## Map style

The parchment look is a custom Google Maps style defined in `components/MapView.tsx` in the `MAP_STYLE` array. You can tweak the colors there — `#f0ebe0` is the base parchment tone.

---

## Adding more tags

In `components/AddEditDrawer.tsx`, find the `TAGS` array and add entries:
```ts
{ id: 'brunch', label: '🥞 Brunch' },
```

The same tag will automatically appear in `components/TopBar.tsx` if you add it to the `FILTERS` array there too.
