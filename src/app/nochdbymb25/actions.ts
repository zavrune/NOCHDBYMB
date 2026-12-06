"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, inArray, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  adminSessions,
  adminUsers,
  categories,
  dropProducts,
  drops,
  orders,
  productImages,
  productSizes,
  products,
  wilayas,
} from "@/db/schema";
import {
  attemptLogin,
  currentTokenHash,
  destroySession,
  hashPassword,
  requireAdmin,
  verifyPassword,
} from "@/lib/auth";
import {
  BOOLEAN_KEYS,
  LONG_KEYS,
  SETTING_KEYS,
  URL_KEYS,
  type SettingKey,
} from "@/lib/content-defaults";
import { saveSettings } from "@/lib/data";
import { ADMIN_PATH, ORDER_STATUSES, isSafeUrl, slugify, type OrderStatus } from "@/lib/format";

export type FormState = { ok?: boolean; error?: string; message?: string };

const refresh = () => revalidatePath("/", "layout");
const str = (fd: FormData, k: string) => (typeof fd.get(k) === "string" ? (fd.get(k) as string).trim() : "");

/* ---------------- Auth ---------------- */
export async function loginAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const res = await attemptLogin(str(fd, "username"), typeof fd.get("password") === "string" ? (fd.get("password") as string) : "");
  if (!res.ok) return { error: res.error };
  redirect(ADMIN_PATH);
}

export async function logoutAction() {
  await destroySession();
  redirect(ADMIN_PATH);
}

export async function changeCredentialsAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const current = str(fd, "current");
  const username = str(fd, "username");
  const next = typeof fd.get("next") === "string" ? (fd.get("next") as string) : "";
  const confirm = typeof fd.get("confirm") === "string" ? (fd.get("confirm") as string) : "";

  const [user] = await db.select().from(adminUsers).where(eq(adminUsers.id, admin.id));
  if (!user || !verifyPassword(current, user.passwordHash)) return { error: "Current password is incorrect." };
  if (!/^[a-zA-Z0-9._-]{3,40}$/.test(username)) return { error: "Username: 3–40 letters, numbers, . _ -" };
  if (next) {
    if (next.length < 10) return { error: "New password must be at least 10 characters." };
    if (next !== confirm) return { error: "Passwords do not match." };
  }
  try {
    await db
      .update(adminUsers)
      .set({ username, ...(next ? { passwordHash: hashPassword(next) } : {}) })
      .where(eq(adminUsers.id, admin.id));
  } catch {
    return { error: "That username is already taken." };
  }
  if (next) {
    // Sign out every other session after a password change.
    const keep = await currentTokenHash();
    await db
      .delete(adminSessions)
      .where(and(eq(adminSessions.adminId, admin.id), keep ? ne(adminSessions.tokenHash, keep) : undefined));
  }
  return { ok: true, message: "Account updated." };
}

/* ---------------- Orders ---------------- */
export async function setOrderStatusAction(id: number, status: string): Promise<void> {
  await requireAdmin();
  if (!(ORDER_STATUSES as readonly string[]).includes(status)) return;
  const next = status as OrderStatus;
  await db.transaction(async (tx) => {
    const [o] = await tx.select().from(orders).where(eq(orders.id, id));
    if (!o || o.status === next) return;
    if (o.productId) {
      const where = and(eq(productSizes.productId, o.productId), eq(productSizes.size, o.size));
      if (next === "cancelled") {
        await tx.update(productSizes).set({ stock: sql`${productSizes.stock} + 1` }).where(where);
      } else if (o.status === "cancelled") {
        await tx.update(productSizes).set({ stock: sql`greatest(${productSizes.stock} - 1, 0)` }).where(where);
      }
    }
    await tx.update(orders).set({ status: next }).where(eq(orders.id, id));
  });
  refresh();
}

export async function deleteOrderAction(id: number): Promise<void> {
  await requireAdmin();
  await db.delete(orders).where(eq(orders.id, id));
  refresh();
}

export async function deleteOrderAndReturnAction(id: number): Promise<void> {
  await deleteOrderAction(id);
  redirect(`${ADMIN_PATH}/orders`);
}

/* ---------------- Products ---------------- */
export type ProductInput = {
  id?: number;
  name: string;
  slug: string;
  description: string;
  details: string;
  care: string;
  price: number;
  categoryId: number | null;
  newCategory?: string;
  featured: boolean;
  published: boolean;
  sizes: { size: string; stock: number }[];
  images: string[];
};

