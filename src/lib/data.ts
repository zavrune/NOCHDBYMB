import { cache } from "react";
import { and, asc, desc, eq, ilike, inArray, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import {
  categories,
  dropProducts,
  drops,
  productImages,
  productSizes,
  products,
  siteSettings,
  wilayas,
} from "@/db/schema";
import { SETTING_DEFAULTS, type Settings, type SettingKey } from "./content-defaults";
import { DEFAULT_CATEGORIES, WILAYA_SEED } from "./wilayas-seed";
import { slugify } from "./format";

/* ---------- Additive schema upgrade (idempotent, non-destructive) ---------- */
let schemaPromise: Promise<void> | null = null;

/**
 * Mirrors drizzle/0001_drops.sql so an existing Neon database picks up the new
 * Drops tables / category columns on first request. Every statement is
 * `IF NOT EXISTS`: nothing is ever dropped, renamed or overwritten.
 * Safe to run repeatedly and alongside `drizzle-kit migrate`.
 */
export function ensureSchema() {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      await db.execute(sql`alter table "categories" add column if not exists "image_url" text not null default ''`);
      await db.execute(sql`alter table "categories" add column if not exists "description" text not null default ''`);
      await db.execute(sql`
        create table if not exists "drops" (
          "id" serial primary key,
          "slug" text not null unique,
          "name" text not null,
          "subtitle" text not null default '',
          "description" text not null default '',
          "cover_image" text not null default '',
          "published" boolean not null default false,
          "sort_order" integer not null default 0,
          "created_at" timestamp not null default now(),
          "updated_at" timestamp not null default now()
        )
      `);
      await db.execute(sql`create index if not exists "drops_published_idx" on "drops" ("published","sort_order")`);
      await db.execute(sql`
        create table if not exists "drop_products" (
          "id" serial primary key,
          "drop_id" integer not null references "drops"("id") on delete cascade,
          "product_id" integer not null references "products"("id") on delete cascade,
          "sort_order" integer not null default 0,
          constraint "drop_products_unique" unique ("drop_id","product_id")
        )
      `);
    })().catch((e) => {
      schemaPromise = null;
      throw e;
    });
  }
  return schemaPromise;
}

/* ---------- First-run seeding (idempotent) ---------- */
let seedPromise: Promise<void> | null = null;

/**
 * Creates DROP_001 — AFTER DARK from the three existing hero pieces.
 * Runs only while every one of them is present, so it never creates
 * duplicate products; it links the products that already exist.
 */
async function seedFirstDrop() {
  const flag = await db.select().from(siteSettings).where(eq(siteSettings.key, "seeded_drop_001"));
  if (flag.length) return;

  const wanted = ["Oversized Hoodie", "Oversized T-Shirt", "Baggy Pants"];
  const rows = await db
    .select({ id: products.id, name: products.name })
    .from(products)
    .where(sql`lower(${products.name}) in (${sql.join(wanted.map((n) => sql`${n.toLowerCase()}`), sql`, `)})`);
  const matched = wanted
    .map((name) => rows.find((r) => r.name.toLowerCase() === name.toLowerCase()))
    .filter((r): r is { id: number; name: string } => Boolean(r));
  // Wait until the pieces exist; the next request will finish the job.
  if (matched.length !== wanted.length) return;

  const [cover] = await db
    .select({ url: productImages.url })
    .from(productImages)
    .where(eq(productImages.productId, matched[0].id))
    .orderBy(asc(productImages.sortOrder), asc(productImages.id))
    .limit(1);

  await db.transaction(async (tx) => {
    const [drop] = await tx
      .insert(drops)
      .values({
        slug: "drop-001",
        name: "DROP_001",
        subtitle: "AFTER DARK",
        description:
          "The first release. Heavyweight silhouettes cut for the hours that belong to you — oversized hoodie, oversized tee, baggy pants. Made in limited quantities, made to be worn after dark.",
        coverImage: cover?.url ?? "",
        published: true,
        sortOrder: 0,
      })
      .onConflictDoNothing()
      .returning({ id: drops.id });
    const dropId =
      drop?.id ?? (await tx.select({ id: drops.id }).from(drops).where(eq(drops.slug, "drop-001")).limit(1))[0]?.id;
    if (!dropId) return;
    await tx
      .insert(dropProducts)
      .values(matched.map((p, i) => ({ dropId, productId: p.id, sortOrder: i })))
      .onConflictDoNothing();
    await tx.insert(siteSettings).values({ key: "seeded_drop_001", value: "1" }).onConflictDoNothing();
  });
}

export function ensureSeeded() {
  if (!seedPromise) {
    seedPromise = (async () => {
      await ensureSchema();
      const flag = await db.select().from(siteSettings).where(eq(siteSettings.key, "seeded_v1"));
      if (!flag.length) {
        await db.insert(wilayas).values(WILAYA_SEED).onConflictDoNothing();
        await db
          .insert(categories)
          .values(DEFAULT_CATEGORIES.map((name, i) => ({ name, slug: slugify(name), sortOrder: i })))
          .onConflictDoNothing();
        await db
          .insert(siteSettings)
          .values({ key: "seeded_v1", value: "1" })
          .onConflictDoNothing();
      }
      await seedFirstDrop();
    })().catch((e) => {
      seedPromise = null;
      throw e;
    });
  }
  return seedPromise;
}

