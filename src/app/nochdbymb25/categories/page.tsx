import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getCategories, getCategoryCounts } from "@/lib/data";
import { ADMIN_PATH } from "@/lib/format";
import { PageTitle, Panel } from "@/components/admin/ui";
import ActionForm from "@/components/admin/ActionForm";
import ConfirmForm from "@/components/admin/ConfirmForm";
import ImageField from "@/components/admin/ImageField";
import { addCategoryAction, deleteCategoryAction, renameCategoryAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  await requireAdmin();
  const [cats, counts] = await Promise.all([getCategories(), getCategoryCounts()]);

  return (
    <div className="max-w-3xl space-y-6">
      <PageTitle title="Categories">
        <Link href="/categories" target="_blank" className="text-[0.65rem] uppercase tracking-[0.2em] text-concrete hover:text-bone">
          View on site ↗
        </Link>
      </PageTitle>

      <Panel title="Add category">
        <ActionForm action={addCategoryAction} submitLabel="Add" resetOnSuccess inline className="flex flex-wrap items-center gap-4">
          <input name="name" className="field !w-72" placeholder="e.g. Jackets" maxLength={60} required />
        </ActionForm>
      </Panel>

      <Panel
        title="Existing categories"
        description="Lower order numbers appear first on the shop filters and the Categories page. Add an image and a short line to fill the editorial tiles. Deleting a category keeps its products (they become uncategorised)."
      >
        <div className="space-y-4">
          {cats.map((c) => {
            const n = counts.get(c.id) ?? 0;
            return (
              <div key={c.id} className="border border-line bg-ink/40 p-4">
                <ActionForm
                  action={renameCategoryAction.bind(null, c.id)}
                  submitLabel="Save"
                  className="space-y-4"
                >
                  <div className="grid gap-4 md:grid-cols-[1fr_1fr_120px]">
                    <label className="block">
                      <span className="mb-2 block text-[0.62rem] uppercase tracking-[0.2em] text-concrete">Name</span>
                      <input name="name" defaultValue={c.name} className="field" maxLength={60} required />
                    </label>
                    <label className="block">
                      <span className="mb-2 block text-[0.62rem] uppercase tracking-[0.2em] text-concrete">Short line (optional)</span>
                      <input
                        name="description"
                        defaultValue={c.description}
                        className="field"
                        maxLength={240}
                        placeholder="Heavyweight fleece, oversized cut."
                      />
                    </label>
                    <label className="block">
                      <span className="mb-2 block text-[0.62rem] uppercase tracking-[0.2em] text-concrete">Order</span>
                      <input name="sortOrder" type="number" defaultValue={c.sortOrder} className="field" min={0} max={9999} />
                    </label>
                  </div>
                  <ImageField name="image_url" label="Category image (optional)" defaultValue={c.imageUrl} />
                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
                    <p className="text-xs text-concrete">
                      <span className="text-bone">{n}</span> published {n === 1 ? "piece" : "pieces"} ·{" "}
                      <Link href={`/categories/${c.slug}`} target="_blank" className="underline underline-offset-4 hover:text-bone">
                        /categories/{c.slug} ↗
                      </Link>
                    </p>
                    <div className="flex flex-wrap items-center gap-5">
                      <Link href={`${ADMIN_PATH}/products`} className="text-[0.65rem] uppercase tracking-[0.18em] text-concrete hover:text-bone">
                        Assign products
                      </Link>
                      <ConfirmForm action={deleteCategoryAction.bind(null, c.id)} message={`Delete category "${c.name}"?`}>
                        <button className="text-[0.65rem] uppercase tracking-[0.18em] text-concrete hover:text-[#e08b80]">Delete</button>
                      </ConfirmForm>
                    </div>
                  </div>
                </ActionForm>
              </div>
            );
          })}
          {cats.length === 0 && <p className="py-4 text-sm text-concrete">No categories yet.</p>}
        </div>
      </Panel>

      <Panel title="Assign products to a category" description="Products are filed from the product editor — pick the category there.">
        <Link href={`${ADMIN_PATH}/products`} className="inline-block border border-bone px-5 py-3 text-[0.68rem] uppercase tracking-[0.2em] hover:bg-bone hover:text-ink">
          Open products
        </Link>
      </Panel>
    </div>
  );
}