export async function saveProductAction(input: ProductInput): Promise<{ ok: boolean; error?: string; id?: number }> {
  await requireAdmin();

  const name = String(input.name ?? "").trim();
  if (name.length < 2 || name.length > 120) return { ok: false, error: "Name must be 2–120 characters." };
  const slug = slugify(input.slug || name);
  if (!slug) return { ok: false, error: "Invalid URL slug." };
  const price = Math.round(Number(input.price));
  if (!Number.isFinite(price) || price < 0 || price > 10_000_000) return { ok: false, error: "Enter a valid price." };

  const seen = new Set<string>();
  const sizes: { size: string; stock: number }[] = [];
  for (const s of input.sizes ?? []) {
    const size = String(s.size ?? "").trim().toUpperCase().slice(0, 20);
    if (!size) continue;
    if (seen.has(size)) return { ok: false, error: `Duplicate size: ${size}` };
    seen.add(size);
    const stock = Math.round(Number(s.stock));
    if (!Number.isFinite(stock) || stock < 0 || stock > 100000) return { ok: false, error: `Invalid stock for ${size}.` };
    sizes.push({ size, stock });
  }
  if (!sizes.length) return { ok: false, error: 'Add at least one size (use "ONE SIZE" if not applicable).' };

  const images = (input.images ?? []).map((u) => String(u).trim()).filter(Boolean).slice(0, 12);
  for (const u of images) if (!isSafeUrl(u)) return { ok: false, error: "An image URL is invalid." };

  try {
    const id = await db.transaction(async (tx) => {
      let categoryId = input.categoryId && Number.isInteger(input.categoryId) ? input.categoryId : null;
      const newCat = input.newCategory?.trim();
      if (newCat) {
        const cslug = slugify(newCat);
        await tx
          .insert(categories)
          .values({ name: newCat.slice(0, 60), slug: cslug, sortOrder: 99 })
          .onConflictDoNothing();
        const [c] = await tx.select().from(categories).where(eq(categories.slug, cslug));
        categoryId = c?.id ?? categoryId;
      }
      const values = {
        slug,
        name,
        description: String(input.description ?? "").slice(0, 5000),
        details: String(input.details ?? "").slice(0, 5000),
        care: String(input.care ?? "").slice(0, 5000),
        price,
        categoryId,
        featured: Boolean(input.featured),
        published: Boolean(input.published),
        updatedAt: new Date(),
      };
      let productId: number;
      if (input.id) {
        const updated = await tx.update(products).set(values).where(eq(products.id, input.id)).returning({ id: products.id });
        if (!updated.length) throw new Error("NOT_FOUND");
        productId = input.id;
        await tx.delete(productSizes).where(eq(productSizes.productId, productId));
        await tx.delete(productImages).where(eq(productImages.productId, productId));
      } else {
        const [row] = await tx.insert(products).values(values).returning({ id: products.id });
        productId = row.id;
      }
      await tx.insert(productSizes).values(sizes.map((s, i) => ({ ...s, productId, sortOrder: i })));
      if (images.length) {
        await tx.insert(productImages).values(images.map((url, i) => ({ url, productId, sortOrder: i })));
      }
      return productId;
    });
    refresh();
    return { ok: true, id };
  } catch (e) {
    const code = (e as { code?: string; cause?: { code?: string } }).code ?? (e as { cause?: { code?: string } }).cause?.code;
    if (code === "23505") return { ok: false, error: "Another product already uses this URL slug." };
    if ((e as Error).message === "NOT_FOUND") return { ok: false, error: "Product no longer exists." };
    console.error(e);
    return { ok: false, error: "Could not save product." };
  }
}

export async function deleteProductAction(id: number): Promise<void> {
  await requireAdmin();
  await db.delete(products).where(eq(products.id, id));
  refresh();
}

export async function toggleProductAction(id: number, field: "featured" | "published"): Promise<void> {
  await requireAdmin();
  if (field !== "featured" && field !== "published") return;
  await db
    .update(products)
    .set(field === "featured" ? { featured: sql`not ${products.featured}` } : { published: sql`not ${products.published}` })
    .where(eq(products.id, id));
  refresh();
}

/* ---------------- Categories ---------------- */
export async function addCategoryAction(_p: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const name = str(fd, "name").slice(0, 60);
  if (name.length < 2) return { error: "Enter a category name." };
  const slug = slugify(name);
  if (!slug) return { error: "Invalid name." };
  const res = await db.insert(categories).values({ name, slug, sortOrder: 50 }).onConflictDoNothing().returning({ id: categories.id });
  if (!res.length) return { error: "That category already exists." };
  refresh();
  return { ok: true, message: "Category added." };
}

