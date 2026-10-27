"use client";

import { useActionState, useState, useTransition, type FormEvent } from "react";
import type { FormState } from "@/lib/admin/form";

/**
 * Runs a form action without React's automatic form reset, so a refused save keeps what the
 * admin typed. Spread `form` on the <form>. "บันทึกแล้ว" goes away as soon as the admin edits
 * again, so it never vouches for changes that were not saved.
 */
export function useAdminForm(
  run: (prev: FormState, form: FormData) => Promise<FormState>,
  initial: FormState = {},
) {
  const [state, dispatch, running] = useActionState(run, initial);
  const [starting, start] = useTransition();
  const [edited, setEdited] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setEdited(false);
    start(() => dispatch(data));
  }

  return {
    state: edited && state.ok ? {} : state,
    pending: running || starting,
    form: { onSubmit, onChange: () => setEdited(true) },
  };
}