/* ---------- Settings ---------- */
export const getSettings = cache(async (): Promise<Settings> => {
  await ensureSeeded();
  const rows = await db.select().from(siteSettings);
  const merged: Record<string, string> = { ...SETTING_DEFAULTS };
  for (const r of rows) if (r.key in SETTING_DEFAULTS) merged[r.key] = r.value;
  return merged as Settings;
});

export async function saveSettings(values: Partial<Record<SettingKey, string>>) {
  const entries = Object.entries(values) as [string, string][];
  if (!entries.length) return;
  await db
    .insert(siteSettings)
    .values(entries.map(([key, value]) => ({ key, value })))
    .onConflictDoUpdate({ target: siteSettings.key, set: { value: sql`excluded.value` } });
}

/* ---------- Categories ---------- */
export const getCategories = cache(async () => {
  await ensureSeeded();
  return db.select().from(categories).orderBy(asc(categories.sortOrder), asc(categories.name));
});

/* ---------- Products ---------- */
export type ProductFull = {
  id: number;
  slug: string;
  name: string;
  description: string;
  details: string;
  care: string;
  price: number;
  categoryId: number | null;
  categoryName: string | null;
  featured: boolean;
  published: boolean;
  createdAt: Date;
  images: string[];
  sizes: { size: string; stock: number }[];
  inStock: boolean;
  totalStock: number;
};

export type ProductQuery = {
  published?: boolean;
  featured?: boolean;
  categorySlug?: string;
  size?: string;
  inStockOnly?: boolean;
  sort?: "newest" | "price-asc" | "price-desc" | "name";
  limit?: number;
  search?: string;
};

async function hydrate(
  rows: { p: typeof products.$inferSelect; categoryName: string | null }[],
): Promise<ProductFull[]> {
  if (!rows.length) return [];
  const ids = rows.map((r) => r.p.id);
  const [imgs, szs] = await Promise.all([
    db
      .select()
      .from(productImages)
      .where(inArray(productImages.productId, ids))
      .orderBy(asc(productImages.sortOrder), asc(productImages.id)),
    db
      .select()
      .from(productSizes)
      .where(inArray(productSizes.productId, ids))
      .orderBy(asc(productSizes.sortOrder), asc(productSizes.id)),
  ]);
  return rows.map(({ p, categoryName }) => {
    const sizes = szs.filter((s) => s.productId === p.id).map((s) => ({ size: s.size, stock: s.stock }));
    const totalStock = sizes.reduce((a, s) => a + s.stock, 0);
    return {
      id: p.id,
      slug: p.slug,
      name: p.name,
      description: p.description,
      details: p.details,
      care: p.care,
      price: p.price,
      categoryId: p.categoryId,
      categoryName,
      featured: p.featured,
      published: p.published,
      createdAt: p.createdAt,
      images: imgs.filter((i) => i.productId === p.id).map((i) => i.url),
      sizes,
      inStock: totalStock > 0,
      totalStock,
    };
  });
}

export async function listProducts(q: ProductQuery = {}): Promise<ProductFull[]> {
  await ensureSeeded();
  const conds: SQL[] = [];
  if (q.published !== undefined) conds.push(eq(products.published, q.published));
  if (q.featured !== undefined) conds.push(eq(products.featured, q.featured));
  if (q.categorySlug) conds.push(eq(categories.slug, q.categorySlug));
  if (q.search) {
    const like = `%${q.search.replace(/[%_]/g, "")}%`;
    const c = or(ilike(products.name, like), ilike(products.description, like));
    if (c) conds.push(c);
  }
  if (q.size) {
    conds.push(
      sql`exists (select 1 from ${productSizes} ps where ps.product_id = ${products.id} and ps.size = ${q.size})`,
    );
  }
  if (q.inStockOnly) {
    conds.push(
      sql`exists (select 1 from ${productSizes} ps where ps.product_id = ${products.id} and ps.stock > 0)`,
    );
  }
  const order =
    q.sort === "price-asc"
      ? [asc(products.price)]
      : q.sort === "price-desc"
        ? [desc(products.price)]
        : q.sort === "name"
          ? [asc(products.name)]
          : [desc(products.createdAt), desc(products.id)];

  let query = db
    .select({ p: products, categoryName: categories.name })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(...order)
    .$dynamic();
  if (q.limit) query = query.limit(q.limit);
  return hydrate(await query);
}

export async function getProductBy(field: "slug" | "id", value: string | number) {
  await ensureSeeded();
  const where = field === "slug" ? eq(products.slug, String(value)) : eq(products.id, Number(value));
  const rows = await db
    .select({ p: products, categoryName: categories.name })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(where)
    .limit(1);
  return (await hydrate(rows))[0] ?? null;
}

