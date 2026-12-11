import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { getSettings } from "@/lib/data";
import "./globals.css";

export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  themeColor: "#FBFAF8",
  colorScheme: "light",
};

export async function generateMetadata(): Promise<Metadata> {
  let s;
  try {
    s = await getSettings();
  } catch {
    return { title: "NØCHD™" };
  }
  return {
    title: { default: s.seo_title, template: `%s — ${s.brand_name}` },
    description: s.seo_description,
    openGraph: {
      title: s.seo_title,
      description: s.seo_description,
      siteName: s.brand_name,
      type: "website",
      images: s.hero_image ? [s.hero_image] : undefined,
    },
    icons: s.favicon_url ? { icon: s.favicon_url } : undefined,
  };
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-ink text-bone antialiased">{children}</body>
    </html>
  );
}