export async function renameCategoryAction(id: number, _p: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const name = str(fd, "name").slice(0, 60);
  const sortOrder = Math.round(Number(str(fd, "sortOrder") || 0)) || 0;
  const slug = slugify(name);
  if (name.length < 2 || !slug) return { error: "Enter a valid name." };
  const description = str(fd, "description").slice(0, 240);
  // An absent field means "leave the image untouched" so this form stays usable standalone.
  const imageUrl = fd.has("image_url") ? str(fd, "image_url") : undefined;
  if (imageUrl !== undefined && !isSafeUrl(imageUrl)) return { error: "That image URL is invalid." };
  try {
    await db
      .update(categories)
      .set({ name, slug, sortOrder, description, ...(imageUrl !== undefined ? { imageUrl } : {}) })
      .where(eq(categories.id, id));
  } catch {
    return { error: "That category name is already used." };
  }
  refresh();
  return { ok: true, message: "Saved." };
}

export async function deleteCategoryAction(id: number): Promise<void> {
  await requireAdmin();
  await db.delete(categories).where(eq(categories.id, id));
  refresh();
}

/* ---------------- Drops ---------------- */
export type DropInput = {
  id?: number;
  name: string;
  subtitle: string;
  slug: string;
  description: string;
  coverImage: string;
  published: boolean;
  sortOrder: number;
  productIds: number[];
};

export async function saveDropAction(input: DropInput): Promise<{ ok: boolean; error?: string; id?: number }> {
  await requireAdmin();

  const name = String(input.name ?? "").trim().slice(0, 80);
  if (name.length < 2) return { ok: false, error: "Give the drop a name (e.g. DROP_001)." };
  const slug = slugify(input.slug || name);
  if (!slug) return { ok: false, error: "Invalid URL slug." };
  const subtitle = String(input.subtitle ?? "").trim().slice(0, 80);
  const description = String(input.description ?? "").slice(0, 5000);
  const coverImage = String(input.coverImage ?? "").trim();
  if (!isSafeUrl(coverImage)) return { ok: false, error: "The cover image URL is invalid." };
  const sortOrder = Math.round(Number(input.sortOrder));
  if (!Number.isFinite(sortOrder) || sortOrder < 0 || sortOrder > 99999) {
    return { ok: false, error: "Display order must be a whole number ≥ 0." };
  }

  // Only ids of products that actually exist are linked, in the order given.
  const requested = [...new Set((input.productIds ?? []).map(Number).filter(Number.isInteger))];
  const existing = requested.length
    ? await db.select({ id: products.id }).from(products).where(inArray(products.id, requested))
    : [];
  const valid = new Set(existing.map((p) => p.id));
  const productIds = requested.filter((id) => valid.has(id));

  try {
    const id = await db.transaction(async (tx) => {
      const values = {
        slug,
        name,
        subtitle,
        description,
        coverImage,
        published: Boolean(input.published),
        sortOrder,
        updatedAt: new Date(),
      };
      let dropId: number;
      if (input.id) {
        const updated = await tx.update(drops).set(values).where(eq(drops.id, input.id)).returning({ id: drops.id });
        if (!updated.length) throw new Error("NOT_FOUND");
        dropId = input.id;
        await tx.delete(dropProducts).where(eq(dropProducts.dropId, dropId));
      } else {
        const [row] = await tx.insert(drops).values(values).returning({ id: drops.id });
        dropId = row.id;
      }
      if (productIds.length) {
        await tx
          .insert(dropProducts)
          .values(productIds.map((productId, i) => ({ dropId, productId, sortOrder: i })))
          .onConflictDoNothing();
      }
      return dropId;
    });
    refresh();
    return { ok: true, id };
  } catch (e) {
    const code = (e as { code?: string; cause?: { code?: string } }).code ?? (e as { cause?: { code?: string } }).cause?.code;
    if (code === "23505") return { ok: false, error: "Another drop already uses this URL slug." };
    if ((e as Error).message === "NOT_FOUND") return { ok: false, error: "That drop no longer exists." };
    console.error(e);
    return { ok: false, error: "Could not save drop." };
  }
}

export async function toggleDropAction(id: number): Promise<void> {
  await requireAdmin();
  await db
    .update(drops)
    .set({ published: sql`not ${drops.published}`, updatedAt: new Date() })
    .where(eq(drops.id, id));
  refresh();
}

