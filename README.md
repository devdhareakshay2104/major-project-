# HomeHeavens - Local Business Directory (MERN)

Monorepo:
- Backend: `exploreB` (Node, Express, MongoDB)
- Frontend: `exploreF` (React)

## Backend (exploreB)
Env vars:
- `MONGO_URI` Mongo connection string
- `JWT_SECRET` secret for JWT
- `GOOGLE_CLIENT_ID` (optional for Google login)

Scripts:
- Start: `node index.js`

Key endpoints:
- Auth: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/google`
- Businesses: `POST /api/businesses` (multipart, owner-only), `GET /api/businesses`, `GET /api/businesses/:id`, `DELETE /api/businesses/:id` (owner), `PATCH /api/businesses/:id` (owner), `GET /api/businesses/owner/me`
- Reviews: `POST /api/businesses/:id/reviews`, `GET /api/businesses/:id/reviews`
- Favorites: `POST /api/users/favorites/:id`, `GET /api/users/favorites`
- Reservations: `POST /api/reservations`, `GET /api/reservations/user`

Uploads served at `/uploads/*`.

## Frontend (exploreF)
Scripts:
- Dev: `npm start`

Pages:
- Home, Listings, Listing Details, Booking, Map, Favorites, Business Dashboard, User Dashboard

## Develop
1. `cd exploreB && npm i && cd ..`
2. `cd exploreF && npm i && cd ..`
3. Start backend then frontend.

## Deploy
Push to GitHub. Configure environment variables for the backend runtime. Serve frontend build via static hosting.
