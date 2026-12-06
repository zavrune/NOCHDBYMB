import { requireAdmin } from "@/lib/auth";
import { getCategories } from "@/lib/data";
import { PageTitle, Panel } from "@/components/admin/ui";
import ActionForm from "@/components/admin/ActionForm";
import ConfirmForm from "@/components/admin/ConfirmForm";
import { addCategoryAction, deleteCategoryAction, renameCategoryAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  await requireAdmin();
  const cats = await getCategories();
  return (
    <div className="max-w-3xl space-y-6">
      <PageTitle title="Categories" />
      <Panel title="Add category">
        <ActionForm action={addCategoryAction} submitLabel="Add" resetOnSuccess inline className="flex flex-wrap items-center gap-4">
          <input name="name" className="field !w-72" placeholder="e.g. Jackets" maxLength={60} required />
        </ActionForm>
      </Panel>
      <Panel title="Existing categories" description="Lower order numbers appear first in the shop filters. Deleting a category keeps its products (they become uncategorised).">
        <div className="divide-y divide-line">
          {cats.map((c) => (
            <div key={c.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
              <ActionForm action={renameCategoryAction.bind(null, c.id)} submitLabel="Save" inline className="flex flex-wrap items-center gap-3">
                <input name="name" defaultValue={c.name} className="field !w-56" maxLength={60} aria-label="Name" />
                <input name="sortOrder" type="number" defaultValue={c.sortOrder} className="field !w-24" aria-label="Order" />
              </ActionForm>
              <ConfirmForm action={deleteCategoryAction.bind(null, c.id)} message={`Delete category "${c.name}"?`}>
                <button className="text-[0.65rem] uppercase tracking-[0.18em] text-concrete hover:text-[#e08b80]">Delete</button>
              </ConfirmForm>
            </div>
          ))}
          {cats.length === 0 && <p className="py-4 text-sm text-concrete">No categories yet.</p>}
        </div>
      </Panel>
    </div>
  );
}
