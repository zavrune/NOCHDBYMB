-- 0001 — Categories editorial fields + Drops
-- Additive and idempotent: no table, column or row is dropped or overwritten.
-- Applies safely to an existing production (Neon) database.

ALTER TABLE "categories" ADD COLUMN IF NOT EXISTS "image_url" text NOT NULL DEFAULT '';
ALTER TABLE "categories" ADD COLUMN IF NOT EXISTS "description" text NOT NULL DEFAULT '';

CREATE TABLE IF NOT EXISTS "drops" (
  "id" serial PRIMARY KEY,
  "slug" text NOT NULL UNIQUE,
  "name" text NOT NULL,
  "subtitle" text NOT NULL DEFAULT '',
  "description" text NOT NULL DEFAULT '',
  "cover_image" text NOT NULL DEFAULT '',
  "published" boolean NOT NULL DEFAULT false,
  "sort_order" integer NOT NULL DEFAULT 0,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "drops_published_idx" ON "drops" ("published","sort_order");

CREATE TABLE IF NOT EXISTS "drop_products" (
  "id" serial PRIMARY KEY,
  "drop_id" integer NOT NULL REFERENCES "drops"("id") ON DELETE CASCADE,
  "product_id" integer NOT NULL REFERENCES "products"("id") ON DELETE CASCADE,
  "sort_order" integer NOT NULL DEFAULT 0,
  CONSTRAINT "drop_products_unique" UNIQUE ("drop_id","product_id")
);
