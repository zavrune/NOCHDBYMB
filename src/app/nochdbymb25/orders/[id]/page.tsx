import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orders, products } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { ADMIN_PATH, formatDate, formatMoney } from "@/lib/format";
import { PageTitle, StatusBadge } from "@/components/admin/ui";
import OrderActions from "@/components/admin/OrderActions";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const num = Number(id);
  if (!Number.isInteger(num)) notFound();
  const [o] = await db.select().from(orders).where(eq(orders.id, num));
  if (!o) notFound();
  const s = await getSettings();
  const [prod] = o.productId ? await db.select({ slug: products.slug }).from(products).where(eq(products.id, o.productId)) : [];

  const rows: [string, React.ReactNode][] = [
    ["Reference", <span key="r" className="font-semibold tracking-[0.15em]">{o.reference}</span>],
    ["Status", <StatusBadge key="s" status={o.status} />],
    ["Date", formatDate(o.createdAt)],
    ["First name", o.firstName],
    ["Last name", o.lastName],
    ["Phone", <a key="p" href={`tel:${o.phone}`} className="underline underline-offset-4">{o.phone}</a>],
    ["Wilaya", `${String(o.wilayaCode).padStart(2, "0")} — ${o.wilayaName}`],
    ["Municipality", o.municipality],
    ["Delivery method", o.deliveryMethod === "home" ? "Home Delivery" : "Stop Desk Delivery"],
  ];

  return (
    <div className="max-w-3xl">
      <Link href={`${ADMIN_PATH}/orders`} className="label hover:text-bone">← All orders</Link>
      <div className="mt-4">
        <PageTitle title={`Order ${o.reference}`} />
      </div>

      <div className="border border-line bg-panel p-6">
        <OrderActions id={o.id} status={o.status} redirectAfterDelete big />
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="border border-line p-6">
          <p className="label mb-4">Customer & delivery</p>
          <dl className="divide-y divide-line text-sm">
            {rows.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-3">
                <dt className="text-concrete">{k}</dt>
                <dd className="text-right">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="border border-line p-6">
          <p className="label mb-4">Product</p>
          <div className="flex gap-4">
            {o.productImage && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={o.productImage} alt="" className="h-28 w-24 object-cover" />
            )}
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.12em]">{o.productName}</p>
              <p className="mt-1 text-sm text-concrete">Size {o.size}</p>
              {prod && (
                <Link href={`/product/${prod.slug}`} target="_blank" className="mt-2 inline-block text-xs underline underline-offset-4">View product ↗</Link>
              )}
            </div>
          </div>
          <dl className="mt-6 divide-y divide-line border-t border-line text-sm">
            <div className="flex justify-between py-3"><dt className="text-concrete">Product price</dt><dd>{formatMoney(o.productPrice, s.currency)}</dd></div>
            <div className="flex justify-between py-3"><dt className="text-concrete">Delivery fee</dt><dd>{formatMoney(o.deliveryFee, s.currency)}</dd></div>
            <div className="flex justify-between py-3 text-base font-semibold"><dt>Total</dt><dd>{formatMoney(o.total, s.currency)}</dd></div>
          </dl>
        </div>
      </div>
    </div>
  );
}
