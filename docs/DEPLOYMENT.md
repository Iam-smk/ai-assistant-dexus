# GitHub & Vercel Deployment Guide

## 1. Git & GitHub Setup

Initialize and connect your own GitHub repository:

```bash
git remote add origin <YOUR_GITHUB_REPOSITORY_URL>
git branch -M main
git push -u origin main
```

Never commit `.env`, `.env.local`, or any service account JSON files (already excluded in `.gitignore`).

## 2. Deploy to Vercel

1. Go to [Vercel](https://vercel.com/) and click **Add New → Project**.
2. Import your GitHub repository.
3. Vercel automatically detects Vite via `vercel.json`:
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **SPA Rewrite**: `/(.*) -> /index.html`
   - **Permissions-Policy**: `microphone=(self)` header enabled for Web Speech API.
4. In **Project Settings → Environment Variables**, add your public `VITE_FIREBASE_*` variables from `.env.example` (optional if running with local fallback, required for Firestore sync).
5. Click **Deploy**. The deployed site is immediately usable by anyone without login.
