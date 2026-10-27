"use client";

import { useEffect, useMemo, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";

/** Who is signed in, read in the browser so public pages stay static. */
export function useAuth() {
  const supabase = useMemo(() => createClient(), []);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    let live = true;
    supabase.auth.getUser().then(({ data }) => {
      if (!live) return;
      setUser(data.user ?? null);
      setLoading(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => {
      live = false;
      data.subscription.unsubscribe();
    };
  }, [supabase]);

  // Only to show the way into /admin: the proxy, the pages and the database decide who gets in.
  const userId = user?.id;
  useEffect(() => {
    if (!supabase || !userId) {
      setIsAdmin(false);
      return;
    }
    let live = true;
    supabase
      .from("profiles")
      .select("role")
      .eq("id", userId)
      .maybeSingle()
      .then(({ data }) => {
        if (live) setIsAdmin(data?.role === "admin");
      });
    return () => {
      live = false;
    };
  }, [supabase, userId]);

  async function signOut() {
    await supabase?.auth.signOut();
    setUser(null);
  }

  return { user, loading, isAdmin, signOut };
}
