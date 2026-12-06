import type { ReactNode } from "react";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import RouteProgress from "@/components/site/RouteProgress";
import { getSettings } from "@/lib/data";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const s = await getSettings();
  const announcement = s.announcement_enabled === "true" && s.announcement_text.trim() ? s.announcement_text : null;
  return (
    <>
      <RouteProgress />
      <Header brandName={s.brand_name} logoUrl={s.logo_url} announcement={announcement} />
      <main>{children}</main>
      <Footer s={s} />
    </>
  );
}