export async function deleteDropAction(id: number): Promise<void> {
  await requireAdmin();
  // drop_products rows cascade; products themselves are never touched.
  await db.delete(drops).where(eq(drops.id, id));
  refresh();
}

/** Assign or unassign a single product without opening the full editor. */
export async function setDropProductAction(dropId: number, productId: number, assign: boolean): Promise<void> {
  await requireAdmin();
  if (!Number.isInteger(dropId) || !Number.isInteger(productId)) return;
  if (assign) {
    const [last] = await db
      .select({ n: sql<number>`coalesce(max(${dropProducts.sortOrder}), -1)::int` })
      .from(dropProducts)
      .where(eq(dropProducts.dropId, dropId));
    await db
      .insert(dropProducts)
      .values({ dropId, productId, sortOrder: (last?.n ?? -1) + 1 })
      .onConflictDoNothing();
  } else {
    await db
      .delete(dropProducts)
      .where(and(eq(dropProducts.dropId, dropId), eq(dropProducts.productId, productId)));
  }
  refresh();
}

/* ---------------- Delivery ---------------- */
function parsePrice(raw: string): number | null | "invalid" {
  if (raw === "") return null;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 0 || n > 100000) return "invalid";
  return n;
}

export async function saveDeliveryAction(_p: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const rows = await db.select({ code: wilayas.code }).from(wilayas);
  const updates: { code: number; name: string; homePrice: number | null; deskPrice: number | null; homeEnabled: boolean; deskEnabled: boolean }[] = [];
  for (const { code } of rows) {
    const name = str(fd, `name_${code}`);
    const home = parsePrice(str(fd, `home_${code}`));
    const desk = parsePrice(str(fd, `desk_${code}`));
    if (!name) return { error: `Wilaya ${code}: name is required.` };
    if (home === "invalid" || desk === "invalid") return { error: `Wilaya ${code} (${name}): prices must be whole numbers ≥ 0.` };
    updates.push({
      code,
      name: name.slice(0, 80),
      homePrice: home,
      deskPrice: desk,
      homeEnabled: fd.get(`homeOn_${code}`) === "on" && home !== null,
      deskEnabled: fd.get(`deskOn_${code}`) === "on" && desk !== null,
    });
  }
  await db.transaction(async (tx) => {
    for (const u of updates) {
      await tx.update(wilayas).set(u).where(eq(wilayas.code, u.code));
    }
  });
  refresh();
  return { ok: true, message: "Delivery prices saved." };
}

export async function saveWilayaAction(_p: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const code = Number(str(fd, "code"));
  const name = str(fd, "name").slice(0, 80);
  const home = parsePrice(str(fd, "home"));
  const desk = parsePrice(str(fd, "desk"));
  if (!Number.isInteger(code) || code < 1 || code > 999) return { error: "Enter a valid wilaya code (1–999)." };
  if (name.length < 2) return { error: "Enter the wilaya name." };
  if (home === "invalid" || desk === "invalid") return { error: "Prices must be whole numbers ≥ 0." };
  const values = { code, name, homePrice: home, deskPrice: desk, homeEnabled: home !== null, deskEnabled: desk !== null };
  await db.insert(wilayas).values(values).onConflictDoUpdate({ target: wilayas.code, set: values });
  refresh();
  return { ok: true, message: `Wilaya ${code} saved.` };
}

/* ---------------- Content & settings ---------------- */
export async function saveSettingsAction(_p: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const out: Partial<Record<SettingKey, string>> = {};
  for (const key of SETTING_KEYS) {
    if (!fd.has(key)) continue;
    const all = fd.getAll(key).filter((v): v is string => typeof v === "string");
    let value = (all[all.length - 1] ?? "").trim();
    if (BOOLEAN_KEYS.includes(key)) value = value === "true" ? "true" : "false";
    else {
      const max = LONG_KEYS.includes(key) ? 20000 : 600;
      if (value.length > max) return { error: `"${key}" is too long.` };
      if (URL_KEYS.includes(key) && !isSafeUrl(value)) return { error: `"${key}" must be a valid http(s) URL or uploaded image.` };
    }
    out[key] = value;
  }
  if (out.brand_name !== undefined && !out.brand_name) return { error: "Brand name is required." };
  if (out.currency !== undefined) {
    out.currency = out.currency.toUpperCase();
    if (!/^[A-Z]{2,6}$/.test(out.currency)) return { error: "Currency must be a code like DZD." };
  }
  await saveSettings(out);
  refresh();
  return { ok: true, message: "Saved. Changes are live." };
}
