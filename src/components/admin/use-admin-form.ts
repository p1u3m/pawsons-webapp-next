"use client";

import { useActionState, useTransition, type FormEvent } from "react";
import type { FormState } from "@/lib/admin/form";

/**
 * Runs a form action without React's automatic form reset, so a refused save keeps
 * what the admin typed. Use `onSubmit` on the <form> instead of `action`.
 */
export function useAdminForm(
  run: (prev: FormState, form: FormData) => Promise<FormState>,
  initial: FormState = {},
) {
  const [state, dispatch, running] = useActionState(run, initial);
  const [starting, start] = useTransition();
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    start(() => dispatch(form));
  }
  return { state, onSubmit, pending: running || starting };
}
