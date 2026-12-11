import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[80svh] max-w-[1500px] flex-col justify-center px-5 py-32 md:px-10">
      <p className="label">404 — Page not found</p>
      <h1 className="mt-4 max-w-3xl text-[clamp(2.2rem,6vw,4.5rem)] font-semibold uppercase leading-[0.98] tracking-[0.02em]">
        This piece no longer exists.
      </h1>
      <p className="mt-6 max-w-md text-sm leading-relaxed text-concrete">
        The page you were looking for has moved, sold out, or was never released.
        The collection is still here.
      </p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/shop" className="btn-primary">Back to Shop</Link>
        <Link href="/categories" className="btn-ghost">Categories</Link>
        <Link href="/drops" className="btn-ghost">Drops</Link>
        <Link href="/" className="btn-ghost">Homepage</Link>
      </div>
    </div>
  );
}
