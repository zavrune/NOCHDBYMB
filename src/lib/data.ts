import { cache } from "react";
import { and, asc, desc, eq, ilike, inArray, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import {
  categories,
  productImages,
  productSizes,
  products,
  siteSettings,
  wilayas,
} from "@/db/schema";
import { SETTING_DEFAULTS, type Settings, type SettingKey } from "./content-defaults";
import { DEFAULT_CATEGORIES, WILAYA_SEED } from "./wilayas-seed";
import { slugify } from "./format";

/* ---------- First-run seeding (idempotent) ---------- */
let seedPromise: Promise<void> | null = null;

export function ensureSeeded() {
  if (!seedPromise) {
    seedPromise = (async () => {
      const flag = await db.select().from(siteSettings).where(eq(siteSettings.key, "seeded_v1"));
      if (flag.length) return;
      await db.insert(wilayas).values(WILAYA_SEED).onConflictDoNothing();
      await db
        .insert(categories)
        .values(DEFAULT_CATEGORIES.map((name, i) => ({ name, slug: slugify(name), sortOrder: i })))
        .onConflictDoNothing();
      await db
        .insert(siteSettings)
        .values({ key: "seeded_v1", value: "1" })
        .onConflictDoNothing();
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
