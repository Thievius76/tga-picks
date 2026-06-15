# TGA Picks Challenge — Setup Guide
*Read this start to finish once. Takes about 15–20 minutes total.*

---

## What you're setting up

- **Supabase** — free cloud database that keeps everyone's picks + scores in sync in real time
- **Vercel** — free hosting so everyone accesses the app from a URL on their phone/laptop
- **The app** — auto-fetches nominees, auto-detects winners during the show, live scoreboard

---

## Step 1: Create a Supabase project (5 min)

1. Go to **https://supabase.com** and sign up (free)
2. Click **"New project"**
   - Name it: `tga-picks`
   - Set a database password (save it somewhere, you won't need it much)
   - Region: pick US East or whatever's closest
3. Wait ~2 minutes for the project to spin up
4. Once ready, go to **Settings > API** in the left sidebar
5. Copy these two values — you'll need them shortly:
   - **Project URL** (looks like `https://abcxyz.supabase.co`)
   - **anon public** key (long string under "Project API keys")

---

## Step 2: Set up the database tables (2 min)

1. In your Supabase project, click **SQL Editor** in the left sidebar
2. Click **New query**
3. Open the file `supabase-setup.sql` from this project folder
4. Copy the entire contents and paste into the SQL editor
5. Click **Run** (green button)
6. You should see "Success. No rows returned" — that's correct ✓

---

## Step 3: Deploy to Vercel (5 min)

### Option A: Via GitHub (recommended)
1. Create a free account at **https://github.com** if you don't have one
2. Create a new repository called `tga-picks`
3. Upload all these project files to it (drag and drop in GitHub's web UI)
4. Go to **https://vercel.com** and sign up with your GitHub account
5. Click **"Add New Project"** → import your `tga-picks` repo
6. Before deploying, click **"Environment Variables"** and add:
   - `VITE_SUPABASE_URL` = your Project URL from Step 1
   - `VITE_SUPABASE_ANON_KEY` = your anon key from Step 1
7. Click **Deploy** — Vercel builds it automatically
8. You'll get a URL like `https://tga-picks.vercel.app` — that's your app!

### Option B: Vercel CLI (if you're comfortable with terminal)
```bash
npm install -g vercel
cd tga-picks-app
cp .env.example .env.local
# Edit .env.local with your Supabase values
vercel deploy
# Follow prompts, add env vars when asked
```

---

## Step 4: Test it

1. Open your Vercel URL on your phone
2. Enter your name, hit "Join as Player"
3. Open the same URL on another device/browser with a different name
4. Make some picks — you should see them show up in the player list within seconds

---

## How to use it on show night

### Before the show (you + friends)
1. Everyone opens the URL on their phone
2. Everyone enters their name and makes their picks (3 per category, ranked)
3. You (admin) log in with your name + click "Admin Login"
4. 30 min before showtime: go to Admin Panel → click **"Lock All Picks"**

### During the show
1. In Admin Panel, click **"▶ Start Live Watch"**
2. The app will automatically check the TGA website every 3 minutes for new winners
3. When a winner is announced on TV, it'll detect it and update everyone's scoreboard automatically
4. If auto-detect misses one (it might — the TGA site doesn't always update instantly), you can manually select the winner in the dropdown below

### Backup: Manual winner entry
The admin panel shows every category with a dropdown. If auto-detect is slow, just select the winner yourself — it updates everyone instantly.

---

## Every year going forward

- The app will auto-fetch new nominees from thegameawards.com when it loads
- If categories changed, hit "Refresh Nominees" in the Admin Panel
- All you need to do is share the same Vercel URL with your group

---

## Troubleshooting

**Picks not syncing between devices?**
- Check your Supabase URL and key are entered correctly in Vercel's environment variables
- Redeploy after adding env vars (Vercel > your project > Redeploy)

**Auto-detect not finding winners?**
- TGA's website may not update in real time during the show — manual entry is the reliable backup
- The app checks every 3 minutes, so there may be a slight delay

**Someone can't access the site?**
- Just share the Vercel URL — it works on any browser, no app install needed

---

## Your files

```
tga-picks-app/
├── src/
│   ├── App.jsx          ← The entire app
│   └── main.jsx         ← Entry point
├── index.html
├── vite.config.js
├── package.json
├── vercel.json
├── .env.example         ← Copy to .env.local and fill in
└── supabase-setup.sql   ← Run this in Supabase SQL Editor
```
