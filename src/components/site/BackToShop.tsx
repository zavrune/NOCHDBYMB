import Link from "next/link";

/**
 * Shared top-of-page link back to the full catalogue.
 * Provides vertical clearance below the fixed site header (including room for
 * the optional announcement bar) before the page's main content. Render it as
 * the first child of a storefront container, or pass the container classes via
 * `className` on full-bleed pages.
 */
export default function BackToShop({ className = "" }: { className?: string }) {
  return (
    <div className={`pt-32 pb-8 md:pt-36 md:pb-10 ${className}`.trim()}>
      <Link
        href="/shop"
        className="btn-ghost min-h-11 !px-5 !py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bone"
      >
        ← Back to Shop
      </Link>
    </div>
  );
}
