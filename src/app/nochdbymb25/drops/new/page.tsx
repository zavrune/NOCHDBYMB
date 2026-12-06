import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getSettings, listProducts } from "@/lib/data";
import { ADMIN_PATH, formatMoney } from "@/lib/format";
import { PageTitle } from "@/components/admin/ui";
import DropForm from "@/components/admin/DropForm";

export const dynamic = "force-dynamic";

export default async function NewDropPage() {
  await requireAdmin();
  const [s, items] = await Promise.all([getSettings(), listProducts({})]);
  return (
    <div className="max-w-4xl">
      <Link href={`${ADMIN_PATH}/drops`} className="label hover:text-bone">← Drops</Link>
      <div className="mt-4"><PageTitle title="New drop" /></div>
      <DropForm
        initial={{
          name: "",
          subtitle: "",
          slug: "",
          description: "",
          coverImage: "",
          published: false,
          sortOrder: 0,
          productIds: [],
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
