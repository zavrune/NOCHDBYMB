import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getCategories } from "@/lib/data";
import { ADMIN_PATH } from "@/lib/format";
import { PageTitle } from "@/components/admin/ui";
import ProductForm from "@/components/admin/ProductForm";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  await requireAdmin();
  const cats = await getCategories();
  return (
    <div className="max-w-4xl">
      <Link href={`${ADMIN_PATH}/products`} className="label hover:text-bone">← Products</Link>
      <div className="mt-4"><PageTitle title="New product" /></div>
      <ProductForm
        categories={cats.map((c) => ({ id: c.id, name: c.name }))}
        initial={{
          name: "",
          slug: "",
          description: "",
          details: "",
          care: "",
          price: "",
          categoryId: null,
          featured: false,
          published: true,
          sizes: ["S", "M", "L", "XL"].map((size) => ({ size, stock: 0 })),
          images: [],
        }}
      />
    </div>
  );
}
