import Link from "next/link";
import Reveal from "@/components/site/Reveal";
import NewsletterForm from "@/components/site/NewsletterForm";
import { getCategories, getSettings, listProducts, type ProductFull } from "@/lib/data";
import { formatMoney } from "@/lib/format";
import { displayCategoryCopy, displayProductCopy } from "@/lib/store-copy";

function HomeProductCard({ product, currency }: { product: ProductFull; currency: string }) {
  const [first, second] = product.images;

  return (
    <Link href={`/product/${product.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden bg-panel">
        {first ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={first}
            alt={product.name}
            loading="lazy"
            className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 group-hover:scale-[1.03] ${
              second ? "group-hover:opacity-0" : ""
            }`}
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center text-[0.65rem] uppercase tracking-[0.25em] text-concrete">
            No image
          </div>
        )}
        {second && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={second}
            alt=""
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition-all duration-700 group-hover:scale-[1.03] group-hover:opacity-100"
          />
        )}
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          {product.categoryName && (
            <span className="max-w-[70%] bg-ink/90 px-3 py-2 text-[0.58rem] uppercase tracking-[0.18em] text-bone backdrop-blur-sm">
              {product.categoryName}
            </span>
          )}
          {!product.inStock ? (
            <span className="bg-ink/90 px-3 py-2 text-[0.58rem] uppercase tracking-[0.18em] text-bone backdrop-blur-sm">
              Sold out
            </span>
          ) : product.totalStock <= 5 ? (
            <span className="bg-bone px-3 py-2 text-[0.58rem] font-semibold uppercase tracking-[0.18em] text-ink">
              Last pieces
            </span>
          ) : null}
        </div>
      </div>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="truncate text-[0.8rem] font-medium uppercase tracking-[0.13em]">{product.name}</h3>
          {product.categoryName && <p className="mt-1.5 text-[0.62rem] uppercase tracking-[0.18em] text-concrete">{product.categoryName}</p>}
        </div>
        <p className="shrink-0 text-[0.78rem] tracking-[0.04em]">{formatMoney(product.price, currency)}</p>
      </div>
      {product.sizes.length > 0 && (
        <p className="mt-2 flex flex-wrap gap-x-2.5 text-[0.6rem] uppercase tracking-[0.16em]">
          {product.sizes.map((size) => (
            <span key={size.size} className={size.stock > 0 ? "text-bone/75" : "text-concrete/55 line-through"}>
              {size.size}
            </span>
          ))}
        </p>
      )}
    </Link>
  );
}

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [s, featured, newest, all, cats] = await Promise.all([
    getSettings(),
    listProducts({ published: true, featured: true, limit: 4 }),
    listProducts({ published: true, sort: "newest", limit: 4 }),
    listProducts({ published: true, limit: 1 }),
    getCategories(),
  ]);
  const hasProducts = all.length > 0;
  const publicFeatured = featured.map(displayProductCopy);
  const publicNewest = newest.map(displayProductCopy);
  const publicCategories = cats.map(displayCategoryCopy);
  const heroProduct = [...publicFeatured, ...publicNewest].find((product) => Boolean(product.images[0])) ?? null;
  const heroCategory = publicCategories.find((category) => Boolean(category.imageUrl)) ?? null;
  const heroImage = heroProduct?.images[0] ?? heroCategory?.imageUrl ?? null;
  const heroHref = heroProduct
    ? `/product/${heroProduct.slug}`
    : heroCategory
      ? `/categories/${heroCategory.slug}`
      : null;

  return (
    <>
      <section className="border-b border-line px-5 pb-14 pt-28 md:px-10 md:pb-20 md:pt-36">
        <div className={`mx-auto grid max-w-[1500px] gap-8 md:items-center md:gap-14 ${heroImage ? "md:grid-cols-[0.82fr_1.18fr]" : ""}`}>
          <div className="max-w-2xl py-4 md:py-12">
            <p className="label">5HIFT</p>
            <h1 className="mt-6 max-w-3xl text-[clamp(2.8rem,7vw,6.25rem)] font-semibold leading-[0.94] tracking-[-0.055em]">
              Shop the 5HIFT catalogue.
            </h1>
            <p className="mt-6 max-w-lg text-[0.98rem] leading-[1.8] text-concrete md:text-lg">
              Discover featured pieces, new arrivals and categories from across the store.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/shop" className="btn-primary">Shop all</Link>
              <Link href="#categories" className="btn-ghost">Browse categories</Link>
            </div>
          </div>

          {heroImage && heroHref && (
            <Link
              href={heroHref}
              aria-label={heroProduct ? `Shop ${heroProduct.name}` : `Browse ${heroCategory?.name ?? "category"}`}
              className="group relative block aspect-[4/5] max-h-[760px] overflow-hidden bg-panel md:aspect-[5/4]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={heroImage}
                alt={heroProduct?.name ?? heroCategory?.name ?? ""}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 group-hover:scale-[1.025]"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-5 bg-gradient-to-t from-ink/95 via-ink/75 to-transparent px-5 pb-5 pt-20 md:px-7 md:pb-7">
                <div className="min-w-0">
                  <p className="label">{heroProduct ? "Featured piece" : "Shop category"}</p>
                  <p className="mt-2 truncate text-sm font-semibold uppercase tracking-[0.12em] md:text-base">
                    {heroProduct?.name ?? heroCategory?.name}
                  </p>
                  {heroProduct?.categoryName && <p className="mt-1 text-xs text-concrete">{heroProduct.categoryName}</p>}
                </div>
                {heroProduct && <p className="shrink-0 text-sm font-medium">{formatMoney(heroProduct.price, s.currency)}</p>}
              </div>
            </Link>
          )}
        </div>
      </section>

      {publicCategories.length > 0 && (
        <section id="categories" className="mx-auto max-w-[1500px] px-5 py-16 md:px-10 md:py-24">
          <Reveal>
            <div className="mb-8 flex items-end justify-between gap-6 md:mb-10">
              <div>
                <p className="label">Explore the store</p>
                <h2 className="mt-3 text-2xl font-semibold tracking-[-0.035em] md:text-4xl">Shop by category</h2>
              </div>
              <Link href="/categories" className="shrink-0 text-[0.68rem] uppercase tracking-[0.2em] text-concrete underline-offset-4 hover:text-bone hover:underline">
                All categories <span aria-hidden>↗</span>
              </Link>
            </div>
          </Reveal>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-5 lg:grid-cols-5">
            {publicCategories.map((category, i) => (
              <Reveal key={category.id} delay={i * 50}>
                <Link href={`/categories/${category.slug}`} className="group block">
                  <div className="relative aspect-[4/5] overflow-hidden bg-panel">
                    {category.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={category.imageUrl}
                        alt={category.name}
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="absolute inset-0 grid place-items-center px-4 text-center">
                        <span className="text-[clamp(1rem,2vw,1.6rem)] font-medium uppercase tracking-[0.08em] text-bone/30">{category.name}</span>
                      </div>
                    )}
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-ink/95 via-ink/65 to-transparent px-4 pb-4 pt-14">
                      <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-bone md:text-base">{category.name}</h3>
                      <span className="text-lg text-bone transition-transform duration-300 group-hover:translate-x-1" aria-hidden>↗</span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {publicFeatured.length > 0 && (
        <section className="border-y border-line bg-panel/55">
          <div className="mx-auto max-w-[1500px] px-5 py-16 md:px-10 md:py-24">
            <Reveal>
              <div className="mb-9 flex items-end justify-between gap-6 md:mb-12">
                <div>
                  <p className="label">The selection</p>
                  <h2 className="mt-3 text-2xl font-semibold tracking-[-0.035em] md:text-4xl">Featured products</h2>
                </div>
                <Link href="/shop" className="shrink-0 text-[0.68rem] uppercase tracking-[0.2em] text-concrete underline-offset-4 hover:text-bone hover:underline">
                  View all <span aria-hidden>↗</span>
                </Link>
              </div>
            </Reveal>
            <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 md:grid-cols-3 md:gap-y-12 lg:grid-cols-4 lg:gap-x-6">
              {publicFeatured.map((product, i) => (
                <Reveal key={product.id} delay={i * 60}>
                  <HomeProductCard product={product} currency={s.currency} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {!hasProducts && (
        <section className="mx-auto max-w-[1500px] px-5 py-20 text-center md:px-10 md:py-28">
          <p className="label">Store catalogue</p>
          <h2 className="mt-4 text-3xl font-semibold tracking-[-0.035em] md:text-5xl">New products will appear here.</h2>
          <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-concrete">
            Browse the available categories or check back when new items are listed.
          </p>
          {publicCategories.length > 0 && <Link href="#categories" className="btn-ghost mt-8">Browse categories</Link>}
        </section>
      )}

      {publicNewest.length > 0 && (
        <section className="mx-auto max-w-[1500px] px-5 py-16 md:px-10 md:py-24">
          <Reveal>
            <div className="mb-9 flex items-end justify-between gap-6 md:mb-12">
              <div>
                <p className="label">Recently added</p>
                <h2 className="mt-3 text-2xl font-semibold tracking-[-0.035em] md:text-4xl">New arrivals</h2>
              </div>
              <Link href="/shop?sort=newest" className="shrink-0 text-[0.68rem] uppercase tracking-[0.2em] text-concrete underline-offset-4 hover:text-bone hover:underline">
                Shop all <span aria-hidden>↗</span>
              </Link>
            </div>
          </Reveal>
          <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 md:grid-cols-3 md:gap-y-12 lg:grid-cols-4 lg:gap-x-6">
            {publicNewest.map((product, i) => (
              <Reveal key={product.id} delay={i * 60}>
                <HomeProductCard product={product} currency={s.currency} />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      <section className="border-t border-line bg-panel/55 px-5 py-16 text-center md:px-10 md:py-24">
        <Reveal>
          <p className="label">Store updates</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-[-0.035em] md:text-5xl">Stay up to date.</h2>
          <p className="mx-auto mb-8 mt-4 max-w-md text-sm leading-relaxed text-concrete">
            Get updates on new arrivals and store news.
          </p>
          <NewsletterForm />
        </Reveal>
      </section>
    </>
  );
}
