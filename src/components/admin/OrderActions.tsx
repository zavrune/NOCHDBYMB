import { deleteOrderAction, deleteOrderAndReturnAction, setOrderStatusAction } from "@/app/nochdbymb25/actions";
import ConfirmForm from "./ConfirmForm";

const TRANSITIONS: { status: string; label: string; show: (cur: string) => boolean }[] = [
  { status: "confirmed", label: "Confirm", show: (c) => c === "new" },
  { status: "shipped", label: "Mark shipped", show: (c) => c === "new" || c === "confirmed" },
  { status: "completed", label: "Mark completed", show: (c) => c === "shipped" || c === "confirmed" },
  { status: "cancelled", label: "Cancel", show: (c) => c !== "cancelled" && c !== "completed" },
  { status: "new", label: "Reopen", show: (c) => c === "cancelled" },
];

export default function OrderActions({ id, status, redirectAfterDelete = false, big = false }: {
  id: number;
  status: string;
  redirectAfterDelete?: boolean;
  big?: boolean;
}) {
  const pad = big ? "px-5 py-3" : "px-3 py-1.5";
  return (
    <div className="flex flex-wrap items-center gap-2">
      {TRANSITIONS.filter((t) => t.show(status)).map((t) =>
        t.status === "cancelled" ? (
          <ConfirmForm key={t.status} action={setOrderStatusAction.bind(null, id, t.status)} message="Cancel this order? Reserved stock will be released.">
            <button className={`border border-[#c4574a]/60 text-[0.62rem] uppercase tracking-[0.18em] text-[#e08b80] hover:bg-[#c4574a]/15 ${pad}`}>{t.label}</button>
          </ConfirmForm>
        ) : (
          <form key={t.status} action={setOrderStatusAction.bind(null, id, t.status)}>
            <button className={`border border-line text-[0.62rem] uppercase tracking-[0.18em] hover:border-bone hover:bg-bone/10 ${pad}`}>{t.label}</button>
          </form>
        ),
      )}
      <ConfirmForm
        action={(redirectAfterDelete ? deleteOrderAndReturnAction : deleteOrderAction).bind(null, id)}
        message="Permanently delete this order? This cannot be undone."
      >
        <button className={`text-[0.62rem] uppercase tracking-[0.18em] text-concrete hover:text-[#e08b80] ${pad}`}>Delete</button>
      </ConfirmForm>
    </div>
  );
}
