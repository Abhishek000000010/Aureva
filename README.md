# Aureva Fund Insight Tracker

**Live URL:** [https://aureva-fund-insight-tracker.vercel.app](https://aureva-fund-insight-tracker.vercel.app)

A full-stack MERN application that lets users search Indian Mutual Funds via the [MFapi.in](https://www.mfapi.in/) API, build a personal watchlist, and view historical NAV performance charts.

---

## Tech Stack

| Layer      | Technology                                   |
| ---------- | -------------------------------------------- |
| Frontend   | React 19, Vite, Tailwind CSS v4, Recharts    |
| Backend    | Node.js, Express 5                           |
| Database   | MongoDB Atlas (Mongoose)                     |
| Auth       | JWT (jsonwebtoken) + bcryptjs                |
| Deployment | Vercel (frontend), Render (backend)          |

## Features

- **Search & Discover** — Debounced search bar with trending quick-filters (HDFC, SBI, etc.)
- **Authentication** — Register / Login with JWT-based session management
- **Watchlist** — Add/remove mutual funds, persisted per user in MongoDB with duplicate prevention (unique compound index on `userId + schemeCode`)
- **Fund Detail & Chart** — Line chart (Recharts) of NAV over time with 1Y / 3Y / 5Y / All range toggles
- **Backend Proxy** — All MFapi calls are proxied through the Express backend (never called directly from the frontend)
- **Caching** — Server-side caching (node-cache, 1-hour TTL) for both search results and fund NAV data
- **Error Handling** — Graceful loading states, empty watchlist prompts, network failure banners, 404 page

## Setup

### Prerequisites

- Node.js 18+
- MongoDB Atlas account (free tier)

### Environment Variables

**server/.env**

```
PORT=5000
MONGO_URI=<your_mongodb_atlas_connection_string>
CLIENT_ORIGIN=http://localhost:5173
JWT_SECRET=<your_jwt_secret>
```

**client/.env**

```
VITE_API_BASE_URL=http://localhost:5000
```

### Run Locally

```bash
# Clone the repo
git clone <repo-url>
cd aureva-fund-tracker

# Terminal 1 — Backend
cd server
npm install
npm run dev

# Terminal 2 — Frontend
cd client
npm install
npm run dev
```

The frontend runs at `http://localhost:5173` and the backend at `http://localhost:5000`.

## API Endpoints

| Method   | Endpoint                     | Auth | Description                        |
| -------- | ---------------------------- | ---- | ---------------------------------- |
| POST     | `/api/auth/register`         | No   | Create account, returns JWT        |
| POST     | `/api/auth/login`            | No   | Login, returns JWT                 |
| GET      | `/api/watchlist`             | Yes  | Fetch user's watchlist             |
| POST     | `/api/watchlist`             | Yes  | Add scheme (409 if duplicate)      |
| DELETE   | `/api/watchlist/:schemeCode` | Yes  | Remove scheme from watchlist       |
| GET      | `/api/funds/search?q=`       | No   | Proxy search to MFapi.in (cached)  |
| GET      | `/api/funds/:schemeCode`     | No   | Proxy fund NAV data (cached 1hr)   |

## Deployment Notes

- **Frontend** deployed to Vercel — `VITE_API_BASE_URL` env var points to the deployed Render backend URL
- **Backend** deployed to Render — `CLIENT_ORIGIN` env var set to the Vercel frontend URL for CORS
- **Database** — MongoDB Atlas free tier (M0)
- CORS is configured to allow requests from both `localhost:5173` and the deployed Vercel origin

## Assumptions & Known Limitations

- NAV dates from MFapi.in arrive in `dd-mm-yyyy` format (newest-first). They are parsed and sorted oldest-first for charting.
- Watchlist is scoped per user via JWT authentication (compound unique index on `userId + schemeCode`).
- Backend caches both search results and NAV data for 1 hour to respect the free API's rate limits.
- MFapi.in is a free public API and may occasionally respond slowly (3–5s). Cached responses are instant.
- No password reset flow is implemented.
- No email verification — registration is immediate.
