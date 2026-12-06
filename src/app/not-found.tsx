import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-screen max-w-[1500px] flex-col justify-center px-5 py-32 md:px-10">
      <p className="label">404 — Not found</p>
      <h1 className="mt-4 max-w-3xl text-[clamp(2rem,5vw,3.5rem)] font-semibold uppercase leading-[1] tracking-[0.02em]">
        Nothing exists at this address.
      </h1>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/" className="btn-primary">Homepage</Link>
        <Link href="/shop" className="btn-ghost">Shop</Link>
      </div>
    </div>
  );
}
