# NØCHD™ — Streetwear store

Next.js (App Router) · TypeScript · Tailwind CSS · PostgreSQL (Neon-compatible) · Drizzle ORM.
Direct ordering only — there is **no cart** anywhere.

## Setup

1. Copy `.env.example` to `.env` and fill in `DATABASE_URL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`.
2. Create/upgrade the tables. On an **existing** database apply the versioned migration (additive, nothing is dropped):

   ```bash
   npm run db:migrate:neon   # DATABASE_URL=... drizzle-kit migrate --config drizzle.neon.config.ts
   ```

   For a brand-new, empty database `npm run db:push:neon` (or the local `npm run db:push`) creates the full schema.
3. `npm install && npm run build && npm start` (or deploy to Vercel).

On first request the app seeds the 58 wilayas (delivery prices), starter categories and default site content.
Products, orders and settings persist in PostgreSQL; uploaded images are stored in the database too (works on Vercel).

The app also performs an idempotent, additive schema check on first request (`CREATE TABLE IF NOT EXISTS` for the Drops
tables, `ADD COLUMN IF NOT EXISTS` for the category editorial fields), so a deploy can never fail because a migration step
was missed. Running `npm run db:migrate:neon` remains the explicit, auditable path.

## Storefront structure

* `/` homepage — hero, **current drop**, featured, story, new arrivals, **categories**, editorial, newsletter.
* `/shop` — everything, with category / size / stock / sort filters.
* `/categories` and `/categories/[slug]` — browse by category (name, image, short line, order all editable in admin).
* `/drops` and `/drops/[slug]` — release archive and drop detail pages.
* `/product/[slug]` — product page with breadcrumbs, **Back to Shop**, and a link to the drop it belongs to.

## Drops

A drop is a curated release stored in `drops`, with its line-up in `drop_products` (products are never duplicated —
the join table links the products that already exist). Each drop has a name (`DROP_001`), subtitle (`AFTER DARK`),
description, cover image, published flag and display order. Manage them at **Dashboard → Drops** (create, edit, publish /
unpublish, delete, assign / remove / reorder products).

The first drop, `DROP_001 — AFTER DARK`, is seeded automatically from the existing *Oversized Hoodie*, *Oversized T-Shirt*
and *Baggy Pants* products once they are present. It is skipped (and retried on the next request) if any of them is
missing, so it never creates duplicate products.

> Checking out the legacy `loading.tsx`: the site root previously rendered a route-level loading splash. That flushed the
> streamed shell before `notFound()`, turning every 404 into a soft 200. It was replaced by a route-change progress bar
> (`src/components/site/RouteProgress.tsx`), and unknown URLs now return a real 404 with a branded recovery page.

## Admin

* Private URL: **`/nochdbymb25`** (not linked anywhere, `noindex`, not in robots.txt).
* The first login with `ADMIN_USERNAME` / `ADMIN_PASSWORD` creates the owner account (scrypt-hashed). Change the password in
  *Settings → Admin account*; afterwards the env password is no longer used.
* Sessions: random 256-bit token in an HttpOnly cookie, only a SHA-256 hash is stored server-side. Login attempts are rate limited.
* Every admin page, server action and API route verifies the session on the server.

## Vercel

Add `DATABASE_URL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD` as environment variables, run `npm run db:migrate:neon` once against the
Neon database (or `npm run db:push:neon` if the database is still empty), then deploy. No secrets are read at build time and
none are stored in the repository — `.env*` files are git-ignored.
