import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductView from "@/components/site/ProductView";
import ProductCard from "@/components/site/ProductCard";
import { getProductBy, getPublicWilayas, getSettings, listProducts } from "@/lib/data";

export const dynamic = "force-dynamic";

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProductBy("slug", slug);
  if (!p || !p.published) return { title: "Not found" };
  return {
    title: p.name,
    description: p.description.slice(0, 160) || undefined,
    openGraph: { images: p.images[0] ? [p.images[0]] : undefined },
  };
}

export default async function ProductPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const product = await getProductBy("slug", slug);
  if (!product || !product.published) notFound();

  const [s, wilayas, related] = await Promise.all([
    getSettings(),
    getPublicWilayas(),
    listProducts({ published: true, limit: 5, sort: "newest" }),
  ]);
  const more = related.filter((r) => r.id !== product.id).slice(0, 4);

  return (
    <div className="mx-auto max-w-[1500px] px-5 pb-28 pt-32 md:px-10 md:pt-40">
      <nav className="label mb-8 flex gap-3" aria-label="Breadcrumb">
        <Link href="/shop" className="hover:text-bone">Shop</Link>
        <span>/</span>
        {product.categoryName && (
          <>
            <span>{product.categoryName}</span>
            <span>/</span>
          </>
        )}
        <span className="text-bone">{product.name}</span>
      </nav>

      <ProductView
        product={{
          id: product.id,
          name: product.name,
          price: product.price,
          description: product.description,
          details: product.details,
          care: product.care,
          category: product.categoryName,
          images: product.images,
          sizes: product.sizes,
        }}
        wilayas={wilayas}
        currency={s.currency}
        storeOpen={s.store_open === "true"}
      />

      {more.length > 0 && (
        <section className="mt-32 border-t border-line pt-16">
          <h2 className="mb-10 text-2xl font-semibold uppercase tracking-[0.14em] md:text-3xl">More from NØCHD</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-6">
            {more.map((p) => (
              <ProductCard key={p.id} product={p} currency={s.currency} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
