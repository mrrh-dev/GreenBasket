<div align="center">

<h1 align="center">
  <img src="public/favicon.svg" alt="GreenBasket logo" width="48" height="48" align="text-center" />
  GreenBasket
</h1>

### Smart Grocery Marketplace & Delivery System — Frontend

A modern, fully responsive grocery shopping platform built with **Next.js**, where customers shop from local stores, store managers manage their inventory and orders, and administrators oversee the entire marketplace.

[![Next.js](https://img.shields.io/badge/Next.js-16.5-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![BetterAuth](https://img.shields.io/badge/BetterAuth-1.7-137000?style=for-the-badge&logo=auth0&logoColor=white)](https://www.better-auth.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)

[Live Demo](https://greenbasket.example.com) · [Report a Bug](https://github.com/mrrh-dev/GreenBasket/issues) · [Server Repository](https://github.com/mrrh-dev/GreenBasket)

</div>

---

## 📖 Table of Contents

- [Overview](#-overview)
- [Live URL](#-live-url)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [npm Packages Used](#-npm-packages-used)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [How Authentication & API Proxy Work](#-how-authentication--api-proxy-work)
- [Application Routes](#-application-routes)
- [Payment Flow](#-payment-flow)
- [Deployment](#-deployment)
- [Submission Details](#-submission-details)

---

## 🌿 Overview

**GreenBasket** is an online grocery ordering and delivery platform that connects customers with local grocery stores. Customers can browse products, search and filter their preferred items, manage a shopping cart, place orders, pay online or with cash on delivery, and track deliveries from one place. Store managers get dedicated tools to manage their store's products, inventory and incoming orders, while administrators monitor stores, categories, users, products, orders and transactions.

This repository contains the **client application** — a Next.js App Router frontend with a polished, accessible and mobile-first interface. It talks to the Express REST API (proxied through Next.js rewrites) and handles authentication through BetterAuth.

---

## 🔗 Live URL

> **Live Site:** `https://greenbasket.example.com` <!-- Replace with your deployed URL -->
>
> **Client Repository:** https://github.com/mrrh-dev/GreenBasket
>
> **Server Repository:** https://github.com/mrrh-dev/GreenBasket

---

## ✨ Key Features

### 🛒 Shopping Experience

- **Animated Hero Slider** — three grocery-themed slides with smooth motion transitions, 3D tilt effects and responsive layouts.
- **Dynamic Home Page** — featured products, special offers with original vs. discounted prices, benefits, "How it works", shop-by-category and store listings.
- **Advanced Shop Page** — debounced search, category filter, store filter, price range, _In stock only_ and _On sale only_ toggles, sorting (newest, price, name) and **pagination** with URL-persistent filters.
- **Product Details Page** — full product information, store details, stock availability and Add to Cart; protected route that redirects guests to login and returns them afterwards.
- **Live Cart** — navbar cart counter, quantity increase/decrease, item removal, and automatic price recalculation.
- **Checkout** — delivery address form followed by payment selection (**Cash on Delivery** or **Stripe Checkout**), with an order summary sidebar.
- **Order Tracking** — customers view order history, payment status, order status and can cancel eligible orders.

### 🔐 Authentication & Authorization

- Email/password registration and login powered by **BetterAuth**.
- **Google Social Login** via OAuth.
- **Forgot / Reset Password** flow with secure email links (30-minute token expiry).
- Password validation (minimum 6 characters, one uppercase, one lowercase) with inline errors.
- Role selection during registration (_Normal User_ / _Store Manager_); admin accounts are seeded on the server.
- Session-based route guards with role-based dashboard redirects and return-to-intended-route support.
- Deactivated accounts are blocked from signing in.

### 📊 Role-Based Dashboards

| Role              | Highlights                                                                                                                                                                         |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Admin**         | Dynamic overview stats, manage store managers & customers (activate/deactivate), stores, categories, products, orders, transactions with status filtering, and profile management. |
| **Store Manager** | Store overview stats, manage own store products (edit / delete), add products with image upload, update order statuses, and profile management.                                    |
| **Customer**      | Personal overview stats, cart, checkout, order history with cancellation, and profile management.                                                                                  |

- Dashboard statistics are served dynamically from the backend (MongoDB aggregation pipelines).
- Interactive **Recharts** bar charts with accessible table alternatives.
- Paginated data tables for products, orders, users and transactions.

### 🤖 AI Grocery Assistant

- Floating chat widget for signed-in customers powered by **Google Gemini** (via the server's `/api/ai/chat` endpoint).
- Answers grocery questions, suggests meal ingredients and weekly shopping lists, and recommends live catalogue products.
- Suggested products appear as cards with direct **Add to Cart** actions.
- Includes loading indicators and graceful error handling.

### 🎨 Design & UX

- **GreenBasket brand theme** — deep green, mint and paper tones with the Poppins typeface.
- Fully **responsive** across mobile, tablet and desktop.
- Smooth **Motion** animations: scroll reveals, hover lifts, 3D tilt cards and page transitions — all respecting `prefers-reduced-motion`.
- Skeleton loaders, page loaders and submit button states during data fetching and form submissions.
- Toast notifications for success and error feedback.
- Custom **404 page**, user-friendly **error boundary** and meaningful **empty states** across the app.
- Accessible focus styles, semantic markup and keyboard-friendly controls.

---

## 🛠 Tech Stack

| Category           | Technology                                                  |
| ------------------ | ----------------------------------------------------------- |
| **Framework**      | Next.js 16 (App Router)                                     |
| **UI Library**     | React 19                                                    |
| **Language**       | TypeScript 5.9                                              |
| **Styling**        | Tailwind CSS 4                                              |
| **Authentication** | BetterAuth (with MongoDB adapter, JWT plugin, Google OAuth) |
| **Database**       | MongoDB (shared with the Express API)                       |
| **Animations**     | Motion (Framer Motion)                                      |
| **Charts**         | Recharts                                                    |
| **Icons**          | Lucide React                                                |
| **Notifications**  | React Hot Toast                                             |
| **Email**          | Nodemailer                                                  |

---

## 📦 npm Packages Used

### Dependencies

| Package                      | Purpose                                                     |
| ---------------------------- | ----------------------------------------------------------- |
| `next`                       | React framework with App Router, server routes and rewrites |
| `react`, `react-dom`         | UI rendering                                                |
| `better-auth`                | Authentication, sessions, OAuth and password reset          |
| `@better-auth/mongo-adapter` | MongoDB adapter for BetterAuth                              |
| `mongodb`                    | Database driver for BetterAuth storage                      |
| `nodemailer`                 | Sending password reset emails via SMTP                      |
| `motion`                     | Animations, transitions and reduced-motion support          |
| `lucide-react`               | Icon library                                                |
| `react-hot-toast`            | Toast notifications                                         |
| `recharts`                   | Dashboard charts                                            |

### Dev Dependencies

| Package                                                                | Purpose                                       |
| ---------------------------------------------------------------------- | --------------------------------------------- |
| `typescript`                                                           | Static typing                                 |
| `tailwindcss`, `@tailwindcss/postcss`                                  | Utility-first styling and PostCSS integration |
| `@types/node`, `@types/react`, `@types/react-dom`, `@types/nodemailer` | TypeScript type definitions                   |

---

## 📁 Project Structure

```text
client/
├── public/
│   ├── hero/                    # Hero slider images
│   └── favicon.svg
├── src/
│   ├── app/
│   │   ├── (public)/            # Home, Shop, Product details, Login, Register
│   │   ├── (public)/forgot-password/
│   │   ├── dashboard/
│   │   │   ├── admin/           # Admin dashboard pages
│   │   │   ├── customer/        # Customer dashboard pages
│   │   │   └── manager/         # Store manager dashboard pages
│   │   ├── api/auth/[...all]/   # BetterAuth route handler
│   │   ├── layout.tsx           # Root layout, metadata & fonts
│   │   ├── providers.tsx        # Auth, Cart, Motion & Toast providers
│   │   ├── globals.css          # Tailwind theme & component classes
│   │   └── not-found.tsx        # Custom 404 page
│   ├── components/              # Navbar, Footer, Hero, ProductCard, AI Assistant, charts, guards…
│   ├── context/                 # Auth and Cart contexts
│   ├── hooks/                   # Data fetching hook
│   ├── layouts/                 # Public and Dashboard layouts
│   ├── lib/                     # API client, BetterAuth config, validation, formatting
│   ├── views/                   # Page-level view components
│   └── types.ts                 # Shared TypeScript interfaces
├── next.config.ts               # API proxy rewrites
├── package.json
└── tsconfig.json
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js 20+**
- **MongoDB** database (MongoDB Atlas or local replica set) shared with the server
- The **GreenBasket server (Express API)** running, or a deployed API URL
- Google OAuth and SMTP credentials (optional for local testing, required for social login and password reset emails)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/mrrh-dev/GreenBasket.git
cd GreenBasket/client

# 2. Install dependencies
npm install

# 3. Create your environment file
touch .env   # Windows: copy the example below into .env

# 4. Start the development server
npm run dev
```

Open **http://localhost:3000** in your browser.

### Available Scripts

| Script          | Description                                       |
| --------------- | ------------------------------------------------- |
| `npm run dev`   | Start the Next.js development server on port 3000 |
| `npm run build` | Create an optimized production build              |
| `npm run start` | Run the production server                         |

---

## 🔑 Environment Variables

Create a `.env` file in the `client/` directory. All of these variables are **server-side only** and are never exposed to the browser.

| Variable               | Description                                                      |
| ---------------------- | ---------------------------------------------------------------- |
| `MONGODB_URI`          | MongoDB connection string (must match the API server's database) |
| `MONGODB_DB`           | Database name (optional; keep identical on client and server)    |
| `BETTER_AUTH_URL`      | Public URL of the Next.js app (e.g. `http://localhost:3000`)     |
| `BETTER_AUTH_SECRET`   | Secret key of at least 32 random characters                      |
| `GOOGLE_CLIENT_ID`     | Google OAuth client ID (leave blank to hide Google sign-in)      |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret                                       |
| `SMTP_HOST`            | SMTP server host for password reset emails                       |
| `SMTP_PORT`            | SMTP port (default `587`; `465` enables TLS)                     |
| `SMTP_USER`            | SMTP username / sender address                                   |
| `SMTP_PASS`            | SMTP password or app password                                    |
| `API_URL`              | Base URL of the Express API (e.g. `http://localhost:5000`)       |

### Example `.env`

```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/<db>
MONGODB_DB=greenbasket

BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=replace-with-at-least-32-random-characters

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=you@example.com
SMTP_PASS=your-app-password

API_URL=http://localhost:5000
```

### Google OAuth Configuration

In the Google Cloud Console, add the following to your OAuth 2.0 Web Client:

- **Authorised redirect URI:** `http://localhost:3000/api/auth/callback/google` (and `https://<your-domain>/api/auth/callback/google` in production)
- **Authorised JavaScript origin:** `http://localhost:3000` (and your production origin)

---

## 🔄 How Authentication & API Proxy Work

1. BetterAuth runs inside the Next.js server (`src/lib/auth.ts`) and stores users, sessions and accounts in MongoDB.
2. Signing in sets an HTTP-only session cookie on the site's origin.
3. `authClient.token()` mints a short-lived **15-minute JWT**, which the API client sends as `Authorization: Bearer <token>` with every backend request.
4. `next.config.ts` rewrites every `/api/*` request to `API_URL` — **except** `/api/auth/*`, which Next.js handles itself with BetterAuth.
5. The Express API verifies the JWT via JWKS and reads the user's role and active status directly from the database.
6. Expired tokens are automatically refreshed and retried once by the API client.

---

## 🗺 Application Routes

### Public Routes

| Route              | Description                                                                            |
| ------------------ | -------------------------------------------------------------------------------------- |
| `/`                | Home page with hero slider, featured products, offers, benefits, categories and stores |
| `/shop`            | Product catalogue with advanced search, filters, sorting and pagination                |
| `/products/[id]`   | Product details (requires login; redirects back after sign-in)                         |
| `/login`           | Login page with email/password and Google sign-in                                      |
| `/register`        | Registration page (Normal User / Store Manager)                                        |
| `/forgot-password` | Request a password reset email                                                         |

### Admin Dashboard — `/dashboard/admin`

`/` overview · `/managers` · `/customers` · `/stores` · `/categories` · `/products` · `/orders` · `/transactions` · `/profile`

### Store Manager Dashboard — `/dashboard/manager`

`/` overview · `/products` (My Store) · `/products/new` · `/products/[id]/edit` · `/orders` · `/profile`

### Customer Dashboard — `/dashboard/customer`

`/` overview · `/cart` · `/checkout` · `/orders` · `/profile`

---

## 💳 Payment Flow

1. Customer fills the delivery address form and selects a payment method at checkout.
2. **Cash on Delivery** — the order is placed directly and appears in _My Orders_.
3. **Stripe** — the API returns a Stripe Checkout URL; the customer is redirected to Stripe to complete payment.
4. Stripe redirects back to the site after payment; order and transaction statuses update based on the webhook result.
5. The cart is cleared after successful order placement, and stock is reserved/restored automatically by the server.

---

## ☁️ Deployment

This frontend is designed to be deployed on **Vercel** (or any Node.js hosting platform).

1. Import the repository and set the **root directory** to `client`.
2. Configure **all** environment variables listed in [Environment Variables](#-environment-variables) in your hosting dashboard:
   - `BETTER_AUTH_URL` → your production site URL (e.g. `https://greenbasket.example.com`)
   - `API_URL` → your deployed Express API URL
   - `MONGODB_URI`, `MONGODB_DB`, `BETTER_AUTH_SECRET`, SMTP and Google keys filled in
3. Deploy the Express API separately and ensure it points to the **same MongoDB database**.
4. Add the production Google OAuth redirect URI and JavaScript origin.
5. Run the server's seed script once against the production database to create the admin account and categories.

> 💡 **Tip:** Free hosting tiers may sleep when idle, causing slow first requests. Use an always-on plan or wake the API before demos.

---

## 📋 Submission Details

### Live Links

| Item                  | Link                                               |
| --------------------- | -------------------------------------------------- |
| **Live Site**         | `https://greenbasket.example.com` <!-- Replace --> |
| **Client Repository** | https://github.com/mrrh-dev/GreenBasket            |
| **Server Repository** | https://github.com/mrrh-dev/GreenBasket            |

### Demo Credentials

| Role              | Email                      | Password   |
| ----------------- | -------------------------- | ---------- |
| **Admin**         | `admin@greenbasket.com`    | `••••••••` |
| **Store Manager** | `manager@greenbasket.com`  | `••••••••` |
| **Customer**      | `customer@greenbasket.com` | `••••••••` |

> Update the placeholders above with your actual demo credentials before submitting.

---

<div align="center">

**GreenBasket** — Fresh groceries, delivered. 🌱

Built with 💚 using Next.js, React, TypeScript and Tailwind CSS.

</div>
