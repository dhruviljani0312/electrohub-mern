# ElectroHub — Enterprise Electronics Accessories Platform (MERN)

A full-stack electronics accessories e-commerce platform built with **MongoDB, Express, React, and Node.js**, featuring a tokenized design system, responsive product catalog, customer workspace, and Recharts-powered Admin Studio.

## Key Features
- **Design System & Themes:** Tokenized light and dark themes, responsive layouts, accessible focus rings, and `prefers-reduced-motion` support.
- **Storefront & Discovery:** Product category showcase, instant `Ctrl+K` / `⌘K` search palette, faceted filtering (category, brand, max price, rating, stock), and sorting.
- **Product Experience:** Multi-image gallery, technical specifications table, stock indicators, wishlist bookmarking (synced to MongoDB for signed-in users), and customer-submitted reviews.
- **Cart & Checkout:** Persistent cart with live toast feedback, saved delivery address picker, standard/express delivery options, and accessible inline form validation.
- **Customer Dashboard (`/account`, `/orders`, `/wishlist`):** Profile management, password change, saved delivery addresses, wishlist, and order tracking timeline modal.
- **Admin Studio (`/admin`):** Revenue & inventory Recharts analytics, animated KPI counters, low-stock alerts, product CRUD modal, order status pipeline updates, customer directory, and CSV export.

## Requirements
- Node.js 18+
- MongoDB Atlas account or local MongoDB Community Server

## 1. Run locally

### Backend
```bash
cd backend
cp .env.example .env
npm install
# Configure MONGO_URI and JWT_SECRET in backend/.env
npm run seed
npm run dev
```
Backend runs at `http://localhost:5000`.

### Frontend
Open a second terminal:
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`.

### Local Demo Accounts
Running `npm run seed` inside `backend/` adds the product catalog without creating demo customers or sample orders. Register through the storefront to create a customer account. To bootstrap a new administrator, optionally set `SEED_ADMIN_NAME`, `SEED_ADMIN_EMAIL`, and a private `SEED_ADMIN_PASSWORD` of at least 12 characters in `backend/.env` before running the seed command. Existing accounts are not modified.

The contact form is not connected to a support inbox yet and does not send or store submissions. Do not enter sensitive personal information there until a delivery destination is configured.

## 2. Environment Variables

### `backend/.env`
- `PORT=5000`
- `MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/electrohub?retryWrites=true&w=majority` (or `mongodb://127.0.0.1:27017/electrohub` locally)
- `JWT_SECRET=<long-random-secret>`
- `CLIENT_URL=http://localhost:5173` (comma-separated for multiple allowed origins in production)
- `NODE_ENV=development` (use `production` on Render)

### `frontend/.env`
- `VITE_API_URL=http://localhost:5000/api` (point to `https://<your-render-service>.onrender.com/api` in Netlify)

## 3. Deploy Backend to Render
1. Push the project to GitHub (`.env` files are excluded via `.gitignore`).
2. In Render, create **New → Web Service** and connect the repository.
3. Set **Root Directory** to `backend`.
4. Build command: `npm install`
5. Start command: `npm start`
6. Set environment variables (`MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, `NODE_ENV=production`).
7. Verify `https://<your-service>.onrender.com/api/health`.

## 4. Deploy Frontend to Netlify
1. In Netlify, choose **Add new site → Import an existing project**.
2. Set **Base directory** to `frontend`.
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Set environment variable `VITE_API_URL=https://<your-service>.onrender.com/api`.
6. Deploy (SPA redirects are pre-configured in `frontend/netlify.toml`).

## 5. Email, Password Reset, and SMS Notifications

Copy `backend/.env.example` to `backend/.env` and configure the notification variables.

- For Gmail SMTP, enable 2-Step Verification and create a Google App Password. Do not use the normal Gmail account password.
- `FRONTEND_URL` is used to generate password-reset links.
- Set `EMAIL_NOTIFICATIONS_ENABLED=false` to disable email delivery; order processing will continue normally.
- Set `SMS_NOTIFICATIONS_ENABLED=true` to enable Twilio SMS delivery and configure `SMS_ACCOUNT_SID`, `SMS_AUTH_TOKEN`, and `SMS_FROM_NUMBER`.
- SMS is delivered only to a saved phone number explicitly marked verified in the account record. Provider and network failures are recorded as notification history and never reverse an order.

## 6. Google, Facebook, and Microsoft Login

Configure the provider credentials in `backend/.env`:

- Google: create OAuth 2.0 credentials and register `GOOGLE_CALLBACK_URL`.
- Facebook: create a Facebook Login app and register `FACEBOOK_CALLBACK_URL`.
- Microsoft: register an Azure App Registration and add `MICROSOFT_CALLBACK_URL` as a Web redirect URI.

Local callback URLs are:

- `http://localhost:5000/api/auth/google/callback`
- `http://localhost:5000/api/auth/facebook/callback`
- `http://localhost:5000/api/auth/microsoft/callback`

For production, replace the localhost host with the public Render backend URL for all callback registrations and set `FRONTEND_URL` or `CLIENT_URL` to the Netlify URL. Social login is disabled for each provider until its matching client ID and secret are configured.
