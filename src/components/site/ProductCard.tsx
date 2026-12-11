import Link from "next/link";
import type { ProductFull } from "@/lib/data";
import { formatMoney } from "@/lib/format";
import { displayProductCopy } from "@/lib/store-copy";

export default function ProductCard({ product: sourceProduct, currency }: { product: ProductFull; currency: string }) {
  const product = displayProductCopy(sourceProduct);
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
            className={`absolute inset-0 h-full w-full object-cover transition-all duration-[1200ms] ease-out group-hover:scale-105 ${
              second ? "group-hover:opacity-0" : ""
            } ${!product.inStock ? "opacity-50" : ""}`}
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center text-[0.65rem] uppercase tracking-[0.3em] text-concrete">
            No image
          </div>
        )}
        {second && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={second}
            alt=""
            loading="lazy"
            className="absolute inset-0 h-full w-full scale-105 object-cover opacity-0 transition-all duration-[1200ms] ease-out group-hover:scale-100 group-hover:opacity-100"
          />
        )}
        {!product.inStock && (
          <span className="absolute left-3 top-3 border border-bone/60 bg-ink/80 px-3 py-1.5 text-[0.6rem] uppercase tracking-[0.25em]">
            Sold out
          </span>
        )}
        {product.inStock && product.totalStock <= 5 && (
          <span className="absolute left-3 top-3 bg-bone px-3 py-1.5 text-[0.6rem] font-semibold uppercase tracking-[0.25em] text-ink">
            Last pieces
          </span>
        )}
      </div>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="truncate text-[0.8rem] font-medium uppercase tracking-[0.18em]">{product.name}</h3>
          {product.categoryName && (
            <p className="mt-1.5 text-[0.65rem] uppercase tracking-[0.2em] text-concrete">
              {product.categoryName}
            </p>
          )}
        </div>
        <p className="shrink-0 text-[0.8rem] tracking-[0.1em]">{formatMoney(product.price, currency)}</p>
      </div>
      {product.sizes.length > 0 && (
        <p className="mt-2 flex flex-wrap gap-x-2.5 text-[0.62rem] uppercase tracking-[0.18em]">
          {product.sizes.map((s) => (
            <span key={s.size} className={s.stock > 0 ? "text-bone/80" : "text-concrete/50 line-through"}>
              {s.size}
            </span>
          ))}
        </p>
      )}
    </Link>
  );
}
