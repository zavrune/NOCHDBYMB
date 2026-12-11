import type { ReactNode } from "react";

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-2 block text-[0.68rem] uppercase tracking-[0.2em] text-concrete">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-xs text-concrete/80">{hint}</span>}
    </label>
  );
}

export function TextInput({ label, name, defaultValue, hint, type = "text", placeholder }: {
  label: string; name: string; defaultValue?: string; hint?: string; type?: string; placeholder?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      <input className="field" name={name} type={type} defaultValue={defaultValue} placeholder={placeholder} />
    </Field>
  );
}

export function TextArea({ label, name, defaultValue, rows = 4, hint }: {
  label: string; name: string; defaultValue?: string; rows?: number; hint?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      <textarea className="field leading-relaxed" name={name} rows={rows} defaultValue={defaultValue} />
    </Field>
  );
}

export function Toggle({ label, name, checked, hint }: { label: string; name: string; checked: boolean; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input type="hidden" name={name} value="false" />
      <input type="checkbox" name={name} value="true" defaultChecked={checked} className="mt-1 h-4 w-4 accent-bone" />
      <span>
        <span className="block text-sm">{label}</span>
        {hint && <span className="block text-xs text-concrete">{hint}</span>}
      </span>
    </label>
  );
}

export function Panel({ title, children, description }: { title: string; children: ReactNode; description?: string }) {
  return (
    <section className="border border-line bg-panel p-6 md:p-8">
      <h2 className="text-sm font-semibold uppercase tracking-[0.22em]">{title}</h2>
      {description && <p className="mt-2 max-w-xl text-xs leading-relaxed text-concrete">{description}</p>}
      <div className="mt-6 space-y-5">{children}</div>
    </section>
  );
}

export function PageTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-2xl font-semibold uppercase tracking-[0.18em]">{title}</h1>
      {children}
    </div>
  );
}

export const STATUS_STYLES: Record<string, string> = {
  new: "border-status-new text-status-new",
  confirmed: "border-status-confirmed text-status-confirmed",
  shipped: "border-status-shipped text-status-shipped",
  completed: "border-status-completed text-status-completed",
  cancelled: "border-status-cancelled text-status-cancelled",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-block border px-2.5 py-1 text-[0.6rem] uppercase tracking-[0.2em] ${STATUS_STYLES[status] ?? "border-line"}`}>
      {status}
    </span>
  );
}
