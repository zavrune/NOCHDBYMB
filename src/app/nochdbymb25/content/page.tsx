import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getSettings, listProducts } from "@/lib/data";
import { ADMIN_PATH } from "@/lib/format";
import { PageTitle, Panel, TextArea, TextInput, Toggle } from "@/components/admin/ui";
import ActionForm from "@/components/admin/ActionForm";
import ImageField from "@/components/admin/ImageField";
import { saveSettingsAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function ContentPage() {
  await requireAdmin();
  const [s, featured] = await Promise.all([getSettings(), listProducts({ featured: true })]);

  return (
    <div className="max-w-4xl space-y-6">
      <PageTitle title="Website content" />
      <p className="text-sm text-concrete">Every section saves independently and goes live immediately.</p>

      <Panel title="Announcement banner" description="A thin banner shown above the navigation on every page.">
        <ActionForm action={saveSettingsAction}>
          <div className="space-y-5">
            <Toggle label="Show announcement banner" name="announcement_enabled" checked={s.announcement_enabled === "true"} />
            <TextInput label="Banner text" name="announcement_text" defaultValue={s.announcement_text} placeholder="e.g. Drop 01 — delivery to all 58 wilayas" />
          </div>
        </ActionForm>
      </Panel>

      <Panel title="Homepage — hero">
        <ActionForm action={saveSettingsAction}>
          <div className="space-y-5">
            <TextInput label="Headline / brand statement" name="hero_headline" defaultValue={s.hero_headline} />
            <TextInput label="Sub text" name="hero_subtext" defaultValue={s.hero_subtext} />
            <TextInput label="Button label" name="hero_cta" defaultValue={s.hero_cta} />
            <ImageField name="hero_image" label="Hero image" defaultValue={s.hero_image} />
          </div>
        </ActionForm>
      </Panel>

      <Panel title="Homepage — story preview & editorial">
        <ActionForm action={saveSettingsAction}>
          <div className="space-y-5">
            <TextInput label="Story title" name="story_preview_title" defaultValue={s.story_preview_title} />
            <TextArea label="Story text" name="story_preview_text" defaultValue={s.story_preview_text} rows={4} />
            <ImageField name="story_preview_image" label="Story image" defaultValue={s.story_preview_image} />
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <ImageField name="editorial_image_1" label="Editorial image 1" defaultValue={s.editorial_image_1} />
                <TextInput label="Caption 1" name="editorial_caption_1" defaultValue={s.editorial_caption_1} />
              </div>
              <div className="space-y-4">
                <ImageField name="editorial_image_2" label="Editorial image 2" defaultValue={s.editorial_image_2} />
                <TextInput label="Caption 2" name="editorial_caption_2" defaultValue={s.editorial_caption_2} />
              </div>
            </div>
            <TextInput label="Newsletter title" name="newsletter_title" defaultValue={s.newsletter_title} />
            <TextInput label="Newsletter text" name="newsletter_text" defaultValue={s.newsletter_text} />
          </div>
        </ActionForm>
      </Panel>

      <Panel title="Featured products" description="Featured products appear in the homepage ‘Featured’ section (first 4, newest first).">
        {featured.length ? (
          <ul className="space-y-1 text-sm">
            {featured.map((p) => (
              <li key={p.id}>★ <Link href={`${ADMIN_PATH}/products/${p.id}`} className="underline underline-offset-4">{p.name}</Link>{!p.published && <span className="text-concrete"> (hidden)</span>}</li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-concrete">No featured products yet.</p>
        )}
        <Link href={`${ADMIN_PATH}/products`} className="inline-block text-xs uppercase tracking-[0.2em] text-concrete hover:text-bone">Manage featured products →</Link>
      </Panel>

      <Panel title="About page">
        <ActionForm action={saveSettingsAction}>
          <div className="space-y-5">
            <TextInput label="Title" name="about_title" defaultValue={s.about_title} />
            <TextArea label="Intro (large text)" name="about_intro" defaultValue={s.about_intro} rows={2} />
            <TextArea label="Brand story" name="about_story" defaultValue={s.about_story} rows={14} hint="Separate paragraphs with a blank line." />
            <TextInput label="Closing statement" name="about_closing" defaultValue={s.about_closing} />
            <div className="grid gap-6 md:grid-cols-2">
              <ImageField name="about_image_1" label="Top image" defaultValue={s.about_image_1} />
              <ImageField name="about_image_2" label="Middle image" defaultValue={s.about_image_2} />
            </div>
          </div>
        </ActionForm>
      </Panel>

      <Panel title="Contact page">
        <ActionForm action={saveSettingsAction}>
          <div className="space-y-5">
            <TextArea label="Intro" name="contact_intro" defaultValue={s.contact_intro} rows={2} />
            <div className="grid gap-5 md:grid-cols-2">
              <TextInput label="Email" name="contact_email" defaultValue={s.contact_email} type="email" />
              <TextInput label="Phone" name="contact_phone" defaultValue={s.contact_phone} />
              <TextInput label="WhatsApp number" name="contact_whatsapp" defaultValue={s.contact_whatsapp} placeholder="+213…" />
              <TextInput label="Location" name="contact_address" defaultValue={s.contact_address} />
              <TextInput label="Opening hours" name="contact_hours" defaultValue={s.contact_hours} />
            </div>
            <div className="grid gap-5 md:grid-cols-3">
              <TextInput label="Instagram URL" name="instagram_url" defaultValue={s.instagram_url} placeholder="https://instagram.com/…" />
              <TextInput label="TikTok URL" name="tiktok_url" defaultValue={s.tiktok_url} placeholder="https://tiktok.com/@…" />
              <TextInput label="Facebook URL" name="facebook_url" defaultValue={s.facebook_url} placeholder="https://facebook.com/…" />
            </div>
          </div>
        </ActionForm>
      </Panel>

      <Panel title="Footer">
        <ActionForm action={saveSettingsAction}>
          <div className="space-y-5">
            <TextArea label="Footer text" name="footer_text" defaultValue={s.footer_text} rows={2} />
            <TextInput label="Copyright line" name="footer_copyright" defaultValue={s.footer_copyright} />
          </div>
        </ActionForm>
      </Panel>
    </div>
  );
}
