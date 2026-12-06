import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import AdminNav from "@/components/admin/AdminNav";
import { getAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { logoutAction } from "./actions";
import LoginForm from "./LoginForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Private",
  robots: { index: false, follow: false, nocache: true, noarchive: true },
};

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const admin = await getAdmin();

  if (!admin) {
    return (
      <div className="grid min-h-screen place-items-center px-6">
        <div className="w-full max-w-sm">
          <p className="text-center text-2xl font-semibold tracking-[0.4em]">NØCHD™</p>
          <p className="label mb-10 mt-3 text-center">Private access</p>
          <div className="border border-line bg-panel p-8">
            <LoginForm />
          </div>
        </div>
      </div>
    );
  }

  const s = await getSettings();
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="border-b border-line bg-panel lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-5 py-5 lg:block lg:px-6 lg:py-8">
          <div>
            <p className="text-lg font-semibold tracking-[0.3em]">{s.brand_name}</p>
            <p className="label mt-1">Dashboard</p>
          </div>
          <div className="flex items-center gap-4 lg:mt-8 lg:flex-col lg:items-start lg:gap-3">
            <Link href="/" target="_blank" className="text-[0.65rem] uppercase tracking-[0.2em] text-concrete hover:text-bone">
              View site ↗
            </Link>
          </div>
        </div>
        <div className="px-2 pb-3 lg:px-3">
          <AdminNav />
        </div>
        <div className="hidden px-6 lg:absolute lg:bottom-8 lg:block">
          <p className="mb-3 text-xs text-concrete">Signed in as {admin.username}</p>
          <form action={logoutAction}>
            <button className="border border-line px-4 py-2.5 text-[0.65rem] uppercase tracking-[0.22em] hover:border-bone">Log out</button>
          </form>
        </div>
      </aside>
      <div className="min-w-0 px-4 py-8 md:px-10 md:py-12">
        {children}
        <div className="mt-14 border-t border-line pt-6 lg:hidden">
          <form action={logoutAction}>
            <button className="border border-line px-4 py-2.5 text-[0.65rem] uppercase tracking-[0.22em] hover:border-bone">
              Log out ({admin.username})
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