export async function getAvailableSizes() {
  const rows = await db
    .selectDistinct({ size: productSizes.size, sortOrder: productSizes.sortOrder })
    .from(productSizes)
    .innerJoin(products, eq(products.id, productSizes.productId))
    .where(eq(products.published, true));
  const seen = new Set<string>();
  return rows
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((r) => r.size)
    .filter((s) => (seen.has(s) ? false : (seen.add(s), true)));
}

/* ---------- Wilayas ---------- */
export const getWilayas = cache(async () => {
  await ensureSeeded();
  return db.select().from(wilayas).orderBy(asc(wilayas.code));
});

export type PublicWilaya = {
  code: number;
  name: string;
  homePrice: number | null;
  deskPrice: number | null;
};

/** Delivery prices exposed to the order form. Disabled methods are sent as null. */
export async function getPublicWilayas(): Promise<PublicWilaya[]> {
  const rows = await getWilayas();
  return rows.map((w) => ({
    code: w.code,
    name: w.name,
    homePrice: w.homeEnabled && w.homePrice !== null ? w.homePrice : null,
    deskPrice: w.deskEnabled && w.deskPrice !== null ? w.deskPrice : null,
  }));
}

/* ---------- Categories: published product counts ---------- */
/** Number of published products per category id (categories with no products are absent). */
export async function getCategoryCounts(): Promise<Map<number, number>> {
  await ensureSeeded();
  const rows = await db
    .select({ categoryId: products.categoryId, n: sql<number>`count(*)::int` })
    .from(products)
    .where(and(eq(products.published, true), sql`${products.categoryId} is not null`))
    .groupBy(products.categoryId);
  return new Map(rows.map((r) => [r.categoryId as number, r.n]));
}

/* ---------- Drops ---------- */
export type DropFull = {
  id: number;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  coverImage: string;
  published: boolean;
  sortOrder: number;
  createdAt: Date;
  products: ProductFull[];
};

async function hydrateDrops(
  rows: { d: typeof drops.$inferSelect }[],
): Promise<DropFull[]> {
  if (!rows.length) return [];
  const ids = rows.map((r) => r.d.id);
  const links = await db
    .select({ dropId: dropProducts.dropId, productId: dropProducts.productId })
    .from(dropProducts)
    .where(inArray(dropProducts.dropId, ids))
    .orderBy(asc(dropProducts.sortOrder), asc(dropProducts.id));
  const productIds = [...new Set(links.map((l) => l.productId))];

  const productRows = productIds.length
    ? await db
        .select({ p: products, categoryName: categories.name })
        .from(products)
        .leftJoin(categories, eq(products.categoryId, categories.id))
        .where(inArray(products.id, productIds))
    : [];
  const hydrated = await hydrate(productRows);
  const byId = new Map(hydrated.map((p) => [p.id, p]));

  return rows.map(({ d }) => ({
    id: d.id,
    slug: d.slug,
    name: d.name,
    subtitle: d.subtitle,
    description: d.description,
    coverImage: d.coverImage,
    published: d.published,
    sortOrder: d.sortOrder,
    createdAt: d.createdAt,
    products: links
      .filter((l) => l.dropId === d.id)
      .map((l) => byId.get(l.productId))
      .filter((p): p is ProductFull => Boolean(p)),
  }));
}

/** Drops ordered for display (lowest sort order first). Published-only by default for the storefront. */
export async function listDrops(opts: { published?: boolean } = {}): Promise<DropFull[]> {
  await ensureSeeded();
  const rows = await db
    .select({ d: drops })
    .from(drops)
    .where(opts.published === undefined ? undefined : eq(drops.published, opts.published))
    .orderBy(asc(drops.sortOrder), desc(drops.createdAt), desc(drops.id));
  return hydrateDrops(rows);
}

export async function getDropBy(field: "slug" | "id", value: string | number): Promise<DropFull | null> {
  await ensureSeeded();
  const where = field === "slug" ? eq(drops.slug, String(value)) : eq(drops.id, Number(value));
  const rows = await db.select({ d: drops }).from(drops).where(where).limit(1);
  return (await hydrateDrops(rows))[0] ?? null;
}

/** Product ids currently assigned to a drop (for the admin editor). */
export async function getDropProductLinks(dropId: number) {
  const rows = await db
    .select({ productId: dropProducts.productId, sortOrder: dropProducts.sortOrder })
    .from(dropProducts)
    .where(eq(dropProducts.dropId, dropId))
    .orderBy(asc(dropProducts.sortOrder), asc(dropProducts.id));
  return rows;
}

/** The published drop a product currently belongs to (latest display order first), if any. */
export async function getPublishedDropForProduct(productId: number) {
  await ensureSeeded();
  const [row] = await db
    .select({ drop: drops })
    .from(dropProducts)
    .innerJoin(drops, eq(dropProducts.dropId, drops.id))
    .where(and(eq(dropProducts.productId, productId), eq(drops.published, true)))
    .orderBy(asc(drops.sortOrder), asc(drops.id))
    .limit(1);
  if (!row) return null;
  return { slug: row.drop.slug, name: row.drop.name, subtitle: row.drop.subtitle };
}
