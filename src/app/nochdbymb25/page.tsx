import Link from "next/link";
import { asc, count, desc, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import { drops, orders, products, subscribers } from "@/db/schema";
import { getAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { ADMIN_PATH, formatDate, formatMoney } from "@/lib/format";
import { PageTitle, StatusBadge } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function OverviewPage() {
  // The layout renders the login screen when unauthenticated; never touch data in that case.
  if (!(await getAdmin())) return null;

  const [s, byStatus, [sales], recent, [pc], [sc], liveDrops, [dc]] = await Promise.all([
    getSettings(),
    db.select({ status: orders.status, n: count() }).from(orders).groupBy(orders.status),
    db
      .select({ total: sql<number>`coalesce(sum(${orders.total}), 0)::int` })
      .from(orders)
      .where(ne(orders.status, "cancelled")),
    db.select().from(orders).orderBy(desc(orders.createdAt)).limit(8),
    db.select({ n: count() }).from(products),
    db.select({ n: count() }).from(subscribers),
    db.select({ id: drops.id, name: drops.name, subtitle: drops.subtitle, published: drops.published }).from(drops).orderBy(asc(drops.sortOrder), desc(drops.id)).limit(4),
    db.select({ n: count() }).from(drops),
  ]);
  const n = (st: string) => byStatus.find((r) => r.status === st)?.n ?? 0;
  const total = byStatus.reduce((a, r) => a + r.n, 0);

  const cards = [
    { label: "Total orders", value: total },
    { label: "New", value: n("new"), accent: true },
    { label: "Confirmed", value: n("confirmed") },
    { label: "Shipped", value: n("shipped") },
    { label: "Completed", value: n("completed") },
    { label: "Cancelled", value: n("cancelled") },
  ];

  return (
    <div>
      <PageTitle title="Overview" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {cards.map((c) => (
          <div key={c.label} className={`border p-5 ${c.accent && c.value > 0 ? "border-bone" : "border-line"} bg-panel`}>
            <p className="label">{c.label}</p>
            <p className="mt-3 text-3xl font-semibold">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-3 grid gap-3 md:grid-cols-3">
        <div className="border border-line bg-panel p-5 md:col-span-1">
          <p className="label">Total sales</p>
          <p className="mt-3 text-3xl font-semibold">{formatMoney(sales.total, s.currency)}</p>
          <p className="mt-1 text-xs text-concrete">All orders except cancelled, delivery included</p>
        </div>
        <div className="border border-line bg-panel p-5">
          <p className="label">Products</p>
          <p className="mt-3 text-3xl font-semibold">{pc.n}</p>
          <Link href={`${ADMIN_PATH}/products`} className="mt-1 inline-block text-xs text-concrete underline underline-offset-4 hover:text-bone">Manage products</Link>
        </div>
        <div className="border border-line bg-panel p-5">
          <p className="label">Newsletter subscribers</p>
          <p className="mt-3 text-3xl font-semibold">{sc.n}</p>
          <p className="mt-1 text-xs text-concrete">Collected from the homepage</p>
        </div>
      </div>

      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <div className="border border-line bg-panel p-5">
          <p className="label">Drops</p>
          <p className="mt-3 text-3xl font-semibold">{dc.n}</p>
          {liveDrops.length > 0 ? (
            <ul className="mt-2 space-y-1 text-xs text-concrete">
              {liveDrops.map((d) => (
                <li key={d.id}>
                  <Link href={`${ADMIN_PATH}/drops/${d.id}`} className="hover:text-bone">
                    {d.name}{d.subtitle ? ` · ${d.subtitle}` : ""}
                  </Link>
                  <span className={d.published ? "text-[#7fbf7a]" : ""}> {d.published ? "live" : "hidden"}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-xs text-concrete">No drops yet.</p>
          )}
          <Link href={`${ADMIN_PATH}/drops`} className="mt-2 inline-block text-xs text-concrete underline underline-offset-4 hover:text-bone">
            Manage drops
          </Link>
        </div>
        <div className="border border-line bg-panel p-5">
          <p className="label">Categories</p>
          <p className="mt-3 text-sm text-bone/80">Browse ranges are managed separately from drops.</p>
          <Link href={`${ADMIN_PATH}/categories`} className="mt-2 inline-block text-xs text-concrete underline underline-offset-4 hover:text-bone">
            Manage categories
          </Link>
        </div>
      </div>

      <div className="mt-10 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-[0.22em]">Recent orders</h2>
        <Link href={`${ADMIN_PATH}/orders`} className="text-xs uppercase tracking-[0.2em] text-concrete hover:text-bone">View all →</Link>
      </div>
      <div className="mt-4 overflow-x-auto border border-line">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-panel text-[0.62rem] uppercase tracking-[0.2em] text-concrete">
            <tr>
              <th className="p-4 font-normal">Reference</th>
              <th className="p-4 font-normal">Customer</th>
              <th className="p-4 font-normal">Product</th>
              <th className="p-4 font-normal">Total</th>
              <th className="p-4 font-normal">Date</th>
              <th className="p-4 font-normal">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {recent.map((o) => (
              <tr key={o.id} className="hover:bg-bone/5">
                <td className="p-4"><Link href={`${ADMIN_PATH}/orders/${o.id}`} className="underline underline-offset-4">{o.reference}</Link></td>
                <td className="p-4">{o.firstName} {o.lastName}<span className="block text-xs text-concrete">{o.wilayaName}</span></td>
                <td className="p-4">{o.productName} <span className="text-concrete">· {o.size}</span></td>
                <td className="p-4">{formatMoney(o.total, s.currency)}</td>
                <td className="p-4 text-xs text-concrete">{formatDate(o.createdAt)}</td>
                <td className="p-4"><StatusBadge status={o.status} /></td>
              </tr>
            ))}
            {recent.length === 0 && (
              <tr><td colSpan={6} className="p-10 text-center text-concrete">No orders yet. They appear here instantly.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
