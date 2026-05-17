# Vercel Free Tier Deployment Guide

Deploy both the Grid Management app and Consumer Energy Portal to Vercel's free Hobby plan.

## Prerequisites

- A [Vercel account](https://vercel.com) (sign up with GitHub, GitLab, or email)
- Your project pushed to a Git repository (GitHub recommended)
- A Supabase project (free tier) with database set up
- Vercel CLI (optional): `npm install -g vercel`

---

## Architecture on Vercel

Both apps are **static sites** (no server-side rendering). They communicate directly with Supabase's cloud REST API and Edge Functions. No backend runs on Vercel.

```
Browser ──► Vercel (Grid App) ──► Supabase REST API
         └── Vercel (Consumer App) ──► Supabase REST API
```

---

## Deploying the Grid Management App (Root)

### Via Vercel Dashboard (Recommended)

1. Push your repo to GitHub
2. Go to [vercel.com/new](https://vercel.com/new)
3. Import your GitHub repository
4. Configure the project:

   | Setting | Value |
   |---------|-------|
   | Root Directory | `./` (default) |
   | Framework Preset | Vite |
   | Build Command | `npm run build` |
   | Output Directory | `dist` |
   | Install Command | `npm install` |
   | Node.js Version | 18.x |

5. Add environment variables:

   | Variable | Value |
   |----------|-------|
   | `VITE_SUPABASE_URL` | `https://<your-ref>.supabase.co` |
   | `VITE_SUPABASE_ANON_KEY` | Your Supabase anon key |
   | `VITE_API_URL` | `https://<your-ref>.supabase.co/rest/v1` |

   > Get these from Supabase Dashboard → **Settings → API**

6. Click **Deploy**

### Via Vercel CLI

```bash
# From the project root
vercel login
vercel --prod

# Follow prompts:
# ? Set up and deploy? Y
# ? Which directory? ./
# ? Override settings? N
# ? Add environment variables? Y (add the 3 vars above)
```

---

## Deploying the Consumer App

### Via Vercel Dashboard

1. Vercel → **Add New Project** → Import your repository
2. Configure:

   | Setting | Value |
   |---------|-------|
   | Root Directory | `consumer-app` (click Edit to select the folder) |
   | Framework Preset | Vite |
   | Build Command | `npm run build` |
   | Output Directory | `dist` |
   | Install Command | `npm install` |
   | Node.js Version | 18.x |

3. Add environment variables (same as grid app):

   | Variable | Value |
   |----------|-------|
   | `VITE_SUPABASE_URL` | `https://<your-ref>.supabase.co` |
   | `VITE_SUPABASE_ANON_KEY` | Your Supabase anon key |
   | `VITE_API_URL` | `https://<your-ref>.supabase.co/rest/v1` |
   | `VITE_APP_NAME` | `Smart Grid Consumer` |

4. Click **Deploy**

### Via Vercel CLI

```bash
cd consumer-app
vercel --prod
# Vercel auto-detects the framework as Vite
```

---

## SPA Routing Configuration

Both projects include a `vercel.json` file. This is required so that React Router works when users refresh a page or navigate directly to a route.

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

If you see a **404 on page refresh**, verify this file exists in the project root:

- Grid app: `/vercel.json`
- Consumer app: `/consumer-app/vercel.json`

---

## Post-Deployment Checklist

- [ ] Both apps load without errors
- [ ] Grid app shows sensor map and analytics
- [ ] Consumer app login page loads
- [ ] Login with test credentials works (`METER-001` / `password123`)
- [ ] Environment variables are set correctly in Vercel dashboard
- [ ] Supabase CORS allows your Vercel domain (usually automatic for `.vercel.app`)

---

## Custom Domain (Optional)

1. Vercel Dashboard → Project → **Domains**
2. Enter your domain (e.g., `grid.zesco.co.zm`)
3. Update DNS records as instructed by Vercel
4. Vercel auto-provisions SSL certificate

---

## Redeploying After Changes

### Automatic (Recommended)
Push to your Git repository's default branch. Vercel auto-deploys.

### Manual via Dashboard
Vercel → Project → **Deployments** → three-dot menu → **Redeploy**

### Manual via CLI
```bash
vercel --prod
```

---

## Troubleshooting

### Blank page on deployment
- Check environment variables in Vercel dashboard
- Run build locally to verify no TypeScript errors: `npm run build`
- Check browser console for CORS or API errors

### API calls failing
- Verify `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` match your Supabase project
- Check Supabase RLS policies allow requests from your domain
- Temporarily disable RLS for a table to test: `ALTER TABLE readings DISABLE ROW LEVEL SECURITY;`

### 404 on page refresh
- Confirm `vercel.json` exists with the rewrites rule (see above)
- Redeploy after adding/editing `vercel.json`

### Build fails
- `rm -rf node_modules package-lock.json && npm install` locally to verify deps
- Check Node.js version in Vercel settings is 18.x
- Review build logs in Vercel dashboard

### Consumer app shows "No routes matched"
- Verify consumer app's `vercel.json` exists in `/consumer-app/vercel.json`
- If deploying consumer app from a subdirectory, Vercel picks up the right `vercel.json`

---

## Free Tier Limits

| Resource | Hobby Plan Limit |
|----------|-----------------|
| Bandwidth | 100 GB / month |
| Build minutes | 6,000 min / month |
| Serverless functions | 100 GB-hours / month |
| Concurrent builds | 1 |
| Team members | 1 |
| Custom domains | 100 |
| SSL certificates | Automatic |
| DDoS protection | Included |

---

## Useful Links

- [Vercel Dashboard](https://vercel.com)
- [Vercel Docs: Vite](https://vercel.com/docs/frameworks/vite)
- [Vercel Environment Variables](https://vercel.com/docs/projects/environment-variables)
- [Supabase Dashboard](https://supabase.com)
