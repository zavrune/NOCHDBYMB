"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ADMIN_PATH } from "@/lib/format";

const ITEMS = [
  { href: ADMIN_PATH, label: "Overview", exact: true },
  { href: `${ADMIN_PATH}/orders`, label: "Orders" },
  { href: `${ADMIN_PATH}/products`, label: "Products" },
  { href: `${ADMIN_PATH}/categories`, label: "Categories" },
  { href: `${ADMIN_PATH}/drops`, label: "Drops" },
  { href: `${ADMIN_PATH}/delivery`, label: "Delivery" },
  { href: `${ADMIN_PATH}/content`, label: "Content" },
  { href: `${ADMIN_PATH}/settings`, label: "Settings" },
];

export default function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto lg:flex-col" aria-label="Admin">
      {ITEMS.map((i) => {
        const active = i.exact ? pathname === i.href : pathname.startsWith(i.href);
        return (
          <Link
            key={i.href}
            href={i.href}
            className={`whitespace-nowrap px-4 py-3 text-[0.72rem] uppercase tracking-[0.22em] transition-colors ${
              active ? "bg-bone text-ink" : "text-bone/70 hover:bg-bone/10 hover:text-bone"
            }`}
          >
            {i.label}
          </Link>
        );
      })}
    </nav>
  );
}
