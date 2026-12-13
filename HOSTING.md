# Host Stream Mafia

This guide deploys the Next.js site to Vercel and uses Supabase for authentication and PostgreSQL. The app needs server rendering, so deploy it as a Next.js project rather than as a static site. See the [Next.js deployment guide](https://nextjs.org/docs/app/getting-started/deploying) and [Vercel Git deployment guide](https://vercel.com/docs/git).

## 1. Put the project in GitHub

1. Unzip `Stream-Mafia.zip` on your computer.
2. Create an empty repository on GitHub, for example `stream-mafia`. Do not add a README or `.gitignore` there because the project already has them.
3. Open a terminal in the unzipped `stream-mafia` folder and run these commands, replacing the GitHub URL with your repository URL:

   ```bash
   npm install
   git init
   git add .
   git commit -m "Create Stream Mafia app"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/stream-mafia.git
   git push -u origin main
   ```

   Do not add `.env.local` to GitHub. `.gitignore` excludes `.env*` files other than `.env.example`.

## 2. Create and prepare Supabase

1. Create a Supabase project and keep its database password private.
2. In **Project Settings → API**, copy the project URL and publishable key (or legacy anon key).
3. Apply the database migration. The simple option is to open **SQL Editor → New query**, paste the contents of `supabase/migrations/202612130001_initial.sql`, and run it. Alternatively, install the Supabase CLI and run these commands from the project folder:

   ```bash
   npx supabase login
   npx supabase link --project-ref YOUR_PROJECT_REF
   npx supabase db push
   ```

4. After the first account is created on the deployed site, make it the administrator in **SQL Editor**. Replace the email and run:

   ```sql
   update public.profiles
   set role = 'admin'
   where id = (select id from auth.users where email = 'you@example.com');
   ```

   Run this trusted SQL operation yourself for the first admin; ordinary accounts cannot promote themselves.

## 3. Get a TMDB API key

Create a TMDB account, request an API key from its API settings, and keep the key private. The app calls TMDB from server-side code. See [TMDB’s API documentation](https://developer.themoviedb.org/docs) and [terms](https://www.themoviedb.org/api-terms-of-use).

## 4. Deploy through Vercel

1. Sign in to Vercel and choose **Add New → Project**.
2. Import the GitHub repository you created. If the repository contains the app at its root, leave **Root Directory** as `./`.
3. Vercel should detect Next.js. Keep the default install and build settings (`npm install` and `npm run build`).
4. Add these variables under **Project Settings → Environment Variables**. Select Production; add Preview too if you want preview deployments to use the same services.

   | Variable | Value |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase publishable/anon key |
   | `TMDB_API_KEY` | TMDB API key |
   | `NEXT_PUBLIC_SITE_URL` | Your public site origin, including `https://`, with no trailing slash |

   `SUPABASE_SERVICE_ROLE_KEY` is not required by this app. Do not put a service-role key in a `NEXT_PUBLIC_` variable. Next.js exposes variables with that prefix to browser code; see [Next.js environment variables](https://nextjs.org/docs/app/guides/environment-variables).

5. Select **Deploy**. When the first deployment finishes, copy its production URL, such as `https://stream-mafia.vercel.app`.
6. If you only learned the URL after deploying, set `NEXT_PUBLIC_SITE_URL` to it in Vercel and redeploy. Vercel applies environment variable changes to new deployments, not deployments already built; see [Vercel environment variables](https://vercel.com/docs/environment-variables/managing-environment-variables).

## 5. Configure Supabase Auth URLs

In Supabase, open **Authentication → URL Configuration**:

1. Set **Site URL** to the exact production origin from Vercel, such as `https://stream-mafia.vercel.app`.
2. Add `https://stream-mafia.vercel.app/auth/callback` to **Redirect URLs**.
3. For local development, also allow `http://localhost:3000/**`.
4. If using Vercel preview deployments, add the preview wildcard matching your Vercel account/team, such as `https://*-YOUR-TEAM-SLUG.vercel.app/**`. Keep the Site URL set to the stable production URL.

The callback route handles confirmation and password-reset links. Supabase documents the production Site URL and redirect allowlist in its [redirect URL guide](https://supabase.com/docs/guides/auth/redirect-urls). After changing environment variables in Vercel, redeploy so the new values are included.

## 6. Add your video providers

1. Sign in to the deployed site with the account promoted to admin.
2. Open `/admin/settings` and add each trusted video hostname, such as `player.example.com`. Enter only the hostname, without `https://`, path, or port.
3. Open `/admin`, search and import a movie or show from TMDB, then add a video embed URL. For a TV title, open its episode list and add a source to the specific episode.
4. Check the public movie/show page and select **Watch**. The URL is placed in an iframe without altering its query string or hash. Some providers block iframe embedding; the site does not bypass those restrictions.

## 7. Verify the hosted site

- Sign up and complete email confirmation.
- Sign in, sign out, and try the password reset email.
- Confirm `/admin` redirects non-admin accounts away.
- Import a TMDB title and confirm it shows as unavailable until a video source is enabled.
- Add a source from an approved domain and confirm playback; try an unapproved host and confirm it is rejected.
- Test the site on a phone-sized screen.

The source build and route smoke check passed locally. Supabase, email delivery, TMDB requests, and third-party playback must be checked again after you add your own production credentials and provider URLs.

## Optional: use a custom domain

Add the domain in **Vercel → Project → Settings → Domains** and follow Vercel’s DNS instructions. Once it resolves, change `NEXT_PUBLIC_SITE_URL` in Vercel, update the Supabase Site URL and callback redirect to use the custom domain, and redeploy. Keep the old Vercel URL as an additional redirect while migrating if you still need it.
