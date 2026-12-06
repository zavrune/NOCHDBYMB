"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/categories", label: "Categories" },
  { href: "/drops", label: "Drops" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

/** A nav item is active for its own section and its sub-routes only (never for "/"). */
function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Header({
  brandName,
  logoUrl,
  announcement,
}: {
  brandName: string;
  logoUrl: string;
  announcement: string | null;
}) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const solid = scrolled || open || pathname !== "/";

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {announcement && (
        <div className="bg-bone px-4 py-2 text-center text-[0.65rem] font-semibold uppercase tracking-[0.25em] text-ink">
          {announcement}
        </div>
      )}
      <div
        className={`flex items-center justify-between px-5 py-5 transition-all duration-500 md:px-10 ${
          solid ? "border-b border-line bg-ink/90 backdrop-blur-md" : "bg-gradient-to-b from-black/60 to-transparent"
        }`}
      >
        <Link
          href="/"
          onClick={() => setOpen(false)}
          aria-label={`${brandName} — home`}
          className="relative z-50"
        >
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt={brandName} className="h-7 w-auto md:h-8" />
          ) : (
            <span className="text-lg font-semibold tracking-[0.35em] md:text-xl">{brandName}</span>
          )}
        </Link>

        <nav className="hidden items-center gap-8 lg:gap-10 md:flex" aria-label="Main">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(pathname, l.href) ? "page" : undefined}
              className={`group relative text-[0.72rem] uppercase tracking-[0.28em] transition-colors ${
                isActive(pathname, l.href) ? "text-bone" : "text-bone/70 hover:text-bone"
              }`}
            >
              {l.label}
              <span
                className={`absolute -bottom-1.5 left-0 h-px bg-bone transition-all duration-500 ${
                  isActive(pathname, l.href) ? "w-full" : "w-0 group-hover:w-full"
                }`}
              />
            </Link>
          ))}
        </nav>

        <button
          type="button"
          className="relative z-50 flex h-10 w-10 flex-col items-end justify-center gap-[7px] md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          <span className={`h-px w-7 bg-bone transition-transform duration-300 ${open ? "translate-y-[4px] rotate-45" : ""}`} />
          <span className={`h-px bg-bone transition-all duration-300 ${open ? "w-7 -translate-y-[4px] -rotate-45" : "w-4"}`} />
        </button>
      </div>

      <div
        className={`fixed inset-0 z-40 flex flex-col justify-center overflow-y-auto bg-ink px-8 py-24 transition-all duration-500 md:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <nav className="flex flex-col gap-7" aria-label="Mobile">
          {LINKS.map((l, i) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              style={{ transitionDelay: open ? `${120 + i * 70}ms` : "0ms" }}
              className={`text-[clamp(2rem,9vw,2.6rem)] font-semibold uppercase tracking-[0.12em] transition-all duration-700 ${
                open ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <p className="label mt-14 max-w-xs leading-relaxed">Some parts of us only exist after dark.</p>
      </div>
    </header>
  );
}
