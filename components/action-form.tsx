"use client";
import { startTransition, useActionState } from "react";
import type { FormState } from "@/app/actions";

/** A form that runs a server action and shows its answer. */
export function ActionForm({ action, submit, children }: {
  action: (state: FormState, form: FormData) => Promise<FormState>; submit: string; children: React.ReactNode;
}) {
  const [state, run, busy] = useActionState(action, {});
  return (
    <form className="form" action={run} onSubmit={(e) => {
      // Submitting this way keeps what was typed if the answer is an error.
      e.preventDefault();
      const data = new FormData(e.currentTarget);
      startTransition(() => run(data));
    }}>
      {children}
      {state.error && <p className="notice bad" role="alert">{state.error}</p>}
      {state.done && <p className="notice" role="status">{state.done}</p>}
      <div><button className="button wide" disabled={busy}>{busy ? "One moment…" : submit}</button></div>
    </form>
  );
}
