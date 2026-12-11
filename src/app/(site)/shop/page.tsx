import type { Metadata } from "next";
import Link from "next/link";
import BackToShop from "@/components/site/BackToShop";
import ProductCard from "@/components/site/ProductCard";
import Reveal from "@/components/site/Reveal";
import { getAvailableSizes, getCategories, getSettings, listDrops, listProducts, type ProductQuery } from "@/lib/data";
import { displayCategoryCopy, displayDropCopy } from "@/lib/store-copy";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Shop" };

type SP = { category?: string; size?: string; sort?: string; stock?: string };

const SORTS: { key: NonNullable<ProductQuery["sort"]>; label: string }[] = [
  { key: "newest", label: "Newest" },
  { key: "price-asc", label: "Price ↑" },
  { key: "price-desc", label: "Price ↓" },
  { key: "name", label: "A–Z" },
];

function href(current: SP, patch: Partial<SP>) {
  const merged = { ...current, ...patch };
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(merged)) if (v) qs.set(k, v);
  const str = qs.toString();
  return str ? `/shop?${str}` : "/shop";
}

const chip = (active: boolean) =>
  `whitespace-nowrap border px-4 py-2 text-[0.65rem] uppercase tracking-[0.22em] transition-colors ${
    active ? "border-bone bg-bone text-ink" : "border-line text-bone/70 hover:border-bone/60 hover:text-bone"
  }`;

export default async function ShopPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const sort = SORTS.find((x) => x.key === sp.sort)?.key ?? "newest";
  const [s, cats, sizes, drops, products] = await Promise.all([
    getSettings(),
    getCategories(),
    getAvailableSizes(),
    listDrops({ published: true }),
    listProducts({
      published: true,
      categorySlug: sp.category,
      size: sp.size,
      inStockOnly: sp.stock === "1",
      sort,
    }),
  ]);
  const publicCategories = cats.map(displayCategoryCopy);
  const publicDrops = drops.map(displayDropCopy);
  const current: SP = { category: sp.category, size: sp.size, sort: sp.sort, stock: sp.stock };
  const filtered = Boolean(sp.category || sp.size || sp.stock);

  return (
    <div className="mx-auto max-w-[1500px] px-5 pb-28 md:px-10">
      <BackToShop />

      <div className="anim-up">
        <p className="label">SHOP ALL</p>
        <h1 className="mt-3 text-4xl font-semibold uppercase tracking-[0.12em] md:text-7xl">Shop</h1>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[0.65rem] uppercase tracking-[0.22em]">
          <Link href="/categories" className="text-bone/70 underline-offset-8 hover:text-bone hover:underline">
            Browse categories →
          </Link>
          <Link href="/drops" className="text-bone/70 underline-offset-8 hover:text-bone hover:underline">
            Browse drops →
          </Link>
        </div>
      </div>

      <div className="mt-12 space-y-5 border-y border-line py-6">
        <div className="flex gap-2 overflow-x-auto pb-1">
          <Link href={href(current, { category: undefined })} className={chip(!sp.category)}>All</Link>
          {publicCategories.map((c) => (
            <Link key={c.id} href={href(current, { category: c.slug })} className={chip(sp.category === c.slug)}>
              {c.name}
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          {sizes.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="label mr-2">Size</span>
              {sizes.map((z) => (
                <Link key={z} href={href(current, { size: sp.size === z ? undefined : z })} className={chip(sp.size === z)}>
                  {z}
                </Link>
              ))}
            </div>
          )}
          <Link href={href(current, { stock: sp.stock === "1" ? undefined : "1" })} className={chip(sp.stock === "1")}>
            In stock only
          </Link>
          <div className="flex flex-wrap items-center gap-2 md:ml-auto">
            <span className="label mr-2">Sort</span>
            {SORTS.map((o) => (
              <Link key={o.key} href={href(current, { sort: o.key === "newest" ? undefined : o.key })} className={chip(sort === o.key)}>
                {o.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="label">{products.length} {products.length === 1 ? "product" : "products"}</p>
        {publicDrops.length > 0 && (
          <p className="flex flex-wrap items-center gap-3 text-[0.62rem] uppercase tracking-[0.2em] text-concrete">
            <span className="label">Drops</span>
            {publicDrops.slice(0, 3).map((d) => (
              <Link key={d.id} href={`/drops/${d.slug}`} className="border border-line px-3 py-1.5 hover:border-bone hover:text-bone">
                {d.name}
              </Link>
            ))}
          </p>
        )}
      </div>

      {products.length === 0 ? (
        <div className="py-24 text-center md:py-32">
          <p className="text-xl uppercase tracking-[0.2em]">
            {filtered ? "No products match these filters" : "No products are currently listed"}
          </p>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-concrete">
            {filtered
              ? "Adjust or clear the selected filters to explore other products."
              : "Browse categories to explore the products available in the store."}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {filtered && (
              <Link href="/shop" className="btn-ghost">
                Clear filters
              </Link>
            )}
            {!filtered && publicCategories.length > 0 && (
              <Link href="/categories" className="btn-ghost">
                Browse categories
              </Link>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-3 xl:grid-cols-4 lg:gap-x-6">
          {products.map((p, i) => (
            <Reveal key={p.id} delay={(i % 4) * 80}>
              <ProductCard product={p} currency={s.currency} />
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
