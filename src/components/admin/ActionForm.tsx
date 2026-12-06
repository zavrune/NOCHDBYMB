"use client";

import { useActionState, type ReactNode } from "react";
import type { FormState } from "@/app/nochdbymb25/actions";

export default function ActionForm({
  action,
  children,
  submitLabel = "Save changes",
  className = "",
  inline = false,
  resetOnSuccess = false,
}: {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  children: ReactNode;
  submitLabel?: string;
  className?: string;
  inline?: boolean;
  resetOnSuccess?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, {} as FormState);
  return (
    <form
      action={formAction}
      className={className}
      key={resetOnSuccess && state.ok ? "ok" : "form"}
    >
      {children}
      <div className={`${inline ? "inline-flex" : "mt-6 flex"} flex-wrap items-center gap-4`}>
        <button
          type="submit"
          disabled={pending}
          className="bg-bone px-6 py-3 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-ink transition-opacity hover:opacity-80 disabled:opacity-40"
        >
          {pending ? "Saving…" : submitLabel}
        </button>
        {state.error && <p role="alert" className="text-sm text-[#e08b80]">{state.error}</p>}
        {state.ok && state.message && <p role="status" className="text-sm text-[#9fc79a]">{state.message}</p>}
      </div>
    </form>
  );
}
