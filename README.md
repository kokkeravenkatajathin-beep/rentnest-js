<<<<<<< HEAD
# RENT nest (MERN Stack)

Full-stack **MERN** rental marketplace (**MongoDB**, **Express.js**, **React**, **Node.js**) built exclusively with plain **HTML, CSS, and JavaScript**.

## Tech Stack

- **Database:** Local MongoDB (`mongodb://127.0.0.1:27017/rentnest`) via Mongoose
- **Backend:** Node.js + Express.js (`server/`)
- **Frontend:** React + React Router + Vite (`client/`) with plain HTML5, CSS3, and JavaScript (no Next.js, no Tailwind, no TypeScript)
- **Auth:** Scrypt password hashing + HS256 JWT stored in an `httpOnly` cookie (`rn_token`)

## Run Locally

1. Ensure local MongoDB (`mongod`) is running on `127.0.0.1:27017`.
2. Configure `.env` (already pre-configured for local MongoDB):
   ```bash
   cp .env.example .env
   ```
3. Install dependencies and seed/migrate data:
   ```bash
   npm install
   npm run seed
   ```
4. Start development (Express API on `http://localhost:5000` + Vite React app on `http://localhost:5173`):
   ```bash
   npm run dev
   ```
   Or build and serve the entire app from Express on `http://localhost:5000`:
   ```bash
   npm run build
   npm start
   ```

## API Routes

| Method + route | Auth | Purpose |
| --- | --- | --- |
| `GET /api/listings` | – | List all seeded rental properties from MongoDB (supports `?q=` and `?category=`) |
| `GET /api/listings/:id` | – | Single listing details from MongoDB |
| `POST /api/auth/register` | – | `{ name, email, password, phone?, role: "tenant" \| "owner" }` |
| `POST /api/auth/login` | – | `{ email, password }` |
| `POST /api/auth/logout` | – | Clears the session cookie |
| `GET /api/auth/me` | – | `{ user, wishlist }` |
| `GET /api/wishlist` | yes | Saved listing ids |
| `POST /api/wishlist` | yes | `{ listingId }` toggles save/unsave |
| `GET /api/bookings` | yes | Your bookings |
| `POST /api/bookings` | yes | `{ listingId, type: "tour" \| "instant", name, email, phone?, moveInDate, message? }` |
| `PATCH /api/bookings/:id` | yes | `{ action: "cancel" }` |
=======
# RentNest
>>>>>>> 9f533cd82700a97218454b53beb04616248d82cf
