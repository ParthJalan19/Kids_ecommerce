# AAROHA — Luxury Kids & Baby Boutique

> Founded by a mother for her two lovely daughters — India's warm, modern luxury kids & baby e-commerce storefront built with **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS**.

## Features
- **24 Curated Luxury Products** across 6 categories (*Clothing & Apparel*, *Toys & Games*, *Nursery & Decor*, *Feeding & Essentials*, *Baby Gear & Travel*, *Bath & Skincare*)
- **Full-Width Auto-Scrolling Hero Carousel** with touch-swipe support & live spotlight product cards
- **Mobile-First Shopping**: 2-column mobile grid, swipeable category pills, Quick-View modal, floating mobile bag pill, and sticky one-thumb Buy/Pay bars
- **5 Indian Payment Gateways**:
  - **Razorpay Checkout** (`checkout.js` + server-side HMAC-SHA256 verification, with automatic Sandbox Mode when keys aren't set)
  - **UPI Instant Pay** (GPay, PhonePe, Paytm, BHIM + VPA check + scannable QR)
  - **Credit / Debit Cards** (Visa, Mastercard, RuPay, Amex + 3D-Secure OTP)
  - **Bank Transfer** (NEFT / IMPS / RTGS with UTR submission)
  - **Cash on Delivery (COD)**
- **Automatic Owner Order & Payment Alerts** (Server logs, Resend Email, Webhook for WhatsApp/Slack/Make, and 1-tap WhatsApp Owner Alert button)
- **Live Order Tracking & Printable GST Tax Invoices** (`/orders`, `/order/[id]`)
- **Full SEO & GEO**: `en-IN` metadata, OpenGraph, `OnlineStore` / `WebSite` / `Product` / `FAQPage` JSON-LD, `sitemap.xml`, `robots.txt`, `llms.txt`, and PWA `manifest.json`

## Local Development
```bash
npm install
npm run dev
```

## Deploy to Netlify
1. Connect this GitHub repository in Netlify (`Build command: npm run build`, `Publish directory: .next`, auto-configured via `netlify.toml`).
2. Add your optional environment variables from `.env.example` in **Netlify Site Configuration → Environment Variables** (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RESEND_API_KEY`, `OWNER_ALERT_EMAIL`, `OWNER_WEBHOOK_URL`, `NEXT_PUBLIC_OWNER_WHATSAPP`, `NEXT_PUBLIC_SITE_URL`).
3. Trigger a deploy and your store is live!
