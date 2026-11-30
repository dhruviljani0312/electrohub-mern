# ElectroHub — Enterprise Electronics Accessories Platform (MERN)

A full-stack electronics accessories e-commerce platform built with **MongoDB, Express, React, and Node.js**, featuring a complete design system (`DESIGN.md`), interactive 3D hardware showcase, faceted product catalog, customer workspace, and Recharts-powered Admin Studio.

## Key Features
- **Design System & Themes:** Tokenized light and dark themes (`src/styles/tokens.css`), fluid typography, accessible focus rings, and `prefers-reduced-motion` support.
- **Storefront & Discovery:** Interactive 3D Hero (`HeroHardware3D.jsx`), category showcase, instant `Ctrl+K` / `⌘K` search palette, faceted filtering (category, brand, max price, rating, stock), and sorting.
- **Product Experience:** Multi-image gallery, technical specifications table, live stock indicators, wishlist bookmarking (synced to MongoDB for signed-in users), and authenticated customer reviews.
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
Running `npm run seed` inside `backend/` seeds 12 electronics accessories, sample orders, and local demo accounts documented in [DEMO_CREDENTIALS.txt](./DEMO_CREDENTIALS.txt) (change or remove demo accounts before production deployment).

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
