import { requireAdmin } from "@/lib/auth";
import { getSettings, getWilayas } from "@/lib/data";
import { PageTitle, Panel } from "@/components/admin/ui";
import ActionForm from "@/components/admin/ActionForm";
import { saveDeliveryAction, saveWilayaAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function DeliveryPage() {
  await requireAdmin();
  const [rows, s] = await Promise.all([getWilayas(), getSettings()]);

  return (
    <div className="space-y-8">
      <PageTitle title="Delivery" />
      <p className="max-w-2xl text-sm leading-relaxed text-concrete">
        Prices are in {s.currency}. Leave a price empty (or untick “On”) to make that delivery method unavailable for the wilaya — customers
        will not be able to order it. Changes apply instantly to the order form.
      </p>

      <ActionForm action={saveDeliveryAction} submitLabel="Save all delivery prices">
        <div className="overflow-x-auto border border-line">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="sticky top-0 bg-panel text-[0.62rem] uppercase tracking-[0.2em] text-concrete">
              <tr>
                <th className="p-3 font-normal">Code</th>
                <th className="p-3 font-normal">Wilaya</th>
                <th className="p-3 font-normal">Home price</th>
                <th className="p-3 font-normal">Home on</th>
                <th className="p-3 font-normal">Stop desk price</th>
                <th className="p-3 font-normal">Desk on</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((w) => (
                <tr key={w.code} className="hover:bg-bone/5">
                  <td className="p-3 text-concrete">{String(w.code).padStart(2, "0")}</td>
                  <td className="p-2"><input name={`name_${w.code}`} defaultValue={w.name} className="field !py-2" maxLength={80} /></td>
                  <td className="p-2"><input name={`home_${w.code}`} type="number" min={0} defaultValue={w.homePrice ?? ""} placeholder="—" className="field !w-32 !py-2" /></td>
                  <td className="p-3"><input type="checkbox" name={`homeOn_${w.code}`} defaultChecked={w.homeEnabled && w.homePrice !== null} className="h-4 w-4 accent-[#f2f0e8]" aria-label={`Home delivery enabled for ${w.name}`} /></td>
                  <td className="p-2"><input name={`desk_${w.code}`} type="number" min={0} defaultValue={w.deskPrice ?? ""} placeholder="—" className="field !w-32 !py-2" /></td>
                  <td className="p-3"><input type="checkbox" name={`deskOn_${w.code}`} defaultChecked={w.deskEnabled && w.deskPrice !== null} className="h-4 w-4 accent-[#f2f0e8]" aria-label={`Stop desk enabled for ${w.name}`} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ActionForm>

      <Panel title="Add or update a wilaya" description="Enter an existing code to overwrite it, or a new code to add a wilaya. Leave a price empty if unavailable.">
        <ActionForm action={saveWilayaAction} submitLabel="Save wilaya" className="grid gap-4 md:grid-cols-4">
          <input name="code" type="number" min={1} max={999} placeholder="Code" className="field" required />
          <input name="name" placeholder="Name" className="field" required maxLength={80} />
          <input name="home" type="number" min={0} placeholder="Home price" className="field" />
          <input name="desk" type="number" min={0} placeholder="Stop desk price" className="field" />
        </ActionForm>
      </Panel>
    </div>
  );
}
