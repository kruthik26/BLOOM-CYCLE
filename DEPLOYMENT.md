# Bloom Cycle — Production Deployment Guide (`www.bloomcycle.com`)

## Architecture
- **Frontend (`frontend/`):** Static React + Vite + TypeScript SPA (`frontend/dist/`). Deployable to **Vercel**, **Netlify**, or **Cloudflare Pages**.
- **Backend (`backend/`):** Node.js + Express + TypeScript (`backend/dist/server.js`). Deployable to **Render**, **Railway**, or **Fly.io**.
- **Database:** Managed **MongoDB Atlas** (`MONGODB_URI`).

## 1. Environment Variables (Backend)
Configure these keys in your backend hosting provider's Environment Variables (never commit `.env` to GitHub):
- `MONGODB_URI` (from MongoDB Atlas)
- `JWT_SECRET` (64+ random characters)
- `FRONTEND_URL=https://www.bloomcycle.com`
- `CORS_ORIGIN=https://www.bloomcycle.com`
- `SMTP_HOST=smtp.gmail.com`
- `SMTP_PORT=465`
- `SMTP_USER=kruthikd836@gmail.com`
- `SMTP_PASS` (16-character Gmail App Password)
- `BUSINESS_EMAIL=kruthikd836@gmail.com`
- `BUSINESS_PHONE=+91 9686331480`
- `BUSINESS_WHATSAPP_NUMBER=919686331480`
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
- `AI_PROVIDER_API_KEY` (optional, backend only)
- `ADMIN_SEED_EMAIL`, `ADMIN_SEED_PASSWORD` (for initial admin seed)

## 2. Seed MongoDB
Run once against your production `MONGODB_URI`:
```bash
npm --prefix backend run db:seed
```

## 3. Build & Start Commands
- **Backend Build:** `npm install --prefix backend && npm --prefix backend run build`
- **Backend Start:** `npm --prefix backend run start`
- **Frontend Build:** `npm install --prefix frontend && npm --prefix frontend run build` (Output directory: `frontend/dist`)

## 4. Custom Domain & HTTPS (`www.bloomcycle.com`)
1. Point `www.bloomcycle.com` (`CNAME`) and `bloomcycle.com` (`A` / `ALIAS`) to your frontend host (Vercel/Netlify).
2. Point `api.bloomcycle.com` (`CNAME`) to your backend host (Render/Railway), or proxy `/api/*` in `frontend/vercel.json`.
3. Enable automatic TLS/SSL certificates and enforce HTTPS redirects.
4. Register `https://api.bloomcycle.com/api/orders/webhook/razorpay` in the Razorpay Dashboard using `RAZORPAY_WEBHOOK_SECRET`.
