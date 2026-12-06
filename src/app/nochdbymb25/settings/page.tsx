import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { PageTitle, Panel, TextArea, TextInput, Toggle } from "@/components/admin/ui";
import ActionForm from "@/components/admin/ActionForm";
import ImageField from "@/components/admin/ImageField";
import { changeCredentialsAction, saveSettingsAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const admin = await requireAdmin();
  const s = await getSettings();

  return (
    <div className="max-w-4xl space-y-6">
      <PageTitle title="Store settings" />

      <Panel title="Store">
        <ActionForm action={saveSettingsAction}>
          <div className="space-y-5">
            <Toggle label="Store is open for orders" name="store_open" checked={s.store_open === "true"} hint="When off, products stay visible but ORDER NOW is disabled and the order API refuses new orders." />
            <div className="grid gap-5 md:grid-cols-2">
              <TextInput label="Brand name" name="brand_name" defaultValue={s.brand_name} />
              <TextInput label="Currency code" name="currency" defaultValue={s.currency} hint="Displayed next to every price (DZD)." />
              <TextInput label="Category label" name="category_label" defaultValue={s.category_label} />
              <TextInput label="Established" name="established" defaultValue={s.established} />
            </div>
          </div>
        </ActionForm>
      </Panel>

      <Panel title="Logo & favicon" description="Without a logo, the brand name is shown as text.">
        <ActionForm action={saveSettingsAction}>
          <div className="grid gap-6 md:grid-cols-2">
            <ImageField name="logo_url" label="Website logo (PNG with transparency)" defaultValue={s.logo_url} keepFormat />
            <ImageField name="favicon_url" label="Favicon (PNG / ICO)" defaultValue={s.favicon_url} keepFormat />
          </div>
        </ActionForm>
      </Panel>

      <Panel title="SEO">
        <ActionForm action={saveSettingsAction}>
          <div className="space-y-5">
            <TextInput label="Site title" name="seo_title" defaultValue={s.seo_title} />
            <TextArea label="Meta description" name="seo_description" defaultValue={s.seo_description} rows={3} hint="Around 150 characters works best." />
          </div>
        </ActionForm>
      </Panel>

      <Panel title="Social media URLs">
        <ActionForm action={saveSettingsAction}>
          <div className="grid gap-5 md:grid-cols-3">
            <TextInput label="Instagram" name="instagram_url" defaultValue={s.instagram_url} placeholder="https://instagram.com/…" />
            <TextInput label="TikTok" name="tiktok_url" defaultValue={s.tiktok_url} placeholder="https://tiktok.com/@…" />
            <TextInput label="Facebook" name="facebook_url" defaultValue={s.facebook_url} placeholder="https://facebook.com/…" />
          </div>
        </ActionForm>
      </Panel>

      <Panel title="Admin account" description="Passwords are stored as salted scrypt hashes. Changing the password signs out all other sessions.">
        <ActionForm action={changeCredentialsAction} submitLabel="Update account" resetOnSuccess>
          <div className="grid gap-5 md:grid-cols-2">
            <TextInput label="Username" name="username" defaultValue={admin.username} />
            <TextInput label="Current password" name="current" type="password" />
            <TextInput label="New password (min. 10 characters)" name="next" type="password" hint="Leave empty to keep your current password." />
            <TextInput label="Confirm new password" name="confirm" type="password" />
          </div>
        </ActionForm>
      </Panel>
    </div>
  );
}
