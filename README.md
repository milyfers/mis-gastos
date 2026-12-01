# Mis Gastos

Progressive web app (PWA) to track monthly expenses. Built with Expo (React Native), Expo Router and Supabase.

## Setup

1. Use your Supabase project (or create one at https://supabase.com).
2. Copy `.env.example` to `.env` and paste your Project URL and publishable key.
3. Run `supabase/schema.sql` in the Supabase SQL Editor (it creates the `expenses` table with row level security).
4. `npm install`
5. `npx expo start --web -c`

## PWA install test

`npx expo export --platform web`, then serve the `dist/` folder over HTTPS.

## Icons

All icons are drawn by `node scripts/generate-icons.js`. Edit the colors in that file and run it again.
