# Tech Manifer — Agency Landing Page & Razorpay Client Payment Portal

A clean Next.js + MERN (`MongoDB`, `Express`, `React/Next.js`, `Node.js`) application for **Tech Manifer** offering Website Development, Mobile App Development, SEO, and Hosting & Domain services, with integrated **Razorpay** checkout exclusively for collecting verified client payments.

## Project Structure

- `src/` — Next.js App Router landing page & Razorpay client checkout UI
- `server/` — Express + Mongoose + Razorpay API backend
  - `server/src/config/` — Environment & MongoDB connection (with graceful in-memory fallback if MongoDB is offline)
  - `server/src/models/` — Mongoose `Payment` and `Inquiry` schemas
  - `server/src/services/` — Razorpay SDK order creation, HMAC-SHA256 verification & data persistence
  - `server/src/routes/` — `/api/payments/*` and `/api/inquiries` endpoints

## Setup

1. Install dependencies in root and `server`:
   ```bash
   npm install
   npm --prefix server install
   ```
2. Configure `server/.env`:
   - `MONGODB_URI` — Your local MongoDB or MongoDB Atlas connection string
   - `RAZORPAY_KEY_ID` — Your Razorpay Key ID (`rzp_test_...` or `rzp_live_...`)
   - `RAZORPAY_KEY_SECRET` — Your Razorpay Key Secret
3. Run both frontend (`http://localhost:3000`) and backend (`http://localhost:5000`):
   ```bash
   npm run dev
   ```
