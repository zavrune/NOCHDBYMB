import Link from "next/link";
import { and, desc, eq, ilike, or, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { ADMIN_PATH, ORDER_STATUSES, formatDate, formatMoney } from "@/lib/format";
import { PageTitle, StatusBadge } from "@/components/admin/ui";
import OrderActions from "@/components/admin/OrderActions";

export const dynamic = "force-dynamic";

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  await requireAdmin();
  const { q, status } = await searchParams;
  const s = await getSettings();

  const conds: SQL[] = [];
  if (status && (ORDER_STATUSES as readonly string[]).includes(status)) conds.push(eq(orders.status, status));
  const term = q?.trim().slice(0, 80);
  if (term) {
    const like = `%${term.replace(/[%_\\]/g, "")}%`;
    const c = or(
      ilike(orders.reference, like),
      ilike(orders.firstName, like),
      ilike(orders.lastName, like),
      ilike(orders.phone, like),
      ilike(orders.productName, like),
      ilike(orders.wilayaName, like),
      ilike(orders.municipality, like),
    );
    if (c) conds.push(c);
  }
  const rows = await db
    .select()
    .from(orders)
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(desc(orders.createdAt))
    .limit(500);

  const tab = (key: string | undefined, label: string) => {
    const qs = new URLSearchParams();
    if (key) qs.set("status", key);
    if (term) qs.set("q", term);
    const active = (status ?? "") === (key ?? "");
    return (
      <Link
        key={label}
        href={`${ADMIN_PATH}/orders${qs.toString() ? `?${qs}` : ""}`}
        className={`border px-4 py-2 text-[0.65rem] uppercase tracking-[0.2em] ${active ? "border-bone bg-bone text-ink" : "border-line text-bone/70 hover:border-bone/60"}`}
      >
        {label}
      </Link>
    );
  };

  return (
    <div>
      <PageTitle title="Orders" />
      <form className="mb-5 flex flex-wrap gap-3" action={`${ADMIN_PATH}/orders`}>
        {status && <input type="hidden" name="status" value={status} />}
        <input name="q" defaultValue={term} placeholder="Search reference, name, phone, product, wilaya…" className="field max-w-md flex-1" />
        <button className="border border-line px-5 text-[0.68rem] uppercase tracking-[0.2em] hover:border-bone">Search</button>
        {(term || status) && <Link href={`${ADMIN_PATH}/orders`} className="self-center text-xs uppercase tracking-[0.2em] text-concrete hover:text-bone">Reset</Link>}
      </form>
      <div className="mb-6 flex flex-wrap gap-2">
        {tab(undefined, "All")}
        {ORDER_STATUSES.map((st) => tab(st, st))}
      </div>

      <div className="overflow-x-auto border border-line">
        <table className="w-full min-w-[1250px] text-left text-sm">
          <thead className="bg-panel text-[0.62rem] uppercase tracking-[0.2em] text-concrete">
            <tr>
              {["Reference", "Customer", "Phone", "Wilaya / Municipality", "Product", "Size", "Price", "Delivery", "Total", "Date", "Status", "Actions"].map((h) => (
                <th key={h} className="whitespace-nowrap p-3.5 font-normal">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((o) => (
              <tr key={o.id} className="align-top hover:bg-bone/5">
                <td className="whitespace-nowrap p-3.5"><Link href={`${ADMIN_PATH}/orders/${o.id}`} className="font-medium underline underline-offset-4">{o.reference}</Link></td>
                <td className="p-3.5">{o.firstName} {o.lastName}</td>
                <td className="whitespace-nowrap p-3.5"><a href={`tel:${o.phone}`} className="hover:underline">{o.phone}</a></td>
                <td className="p-3.5">{o.wilayaName}<span className="block text-xs text-concrete">{o.municipality}</span></td>
                <td className="p-3.5">{o.productName}</td>
                <td className="p-3.5">{o.size}</td>
                <td className="whitespace-nowrap p-3.5">{formatMoney(o.productPrice, s.currency)}</td>
                <td className="whitespace-nowrap p-3.5">{formatMoney(o.deliveryFee, s.currency)}<span className="block text-xs text-concrete">{o.deliveryMethod === "home" ? "Home" : "Stop Desk"}</span></td>
                <td className="whitespace-nowrap p-3.5 font-semibold">{formatMoney(o.total, s.currency)}</td>
                <td className="whitespace-nowrap p-3.5 text-xs text-concrete">{formatDate(o.createdAt)}</td>
                <td className="p-3.5"><StatusBadge status={o.status} /></td>
                <td className="p-3.5"><OrderActions id={o.id} status={o.status} /></td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={12} className="p-12 text-center text-concrete">No orders found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-xs text-concrete">{rows.length} order{rows.length === 1 ? "" : "s"} shown</p>
    </div>
  );
}
