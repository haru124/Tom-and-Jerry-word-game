# Setup: free hosting + Google login + saved stats

Total cost: 0. Time: about 30 minutes. Do the steps in order.

## 1. Put the code on GitHub
1. Create a free account at github.com and a new repository (private is fine).
2. Upload the contents of this folder (the folder itself should not be nested twice).

## 2. Turn on free hosting (GitHub Pages)
1. Repo > Settings > Pages > Source: **GitHub Actions**.
2. Go to the Actions tab and wait for "Deploy to GitHub Pages" to finish (green tick).
3. Your game link is `https://YOUR-USERNAME.github.io/REPO-NAME/`. Open it on laptop and phone. It already works in guest mode.

## 3. Create the free database (Supabase)
1. supabase.com > New project (free plan). Pick any name and region, save the database password.
2. Open **SQL Editor** > New query > paste all of `db/schema.sql` > Run.
3. Open **Project Settings > API**. Copy the **Project URL** and the **anon public** key.
4. Put them in `services/config.js`, commit, and push. The site redeploys by itself.

## 4. Turn on Google login
1. Supabase: **Authentication > Sign In / Providers > Google**. Copy the **Callback URL** shown there.
2. console.cloud.google.com > create a project > **APIs & Services > OAuth consent screen** (External, fill the basics, add yourself as a test user or publish it) > **Credentials > Create credentials > OAuth client ID > Web application**.
3. Under **Authorized redirect URIs** paste the Supabase callback URL. Create, then copy the Client ID and Client Secret.
4. Paste both into the Supabase Google provider and Save.
5. Supabase **Authentication > URL Configuration**: set **Site URL** to your GitHub Pages link, and add the same link under **Redirect URLs**.

## 5. Test
Open your game link, tap **Login with Google**, play a game, and check that the top-right bar shows your streak and win rate. Check the `profiles` table in Supabase (Table Editor) to see your row.

## Troubleshooting
- Tapping Login says "not set up": `services/config.js` is still empty, or the site has not redeployed yet.
- Google says "redirect_uri_mismatch": the Supabase callback URL in step 4.3 does not match exactly.
- Back on the game page but not logged in: check the Site URL and Redirect URLs in step 4.5.
- Supabase pauses free projects after about a week with no activity. Open the dashboard and click Restore.
