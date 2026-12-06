import crypto from "node:crypto";
import { and, eq, gt, sql } from "drizzle-orm";
import { db } from "@/db";
import { orders, productImages, productSizes, products, wilayas } from "@/db/schema";
import { getSettings } from "@/lib/data";
import { isValidAlgerianPhone, normalizePhone } from "@/lib/format";

export const dynamic = "force-dynamic";

class OrderError extends Error {}

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
function makeReference() {
  const bytes = crypto.randomBytes(8);
  let s = "";
  for (const b of bytes) s += ALPHABET[b % ALPHABET.length];
  return `NCH-${s}`;
}

const clean = (v: unknown, max: number) =>
  typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "";

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: bots fill hidden fields. Pretend success.
  if (typeof body.website === "string" && body.website.length > 0) {
    return Response.json({ reference: makeReference() });
  }

  const settings = await getSettings();
  if (settings.store_open !== "true") {
    return Response.json({ error: "The store is currently closed for orders." }, { status: 403 });
  }

  const firstName = clean(body.firstName, 60);
  const lastName = clean(body.lastName, 60);
  const municipality = clean(body.municipality, 80);
  const phone = normalizePhone(clean(body.phone, 25));
  const size = clean(body.size, 20);
  const productId = Number(body.productId);
  const wilayaCode = Number(body.wilayaCode);
  const method = body.deliveryMethod;

  const errors: Record<string, string> = {};
  if (firstName.length < 2) errors.firstName = "Enter your first name.";
  if (lastName.length < 2) errors.lastName = "Enter your last name.";
  if (!isValidAlgerianPhone(phone)) errors.phone = "Enter a valid Algerian phone number.";
  if (municipality.length < 2) errors.municipality = "Enter your municipality.";
  if (!Number.isInteger(wilayaCode)) errors.wilayaCode = "Select your wilaya.";
  if (method !== "home" && method !== "desk") errors.deliveryMethod = "Select a delivery method.";
  if (!size) errors.size = "Select a size.";
  if (!Number.isInteger(productId)) return Response.json({ error: "Invalid product." }, { status: 400 });
  if (Object.keys(errors).length) {
    return Response.json({ error: "Please check the highlighted fields.", errors }, { status: 422 });
  }

  for (let attempt = 0; attempt < 4; attempt++) {
    const reference = makeReference();
    try {
      const result = await db.transaction(async (tx) => {
        const [product] = await tx
          .select()
          .from(products)
          .where(and(eq(products.id, productId), eq(products.published, true)));
        if (!product) throw new OrderError("This product is no longer available.");

        const [wilaya] = await tx.select().from(wilayas).where(eq(wilayas.code, wilayaCode));
        if (!wilaya) throw new OrderError("Unknown wilaya.");

        const isHome = method === "home";
        const enabled = isHome ? wilaya.homeEnabled : wilaya.deskEnabled;
        const fee = isHome ? wilaya.homePrice : wilaya.deskPrice;
        if (!enabled || fee === null) {
          throw new OrderError(
            `${isHome ? "Home" : "Stop Desk"} delivery is not available for ${wilaya.name}.`,
          );
        }

        // Atomically reserve one unit of stock for the chosen size.
        const reserved = await tx
          .update(productSizes)
          .set({ stock: sql`${productSizes.stock} - 1` })
          .where(
            and(
              eq(productSizes.productId, product.id),
              eq(productSizes.size, size),
              gt(productSizes.stock, 0),
            ),
          )
          .returning({ id: productSizes.id });
        if (!reserved.length) throw new OrderError("Sorry, this size is sold out.");

        const [img] = await tx
          .select({ url: productImages.url })
          .from(productImages)
          .where(eq(productImages.productId, product.id))
          .orderBy(productImages.sortOrder, productImages.id)
          .limit(1);

        await tx.insert(orders).values({
          reference,
          productId: product.id,
          productName: product.name,
          productImage: img?.url ?? null,
          size,
          productPrice: product.price,
          firstName,
          lastName,
          phone,
          wilayaCode: wilaya.code,
          wilayaName: wilaya.name,
          municipality,
          deliveryMethod: method as string,
          deliveryFee: fee,
          total: product.price + fee,
          status: "new",
        });
        return { reference, total: product.price + fee, fee, productName: product.name };
      });
      return Response.json(result);
    } catch (e) {
      if (e instanceof OrderError) return Response.json({ error: e.message }, { status: 409 });
      const code = (e as { code?: string; cause?: { code?: string } })?.code ?? (e as { cause?: { code?: string } })?.cause?.code;
      if (code === "23505") continue; // reference collision → retry
      console.error("Order failed", e);
      return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 });
    }
  }
  return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 });
}
