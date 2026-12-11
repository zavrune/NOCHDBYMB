import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getSettings, listProducts } from "@/lib/data";
import { ADMIN_PATH, formatMoney } from "@/lib/format";
import { PageTitle } from "@/components/admin/ui";
import ConfirmForm from "@/components/admin/ConfirmForm";
import { deleteProductAction, toggleProductAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  await requireAdmin();
  const [s, items] = await Promise.all([getSettings(), listProducts({})]);

  return (
    <div>
      <PageTitle title="Products">
        <Link href={`${ADMIN_PATH}/products/new`} className="bg-bone px-6 py-3 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-ink hover:opacity-80">
          + New product
        </Link>
      </PageTitle>

      <div className="overflow-x-auto border border-line">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="bg-panel text-[0.62rem] uppercase tracking-[0.2em] text-concrete">
            <tr>
              <th className="p-4 font-normal">Product</th>
              <th className="p-4 font-normal">Category</th>
              <th className="p-4 font-normal">Price</th>
              <th className="p-4 font-normal">Stock</th>
              <th className="p-4 font-normal">Published</th>
              <th className="p-4 font-normal">Featured</th>
              <th className="p-4 font-normal">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {items.map((p) => (
              <tr key={p.id} className="align-middle hover:bg-bone/5">
                <td className="p-4">
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-12 shrink-0 overflow-hidden bg-panel">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {p.images[0] && <img src={p.images[0]} alt="" className="h-full w-full object-cover" />}
                    </div>
                    <div>
                      <Link href={`${ADMIN_PATH}/products/${p.id}`} className="font-medium underline-offset-4 hover:underline">{p.name}</Link>
                      <p className="text-xs text-concrete">/{p.slug}</p>
                    </div>
                  </div>
                </td>
                <td className="p-4 text-concrete">{p.categoryName ?? "—"}</td>
                <td className="whitespace-nowrap p-4">{formatMoney(p.price, s.currency)}</td>
                <td className="p-4">
                  <span className={p.inStock ? "" : "text-danger"}>{p.totalStock}</span>
                  <span className="block text-xs text-concrete">{p.sizes.map((z) => `${z.size}:${z.stock}`).join("  ")}</span>
                </td>
                <td className="p-4">
                  <form action={toggleProductAction.bind(null, p.id, "published")}>
                    <button className={`border px-3 py-1.5 text-[0.6rem] uppercase tracking-[0.18em] ${p.published ? "border-status-completed text-status-completed" : "border-line text-concrete"}`}>
                      {p.published ? "Live" : "Hidden"}
                    </button>
                  </form>
                </td>
                <td className="p-4">
                  <form action={toggleProductAction.bind(null, p.id, "featured")}>
                    <button className={`border px-3 py-1.5 text-[0.6rem] uppercase tracking-[0.18em] ${p.featured ? "border-bone text-bone" : "border-line text-concrete"}`}>
                      {p.featured ? "★ Featured" : "Off"}
                    </button>
                  </form>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-4">
                    <Link href={`${ADMIN_PATH}/products/${p.id}`} className="text-[0.65rem] uppercase tracking-[0.18em] hover:underline">Edit</Link>
                    <ConfirmForm action={deleteProductAction.bind(null, p.id)} message={`Delete "${p.name}"? Existing orders keep their details.`}>
                      <button className="text-[0.65rem] uppercase tracking-[0.18em] text-concrete hover:text-danger">Delete</button>
                    </ConfirmForm>
                  </div>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={7} className="p-14 text-center text-concrete">
                  No products yet.{" "}
                  <Link href={`${ADMIN_PATH}/products/new`} className="text-bone underline underline-offset-4">Create your first product</Link>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
