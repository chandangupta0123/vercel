# Deploy to Vercel

## ⚠️ Important Limitations

| Limit | Detail |
|-------|--------|
| **Function timeout** | 10 seconds (Hobby/free) — AI calls may occasionally timeout |
| **Cold starts** | 1-3s delay on first request after idle |
| **Memory** | 1024 MB max |
| **Bundle size** | 50 MB max |

> For production with heavy AI usage, use **Render.com** or **Railway** instead.

---

## Step 1: Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/cg-code.git
git push -u origin main
```

---

## Step 2: Deploy on Vercel

1. Go to **https://vercel.com** → Sign up with GitHub
2. Click **Add New Project**
3. Select your GitHub repo
4. Vercel will auto-detect **Vite** framework
5. Set these values:
   - **Framework Preset**: Vite
   - **Root Directory**: `./` (leave default)
   - **Build Command**: `cd frontend && npm install && npm run build`
   - **Output Directory**: `frontend/dist`
6. Click **Environment Variables** and add:
   - `GEMINI_API_KEY` = your real Gemini key
7. Click **Deploy**

You'll get a URL like `https://cg-code.vercel.app`

---

## How it works on Vercel

```
User → Vercel Edge Network
       ├── Static files (React app) → /, /problems, /interview
       └── Serverless Function → /api/* (backend + AI merged)
              ↓
         Gemini API
```

- **Frontend** routes are served as static files
- **API routes** (`/api/problems`, `/api/ai/*`, `/api/execute`) hit the serverless function
- **No separate containers** — everything runs on Vercel's infrastructure

---

## Local development still works with Docker

```bash
docker compose up
```

This uses the separate `backend/` and `ai-service/` containers as before.

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| "AI service error" / timeout | Gemini calls >10s hit Vercel limit. Retry or upgrade to Pro ($20/mo = 60s timeout) |
| "fetch failed" | Check Vercel logs: Dashboard → Your Project → Functions → Logs |
| 404 on refresh | `vercel.json` has rewrites configured — should work automatically |
| CORS errors | Already handled in `vercel.json` headers |

---

## Upgrade for production

If 10s timeout is too limiting:

1. **Vercel Pro** ($20/mo) → 60s timeout
2. **Keep frontend on Vercel** + **Move backend to Render/Railway** (best of both)
