# NØCHD™ — Streetwear store

Next.js (App Router) · TypeScript · Tailwind CSS · PostgreSQL (Neon-compatible) · Drizzle ORM.
Direct ordering only — there is **no cart** anywhere.

## Setup

1. Copy `.env.example` to `.env` and fill in `DATABASE_URL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`.
2. Create the tables: `npx drizzle-kit push --config drizzle.neon.config.ts`
   (local sandbox: `npx drizzle-kit push`).
3. `npm install && npm run build && npm start` (or deploy to Vercel).

On first request the app seeds the 58 wilayas (delivery prices), starter categories and default site content.
Products, orders and settings persist in PostgreSQL; uploaded images are stored in the database too (works on Vercel).

## Admin

* Private URL: **`/nochdbymb25`** (not linked anywhere, `noindex`, not in robots.txt).
* The first login with `ADMIN_USERNAME` / `ADMIN_PASSWORD` creates the owner account (scrypt-hashed). Change the password in
  *Settings → Admin account*; afterwards the env password is no longer used.
* Sessions: random 256-bit token in an HttpOnly cookie, only a SHA-256 hash is stored server-side. Login attempts are rate limited.
* Every admin page, server action and API route verifies the session on the server.

## Vercel

Add `DATABASE_URL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD` as environment variables, run the `drizzle-kit push` step once against the
Neon database, and deploy.
