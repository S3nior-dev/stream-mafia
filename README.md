# Stream Mafia

Stream Mafia is a Next.js App Router starter for a premium streaming catalog. It uses TMDB for discovery and metadata, Supabase for authentication and persistent content, and administrator-managed third-party embeds for playback. A TMDB title is not playable until it has an enabled, approved video source.

## Requirements

- Node.js 20.9 or later and npm
- A Supabase project
- A TMDB API key (v3 API key)
- Optional: Supabase CLI for applying migrations from your computer

## Configure Supabase

1. Create an account at [supabase.com](https://supabase.com/) and create a project. Save the database password somewhere private.
2. In the project dashboard, open **Project Settings → API**. Copy the Project URL and the publishable key (or legacy anon key).
3. Copy `.env.example` to `.env.local`. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_SITE_URL=http://localhost:3000`.
4. Apply `supabase/migrations/202612130001_initial.sql`. You can paste its contents into **SQL Editor → New query** and run it, or install the Supabase CLI, run `supabase login`, `supabase link --project-ref YOUR_PROJECT_REF`, and `supabase db push` from this directory.
5. In **Authentication → URL Configuration**, set the local Site URL to `http://localhost:3000` and add `http://localhost:3000/auth/callback` to Redirect URLs. Add your production domain before deploying.
6. Create your account in the app, then promote that account from the trusted Supabase SQL Editor. Replace the email with your signup email and execute:

   ```sql
   update public.profiles
   set role = 'admin'
   where id = (select id from auth.users where email = 'you@example.com');
   ```

   The profile trigger creates ordinary user profiles. The role field is not writable by ordinary users; grant the first administrator only through the trusted dashboard/SQL process.
7. Open `/admin/settings` and add every video provider hostname you trust, in lowercase without a scheme or path (for example `video.example.com`). The admin form accepts HTTPS URLs only and rejects domains absent from this table.

## Configure TMDB

1. Create a TMDB account and request an API key from the account settings API page.
2. Add it as `TMDB_API_KEY` in `.env.local`. This value is read only by server-side code; do not prefix it with `NEXT_PUBLIC_`.
3. TMDB image URLs use its image CDN. The site includes the required attribution in the footer. See [TMDB API terms](https://www.themoviedb.org/api-terms-of-use).

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Sign up, promote your account to administrator, then open `/admin`. Search and import a movie or show, add a trusted video host in Supabase, then add its embed source. The server preserves the supplied URL (including query strings and hash fragments) and renders it in a responsive iframe. Browsers/providers may refuse embedding; Stream Mafia does not bypass those restrictions.

## Deploy

For the complete Vercel and Supabase production walkthrough, see [HOSTING.md](./HOSTING.md). Deploy as a Node.js Next.js app on a platform that supports Next.js server rendering. Never commit `.env.local`, the service-role key, or a TMDB secret. Most app operations use the user-scoped Supabase SSR client plus RLS; the service-role key is not needed by this starter.

## Current implementation

Included: responsive dark storefront; TMDB home discovery, search and browsing; movie and TV detail routes; TMDB admin search/import; TV season/episode metadata import and episode-source entry; admin role gate; provider-validated movie and episode embeds; iframe player with server selection; sign up/sign in/password reset; profile editing and sign out; watchlist; trusted-provider settings; Supabase schema and RLS; migration and setup guide.

Not yet complete: manual metadata editing after import, video-source enable/edit/reordering controls, homepage section ordering and curated rails, custom category assignment UI, user administration, watch-history and supported playback-progress integrations, search history/suggestions, full browse filters/pagination, and end-to-end verification against live Supabase/TMDB credentials. The player deliberately does not invent playback progress. Add those modules before treating the project as production-ready.

## Key routes

- `/` storefront
- `/browse/movie`, `/browse/tv`, `/browse/anime`
- `/search?q=...`
- `/movie/[tmdbId]`, `/tv/[tmdbId]`
- `/watch/movie/[tmdbId]`, `/watch/tv/[tmdbId]?season=1&episode=1`
- `/login`, `/register`, `/my-list`
- `/admin`

## Environment variables

| Name | Purpose | Browser safe |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | RLS-scoped public key | Yes |
| `SUPABASE_SERVICE_ROLE_KEY` | Reserved for trusted server admin tasks; unused currently | No |
| `TMDB_API_KEY` | TMDB server-side API key | No |
| `NEXT_PUBLIC_SITE_URL` | Public app origin | Yes |
