# Sweety - Blood Glucose Tracker

React + Node/Express + PostgreSQL (Docker).

## Setup
1. Start the database: `docker compose up -d` (creates the tables from `server/sql/schema.sql`).
2. Backend: `cd server`, `npm install`, create `.env` (PORT, DATABASE_URL, JWT_SECRET), then `npm run dev` (API on :5000).
3. Frontend: `cd client`, `npm install`, `npm run dev` (app on :5173; /api is proxied to :5000).

## .env (server)
PORT=5000
DATABASE_URL=postgres://postgres:postgres@localhost:5432/sweety
JWT_SECRET=change_this_to_a_long_random_string

## Tests
`cd server` then `npm test` (validation and report date-range tests).

## Assumptions
- Dates are stored as YYYY-MM-DD with no time zone. "Future" is judged by the server's date.
- The monthly report is the full calendar month before the selected date.
- The max-4-per-day check runs before the duplicate-slot check, so a full day shows the max-4 message.
- The JWT is stored in localStorage (simple; a real app would use httpOnly cookies).
- Passwords must be at least 6 characters.
- The database also enforces the rules (CHECK and UNIQUE) as a safety net.

## Bonus done
- Docker Compose for PostgreSQL.
