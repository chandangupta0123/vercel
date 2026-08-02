# Deployment Guide

## Architecture

| Service | Platform | URL Type |
|---------|----------|----------|
| Frontend | Netlify | `https://your-app.netlify.app` |
| Backend | Render.com | `https://cg-backend.onrender.com` |
| AI Service | Render.com | `https://cg-ai-service.onrender.com` |

---

## Step 1: Deploy Backend + AI Service to Render

### AI Service
1. Go to https://dashboard.render.com
2. Click **New +** → **Web Service**
3. Connect your GitHub repo or upload code
4. Set:
   - **Name**: `cg-ai-service`
   - **Runtime**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
   - **Plan**: Free
5. Add Environment Variable:
   - `GEMINI_API_KEY` = your real key
6. Click **Deploy**

### Backend
1. Click **New +** → **Web Service**
2. Set:
   - **Name**: `cg-backend`
   - **Runtime**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
   - **Plan**: Free
3. Add Environment Variable:
   - `AI_SERVICE_URL` = `https://cg-ai-service.onrender.com` (your AI service URL)
4. Click **Deploy**

> Note: Render free tier spins down after 15 min inactivity. First request may take 30s to wake up.

---

## Step 2: Update Frontend API URL

In `frontend/vite.config.js`, change this line:

```js
'https://cg-backend.onrender.com'  // <-- YOUR actual Render backend URL
```

Replace with your real backend URL from Render dashboard.

---

## Step 3: Deploy Frontend to Netlify

### Option A: Drag & Drop (Easiest)
1. Run locally:
   ```bash
   cd frontend
   npm install
   npm run build
   ```
2. This creates a `frontend/dist` folder
3. Go to https://app.netlify.com/drop
4. Drag the `frontend/dist` folder onto the page
5. Done! You get a live URL instantly.

### Option B: GitHub + Netlify (Auto-deploy)
1. Push this project to GitHub
2. Go to https://app.netlify.com
3. Click **Add new site** → **Import an existing project**
4. Select your GitHub repo
5. Set:
   - **Base directory**: `frontend`
   - **Build command**: `npm run build`
   - **Publish directory**: `frontend/dist`
6. Add Environment Variable:
   - `VITE_API_URL` = `https://cg-backend.onrender.com`
7. Click **Deploy**

---

## Step 4: CORS Fix (Important!)

Your backend CORS is currently set to allow all origins (`app.use(cors())`), which is fine for deployment. But if you want to restrict it, update `backend/server.js`:

```js
import cors from 'cors';
app.use(cors({
  origin: ['https://your-app.netlify.app', 'http://localhost:3000']
}));
```

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| "fetch failed" on frontend | Check that `VITE_API_URL` points to your live Render backend |
| Backend can't reach AI | Check `AI_SERVICE_URL` env var in Render dashboard |
| 500 errors from AI | Check `GEMINI_API_KEY` is set in AI service env vars |
| Slow first load | Render free tier sleeps after 15 min — normal behavior |

---

## Free Tier Limits

| Platform | Limit |
|----------|-------|
| Netlify | 100GB bandwidth/month |
| Render | 512MB RAM, sleeps after 15 min inactivity |
| Gemini API | 60 requests/minute (free tier) |
