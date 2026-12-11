import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { listDrops } from "@/lib/data";
import { ADMIN_PATH } from "@/lib/format";
import { PageTitle } from "@/components/admin/ui";
import ConfirmForm from "@/components/admin/ConfirmForm";
import { deleteDropAction, toggleDropAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function DropsPage() {
  await requireAdmin();
  const drops = await listDrops();

  return (
    <div>
      <PageTitle title="Drops">
        <Link href={`${ADMIN_PATH}/drops/new`} className="bg-bone px-6 py-3 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-ink hover:opacity-80">
          + New drop
        </Link>
      </PageTitle>
      <p className="-mt-4 mb-6 max-w-2xl text-sm text-concrete">
        A drop is a curated release with a cover, a story and any number of products.
        Published drops appear at <span className="text-bone">/drops</span> in display order.
      </p>

      <div className="overflow-x-auto border border-line">
        <table className="w-full min-w-[880px] text-left text-sm">
          <thead className="bg-panel text-[0.62rem] uppercase tracking-[0.2em] text-concrete">
            <tr>
              <th className="p-4 font-normal">Cover</th>
              <th className="p-4 font-normal">Drop</th>
              <th className="p-4 font-normal">Slug</th>
              <th className="p-4 font-normal">Pieces</th>
              <th className="p-4 font-normal">Order</th>
              <th className="p-4 font-normal">Status</th>
              <th className="p-4 font-normal">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {drops.map((d) => (
              <tr key={d.id} className="align-top hover:bg-bone/5">
                <td className="p-4">
                  <div className="h-16 w-12 overflow-hidden bg-panel">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {d.coverImage && <img src={d.coverImage} alt="" className="h-full w-full object-cover" />}
                  </div>
                </td>
                <td className="p-4">
                  <Link href={`${ADMIN_PATH}/drops/${d.id}`} className="font-medium underline-offset-4 hover:underline">
                    {d.name}
                  </Link>
                  <p className="text-[0.68rem] uppercase tracking-[0.16em] text-concrete">{d.subtitle || "—"}</p>
                </td>
                <td className="p-4 text-concrete">/drops/{d.slug}</td>
                <td className="p-4">
                  <span className="text-lg">{d.products.length}</span>
                  <span className="block max-w-[240px] truncate text-xs text-concrete">
                    {d.products.map((p) => p.name).join(", ") || "No products assigned"}
                  </span>
                </td>
                <td className="p-4 text-concrete">{d.sortOrder}</td>
                <td className="p-4">
                  <form action={toggleDropAction.bind(null, d.id)}>
                    <button
                      className={`border px-3 py-1.5 text-[0.6rem] uppercase tracking-[0.18em] ${
                        d.published ? "border-status-completed text-status-completed" : "border-line text-concrete"
                      }`}
                      title={d.published ? "Unpublish drop" : "Publish drop"}
                    >
                      {d.published ? "Live" : "Hidden"}
                    </button>
                  </form>
                </td>
                <td className="p-4">
                  <div className="flex flex-wrap items-center gap-4">
                    <Link href={`${ADMIN_PATH}/drops/${d.id}`} className="text-[0.65rem] uppercase tracking-[0.18em] hover:underline">
                      Edit
                    </Link>
                    {d.published && (
                      <Link href={`/drops/${d.slug}`} target="_blank" className="text-[0.65rem] uppercase tracking-[0.18em] text-concrete hover:text-bone">
                        View ↗
                      </Link>
                    )}
                    <ConfirmForm
                      action={deleteDropAction.bind(null, d.id)}
                      message={`Delete drop "${d.name}"? Products stay in the shop — only the drop and its product links are removed.`}
                    >
                      <button className="text-[0.65rem] uppercase tracking-[0.18em] text-concrete hover:text-danger">Delete</button>
                    </ConfirmForm>
                  </div>
                </td>
              </tr>
            ))}
            {drops.length === 0 && (
              <tr>
                <td colSpan={7} className="p-14 text-center text-concrete">
                  No drops yet.{" "}
                  <Link href={`${ADMIN_PATH}/drops/new`} className="text-bone underline underline-offset-4">
                    Create the first drop
                  </Link>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
