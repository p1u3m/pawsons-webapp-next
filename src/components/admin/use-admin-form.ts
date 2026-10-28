"use client";

import { useActionState, useEffect, useState, useTransition, type FormEvent } from "react";
import type { FormState } from "@/lib/admin/form";

const LEAVE_MESSAGE = "มีการแก้ไขที่ยังไม่ได้บันทึก ออกจากหน้านี้เลยไหม";

/**
 * Runs a form action without React's automatic form reset, so a refused save keeps what the
 * admin typed. Spread `form` on the <form>. "บันทึกแล้ว" goes away as soon as the admin edits
 * again, so it never vouches for changes that were not saved. With `guardLeave`, leaving the
 * page with unsaved changes (a link, reload or closing the tab) asks first.
 */
export function useAdminForm(
  run: (prev: FormState, form: FormData) => Promise<FormState>,
  initial: FormState = {},
  { guardLeave = false }: { guardLeave?: boolean } = {},
) {
  const [state, dispatch, running] = useActionState(run, initial);
  const [starting, start] = useTransition();
  // Edited since the last result (hides "บันทึกแล้ว").
  const [edited, setEdited] = useState(false);
  // Edited since the last successful save (guards leaving).
  const [unsaved, setUnsaved] = useState(false);

  useEffect(() => {
    if (state.ok) setUnsaved(false);
  }, [state]);

  useLeaveGuard(guardLeave && unsaved);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setEdited(false);
    start(() => dispatch(data));
  }
  /** For changes no input event reports (an uploaded or removed picture). */
  function markChanged() {
    setEdited(true);
    setUnsaved(true);
  }

  return {
    state: edited && state.ok ? {} : state,
    pending: running || starting,
    form: { onSubmit, onChange: markChanged },
    markChanged,
  };
}

/**
 * While `active`, asks before the page is left: links inside the app (caught before Next's
 * router sees the click) and reloads or closing the tab (the browser's own prompt).
 */
function useLeaveGuard(active: boolean) {
  useEffect(() => {
    if (!active) return;
    function onBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }
    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement)) return;
      if (link.target === "_blank" || link.hasAttribute("download")) return;
      if (!window.confirm(LEAVE_MESSAGE)) {
        event.preventDefault();
        event.stopPropagation();
      }
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [active]);
}
