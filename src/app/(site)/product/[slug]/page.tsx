import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BackToShop from "@/components/site/BackToShop";
import ProductView from "@/components/site/ProductView";
import ProductCard from "@/components/site/ProductCard";
import { getCategories, getProductBy, getPublicWilayas, getPublishedDropForProduct, getSettings, listProducts } from "@/lib/data";
import {
  displayCategoryCopy,
  displayDropReferenceCopy,
  displayProductCopy,
  productMetadataCopy,
} from "@/lib/store-copy";

export const dynamic = "force-dynamic";

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProductBy("slug", slug);
  if (!p || !p.published) {
    return {
      title: { absolute: "Product not found — 5HIFT" },
      description: "This product is unavailable.",
    };
  }
  const metadata = productMetadataCopy(p);
  return {
    title: { absolute: metadata.title },
    description: metadata.description,
    openGraph: {
      title: metadata.title,
      description: metadata.description,
      siteName: "5HIFT",
      type: "website",
      images: p.images[0] ? [p.images[0]] : undefined,
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const storedProduct = await getProductBy("slug", slug);
  if (!storedProduct || !storedProduct.published) notFound();
  const product = displayProductCopy(storedProduct);

  const [s, wilayas, related, cats, storedDrop] = await Promise.all([
    getSettings(),
    getPublicWilayas(),
    listProducts({ published: true, limit: 5, sort: "newest" }),
    getCategories(),
    getPublishedDropForProduct(product.id),
  ]);
  const more = related.filter((r) => r.id !== product.id).slice(0, 4);
  const storedCategory = product.categoryId ? cats.find((c) => c.id === product.categoryId) : undefined;
  const category = storedCategory ? displayCategoryCopy(storedCategory) : undefined;
  const drop = storedDrop ? displayDropReferenceCopy(storedDrop) : null;

  return (
    <div className="mx-auto max-w-[1500px] px-5 pb-28 md:px-10">
      <BackToShop />

      <nav className="label mb-8 flex flex-wrap items-center gap-3" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-bone">Home</Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-bone">Shop</Link>
        {product.categoryName && (
          <>
            <span>/</span>
            {category ? (
              <Link href={`/categories/${category.slug}`} className="hover:text-bone">{product.categoryName}</Link>
            ) : (
              <span>{product.categoryName}</span>
            )}
          </>
        )}
        <span>/</span>
        <span className="text-bone">{product.name}</span>
      </nav>

      {drop && (
        <Link
          href={`/drops/${drop.slug}`}
          className="group mb-10 flex flex-wrap items-center justify-between gap-3 border border-line px-5 py-4 transition-colors hover:border-bone/60"
        >
          <span className="label">
            Part of <span className="text-bone">{drop.name}</span> · {drop.subtitle}
          </span>
          <span className="text-[0.65rem] uppercase tracking-[0.2em] text-concrete group-hover:text-bone">View drop →</span>
        </Link>
      )}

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
          <h2 className="mb-10 text-2xl font-semibold uppercase tracking-[0.14em] md:text-3xl">More to explore</h2>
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
