"use client";

import { useEffect } from "react";
import { useCollect } from "./collect-provider";

const READ_MS = 4000;

/** Counts a post as read once the page has been visible for 4 s. Renders nothing. */
export function ReadTracker({ contentId }: { contentId: number }) {
  const { record } = useCollect();

  useEffect(() => {
    let left = READ_MS;
    let startedAt = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    function run() {
      startedAt = Date.now();
      timer = setTimeout(() => {
        document.removeEventListener("visibilitychange", onChange);
        void record("read", { contentId });
      }, left);
    }
    function onChange() {
      if (document.visibilityState === "visible") {
        if (timer === undefined) run();
      } else if (timer !== undefined) {
        clearTimeout(timer);
        timer = undefined;
        left -= Date.now() - startedAt;
      }
    }
    document.addEventListener("visibilitychange", onChange);
    if (document.visibilityState === "visible") run();
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onChange);
    };
  }, [record, contentId]);

  return null;
}
