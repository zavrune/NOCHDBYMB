import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BackToShop from "@/components/site/BackToShop";
import ProductCard from "@/components/site/ProductCard";
import Reveal from "@/components/site/Reveal";
import { getCategories, getSettings, listProducts, type ProductQuery } from "@/lib/data";
import { categoryMetadataCopy, displayCategoryCopy } from "@/lib/store-copy";

export const dynamic = "force-dynamic";

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const cats = await getCategories();
  const cat = cats.find((c) => c.slug === slug);
  if (!cat) {
    return {
      title: { absolute: "5HIFT CATEGORIES" },
      description: "Browse product categories at 5HIFT.",
    };
  }
  const metadata = categoryMetadataCopy(cat);
  return {
    title: { absolute: metadata.title },
    description: metadata.description,
  };
}

const SORTS: { key: NonNullable<ProductQuery["sort"]>; label: string }[] = [
  { key: "newest", label: "Newest" },
  { key: "price-asc", label: "Price ↑" },
  { key: "price-desc", label: "Price ↓" },
  { key: "name", label: "A–Z" },
];

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<{ sort?: string }>;
}) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const [s, cats] = await Promise.all([getSettings(), getCategories()]);
  const storedCategory = cats.find((c) => c.slug === slug);
  if (!storedCategory) notFound();
  const cat = displayCategoryCopy(storedCategory);

  const sort = SORTS.find((x) => x.key === sp.sort)?.key ?? "newest";
  const products = await listProducts({ published: true, categorySlug: cat.slug, sort });
  const others = cats.filter((c) => c.id !== cat.id).map(displayCategoryCopy);

  const chip = (active: boolean) =>
    `whitespace-nowrap border px-4 py-2 text-[0.65rem] uppercase tracking-[0.22em] transition-colors ${
      active ? "border-bone bg-bone text-ink" : "border-line text-bone/70 hover:border-bone/60 hover:text-bone"
    }`;

  return (
    <div className="mx-auto max-w-[1500px] px-5 pb-28 md:px-10">
      <BackToShop />

      <nav className="label mb-10 flex flex-wrap items-center gap-3" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-bone">Home</Link>
        <span>/</span>
        <Link href="/categories" className="hover:text-bone">Categories</Link>
        <span>/</span>
        <span className="text-bone">{cat.name}</span>
      </nav>

      {cat.imageUrl && (
        <div className="anim-in relative mb-10 aspect-[16/10] overflow-hidden bg-panel md:aspect-[21/8]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cat.imageUrl} alt={cat.name} className="absolute inset-0 h-full w-full object-cover opacity-90" />
          <span className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
        </div>
      )}

      <header className="anim-up flex flex-col gap-8 border-b border-line pb-10 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="label">5HIFT CATEGORIES</p>
          <h1 className="mt-3 text-4xl font-semibold uppercase tracking-[0.1em] md:text-6xl">{cat.name}</h1>
          {cat.description && <p className="mt-5 max-w-xl text-sm leading-relaxed text-bone/70">{cat.description}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          {SORTS.map((o) => (
            <Link
              key={o.key}
              href={o.key === "newest" ? `/categories/${cat.slug}` : `/categories/${cat.slug}?sort=${o.key}`}
              className={chip(sort === o.key)}
            >
              {o.label}
            </Link>
          ))}
        </div>
      </header>

      <p className="label mt-6">
        {products.length} {products.length === 1 ? "product" : "products"}
      </p>

      {products.length === 0 ? (
        <div className="py-28 text-center">
          <p className="text-xl uppercase tracking-[0.2em]">No products are currently listed in this category</p>
          <p className="mx-auto mt-4 max-w-sm text-sm text-concrete">
            Browse another category or view all products in the shop.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/shop" className="btn-primary">Shop all products</Link>
            <Link href="/categories" className="btn-ghost">All categories</Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-6">
          {products.map((p, i) => (
            <Reveal key={p.id} delay={(i % 4) * 80}>
              <ProductCard product={p} currency={s.currency} />
            </Reveal>
          ))}
        </div>
      )}

      {others.length > 0 && (
        <section className="mt-24 border-t border-line pt-10">
          <h2 className="label mb-6">Other categories</h2>
          <div className="flex flex-wrap gap-2">
            {others.map((c) => (
              <Link key={c.id} href={`/categories/${c.slug}`} className={chip(false)}>
                {c.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="mt-16 flex flex-col items-start justify-between gap-6 border-t border-line pt-10 sm:flex-row sm:items-center">
        <p className="text-sm text-concrete">Visit the shop to filter products by size and availability.</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/shop" className="btn-ghost">← Back to Shop</Link>
          <Link href="/categories" className="btn-ghost">All categories</Link>
        </div>
      </div>
    </div>
  );
}
