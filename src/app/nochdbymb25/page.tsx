import Link from "next/link";
import { count, desc, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import { orders, products, subscribers } from "@/db/schema";
import { getAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { ADMIN_PATH, formatDate, formatMoney } from "@/lib/format";
import { PageTitle, StatusBadge } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function OverviewPage() {
  // The layout renders the login screen when unauthenticated; never touch data in that case.
  if (!(await getAdmin())) return null;

  const [s, byStatus, [sales], recent, [pc], [sc]] = await Promise.all([
    getSettings(),
    db.select({ status: orders.status, n: count() }).from(orders).groupBy(orders.status),
    db
      .select({ total: sql<number>`coalesce(sum(${orders.total}), 0)::int` })
      .from(orders)
      .where(ne(orders.status, "cancelled")),
    db.select().from(orders).orderBy(desc(orders.createdAt)).limit(8),
    db.select({ n: count() }).from(products),
    db.select({ n: count() }).from(subscribers),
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
