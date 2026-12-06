"use client";

import { useActionState } from "react";
import { loginAction, type FormState } from "./actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(loginAction, {});
  return (
    <form action={action} className="space-y-5" autoComplete="off">
      <div>
        <label htmlFor="u" className="mb-2 block text-[0.68rem] uppercase tracking-[0.2em] text-concrete">Username</label>
        <input id="u" name="username" className="field" autoComplete="username" required maxLength={100} />
      </div>
      <div>
        <label htmlFor="p" className="mb-2 block text-[0.68rem] uppercase tracking-[0.2em] text-concrete">Password</label>
        <input id="p" name="password" type="password" className="field" autoComplete="current-password" required maxLength={200} />
      </div>
      {state.error && <p role="alert" className="text-sm text-[#e08b80]">{state.error}</p>}
      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? "Verifying…" : "Enter"}
      </button>
    </form>
  );
}
