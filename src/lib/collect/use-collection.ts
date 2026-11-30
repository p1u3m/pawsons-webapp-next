"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/auth/use-auth";
import { createClient } from "@/lib/supabase/client";
import { useCollect } from "@/components/collect/collect-provider";
import { buildSlots, type Slot } from "./types";

type Status = "loading" | "guest" | "ready" | "error";

/** The signed-in member's collection. Guests get no data and never trigger the sync RPC. */
export function useCollection(): {
  status: Status;
  slots: Map<string, Slot[]>;
  refresh: () => void;
} {
  const supabase = useMemo(() => createClient(), []);
  const { user, loading } = useAuth();
  const userId = user?.id;
  const { version } = useCollect();
  const [tick, setTick] = useState(0);
  const [loaded, setLoaded] = useState<{
    key: string;
    status: "ready" | "error";
    slots: Map<string, Slot[]>;
  } | null>(null);
  const key = `${userId ?? ""}:${tick}:${version}`;

  useEffect(() => {
    if (loading || !userId || !supabase) return;
    let live = true;
    Promise.all([supabase.from("collectibles").select("*"), supabase.rpc("collect_sync")]).then(
      ([catalog, progress]) => {
        if (!live) return;
        if (catalog.error || progress.error) {
          setLoaded({ key, status: "error", slots: new Map() });
          return;
        }
        setLoaded({
          key,
          status: "ready",
          slots: buildSlots(catalog.data ?? [], progress.data ?? []),
        });
      },
      () => {
        if (live) setLoaded({ key, status: "error", slots: new Map() });
      },
    );
    return () => {
      live = false;
    };
  }, [supabase, loading, userId, key]);

  const refresh = useCallback(() => setTick((t) => t + 1), []);

  if (!supabase || (!loading && !userId)) return { status: "guest", slots: new Map(), refresh };
  if (loading || !userId) return { status: "loading", slots: new Map(), refresh };
  if (loaded && loaded.key.startsWith(`${userId}:`)) {
    return { status: loaded.status, slots: loaded.slots, refresh };
  }
  return { status: "loading", slots: new Map(), refresh };
}
