# Tech Manifer — Static-First Next.js + Tailwind Agency & Razorpay Payment Portal

Fast, zero-database landing page for **Tech Manifer** (Website Development, Mobile App Development, SEO, Hosting & Domain) with stateless **Razorpay** client checkout, ready for 1-click deployment on **Vercel** or **Render**.

## Features

- **Zero Database**: No MongoDB or external database required.
- **Static-First Speed**: Landing page (`/`) is statically pre-rendered with Tailwind CSS.
- **Stateless Razorpay API Routes** (`src/app/api/payments/*`):
  - `GET /api/payments/config` — Checks Razorpay key configuration.
  - `POST /api/payments/create-order` — Creates a Razorpay order via REST API.
  - `POST /api/payments/verify` — Verifies HMAC-SHA256 payment signature and returns a printable receipt.

## Deploy on Vercel or Render

1. Connect `C:\Developer\TechManifer` to **Vercel** (Framework: Next.js) or **Render** (Web Service: Build `npm install && npm run build`, Start `npm start`).
2. Add Environment Variables in Vercel/Render dashboard:
   - `RAZORPAY_KEY_ID` — Your Razorpay Key ID (`rzp_test_...` or `rzp_live_...`)
   - `RAZORPAY_KEY_SECRET` — Your Razorpay Key Secret
   - `NEXT_PUBLIC_AGENCY_EMAIL` — Your agency contact email
   - `NEXT_PUBLIC_AGENCY_WHATSAPP` — WhatsApp number with country code (e.g. `919876543210`)

## Local Development

```bash
npm install
npm run dev
```
