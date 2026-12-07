# Bloom Cycle — Sustainable Flower Recycling & Event Decoration Platform

**Domain Target:** `www.bloomcycle.com`  
**Tagline:** *Giving Flowers a Second Life. Creating a Greener Tomorrow.*

## Overview

Bloom Cycle is a full-stack e-commerce and sustainable event decoration platform built with React, TypeScript, Tailwind CSS, Framer Motion, Node.js, Express, PostgreSQL, and Prisma.

### Key Features
- **Premium Animated Homepage:** Floating petals, parallax botanical hero, and a 5-step circular flower journey (*"Every flower deserves another life."*).
- **120+ Upcycled Floral Products:** Across 12 categories (Soaps, Candles, Agarbatti, Dhoop, Pooja Products, Perfumes, Decorative Bottles, Photo Frames, Home Decor, Gift Hampers, Festival Products, Custom Gifts) with search, filters, sorting, and individual product detail pages.
- **1,352 Unique Event Decoration Designs:** Across 13 event categories (104 unique designs per category) with multi-faceted filtering and quotation requests.
- **Bloom AI Decoration Design Studio:** Natural-language decoration planner powered by Google Gemini on the backend, grounded in the real Bloom Cycle catalogue.
- **Razorpay-Ready Checkout:** Orders remain in `PENDING_PAYMENT` until genuine backend signature and webhook verification.
- **Environmental Impact & Previous Work:** Transparent impact ledger and portfolio distinguishing verified admin records from illustrative baselines.
- **Role-Protected Admin Dashboard:** Manage products, event designs, orders, bookings, quotations, verified impact records, and portfolio uploads.

## Quick Start

1. Copy `.env.example` to `.env` (and `backend/.env`) and configure `DATABASE_URL`, `JWT_SECRET`, `GEMINI_API_KEY`, and `RAZORPAY_*` keys.
2. Install dependencies:
   ```bash
   npm --prefix frontend install
   npm --prefix backend install
   ```
3. Generate Prisma client, run migrations, and seed roles:
   ```bash
   npm run prisma:generate
   npm run prisma:migrate
   npm run prisma:seed
   ```
4. Start development servers:
   ```bash
   npm run dev:backend
   npm run dev:frontend
   ```

See [DEPLOYMENT.md](./DEPLOYMENT.md) for production hosting instructions and [API.md](./API.md) for REST API documentation.
