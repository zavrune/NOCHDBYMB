import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getDropBy, getSettings, listProducts } from "@/lib/data";
import { ADMIN_PATH, formatMoney } from "@/lib/format";
import { PageTitle } from "@/components/admin/ui";
import DropForm from "@/components/admin/DropForm";

export const dynamic = "force-dynamic";

export default async function EditDropPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const num = Number(id);
  if (!Number.isInteger(num)) notFound();

  const [d, s, items] = await Promise.all([getDropBy("id", num), getSettings(), listProducts({})]);
  if (!d) notFound();

  return (
    <div className="max-w-4xl">
      <Link href={`${ADMIN_PATH}/drops`} className="label hover:text-bone">← Drops</Link>
      <div className="mt-4">
        <PageTitle title={`Edit · ${d.name}`}>
          <span
            className={`border px-3 py-1.5 text-[0.6rem] uppercase tracking-[0.18em] ${
              d.published ? "border-status-completed text-status-completed" : "border-line text-concrete"
            }`}
          >
            {d.published ? "Published" : "Unpublished"}
          </span>
        </PageTitle>
      </div>
      <DropForm
        initial={{
          id: d.id,
          name: d.name,
          subtitle: d.subtitle,
          slug: d.slug,
          description: d.description,
          coverImage: d.coverImage,
          published: d.published,
          sortOrder: d.sortOrder,
          productIds: d.products.map((p) => p.id),
        }}
        products={items.map((p) => ({
          id: p.id,
          name: p.name,
          published: p.published,
          categoryName: p.categoryName,
          image: p.images[0] ?? null,
          price: formatMoney(p.price, s.currency),
        }))}
      />
    </div>
  );
}
