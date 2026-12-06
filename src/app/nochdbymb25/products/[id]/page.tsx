import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getCategories, getProductBy } from "@/lib/data";
import { ADMIN_PATH } from "@/lib/format";
import { PageTitle } from "@/components/admin/ui";
import ProductForm from "@/components/admin/ProductForm";

export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const num = Number(id);
  if (!Number.isInteger(num)) notFound();
  const [p, cats] = await Promise.all([getProductBy("id", num), getCategories()]);
  if (!p) notFound();

  return (
    <div className="max-w-4xl">
      <Link href={`${ADMIN_PATH}/products`} className="label hover:text-bone">← Products</Link>
      <div className="mt-4">
        <PageTitle title={`Edit · ${p.name}`}>
          {p.published && (
            <Link href={`/product/${p.slug}`} target="_blank" className="text-xs uppercase tracking-[0.2em] text-concrete hover:text-bone">
              View live ↗
            </Link>
          )}
        </PageTitle>
      </div>
      <ProductForm
        categories={cats.map((c) => ({ id: c.id, name: c.name }))}
        initial={{
          id: p.id,
          name: p.name,
          slug: p.slug,
          description: p.description,
          details: p.details,
          care: p.care,
          price: p.price,
          categoryId: p.categoryId,
          featured: p.featured,
          published: p.published,
          sizes: p.sizes,
          images: p.images,
        }}
      />
    </div>
  );
}
