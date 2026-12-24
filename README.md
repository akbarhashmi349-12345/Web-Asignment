# DBZ Universe — 3D Dragon Ball Multiverse & AI Scouter

A cinematic, dark-themed 3D Dragon Ball Universe experience built with **Next.js (App Router)**, **Tailwind CSS**, **Three.js / React Three Fiber**, **Framer Motion**, **Supabase**, and **OpenRouter API**.

## Features

1. **100+ Characters & Forms Auto-Fetched from Dragon Ball API (`https://dragonball-api.com`)**:
   - Top Navbar **Characters** mega-dropdown automatically loads all 100+ characters (live API characters + canonical DBS/GT/Movie expansion) without manual entry.
   - Click any character to inspect all of their forms, then click any form to summon them in **Center 3D** for **15 seconds** with power-up surge, volumetric GLSL aura, lightning arcs, energy blast beam, and screen shake.
2. **Ask Character — Live 3D AI Chat Board**:
   - Powered by **OpenRouter API** (`/api/chat`) with automatic character & form detection.
   - Asking about **Goku**, **Vegeta**, **Ultra Instinct**, **Ultra Ego**, **Beast Form**, etc. dynamically manifests that exact character & form in 3D beside the chat while answering in character.
3. **Character Profile, Top 10 Strongest, Favourites, Search & News**:
   - Detailed **Power** stats, **Abilities**, **Advantages**, and **Drawbacks** per character & form.
   - **Top 10 Strongest** leaderboard, **Favourites** bookmarking, global **Search Bar**, and **Dragon Ball News** briefings.
4. **Supabase Backend & Vercel Ready**:
   - Tables: `characters`, `forms`, `chat_history` (see `supabase/schema.sql`).
   - Auto-seeds `characters` and `forms` from `dragonball-api.com` via `/api/characters` and `/api/sync`.

## Setup

1. Copy `.env.example` to `.env.local` and add your keys:
   ```bash
   cp .env.example .env.local
   ```
2. Run `supabase/schema.sql` in your Supabase SQL Editor to create the `characters`, `forms`, and `chat_history` tables.
3. Start locally:
   ```bash
   npm run dev
   ```
4. Deploy to **Vercel**:
   - Push to GitHub and import into Vercel, or run `vercel --prod`.
   - Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `OPENROUTER_API_KEY` in Vercel Project Settings → Environment Variables.
