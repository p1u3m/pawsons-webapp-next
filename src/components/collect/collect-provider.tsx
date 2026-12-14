"use client";

import { useT } from "@/lib/i18n/client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { XIcon } from "@phosphor-icons/react";
import { houseVars } from "@/components/tiles";
import { getCharacter } from "@/lib/data";
import { slotTitle } from "@/lib/collect/hints";
import { readQuizResult } from "@/lib/quiz-result";
import type { Collectible } from "@/lib/collect/types";
import { createClient } from "@/lib/supabase/client";
import { CollectIcon } from "./collect-icon";
import { FEATURES } from "@/lib/features";

type RecordArgs = { characterType?: string; contentId?: number };
type CollectApi = {
  /** Goes up whenever record returns new items, so the book can refetch. */
  version: number;
  /** Records one activity for a signed-in member. Never throws and never waits past 1.5 s. */
  record(kind: "quiz_result" | "read", args: RecordArgs): Promise<void>;
};

const CollectContext = createContext<CollectApi>({ version: 0, record: async () => {} });

export const useCollect = () => useContext(CollectContext);

const GIVE_UP_MS = 1500;
const TOAST_MS = 5000;

export function CollectProvider({ children }: { children: React.ReactNode }) {
  const [queue, setQueue] = useState<Collectible[]>([]);
  const [version, setVersion] = useState(0);

  const record = useCallback<CollectApi["record"]>(async (kind, args) => {
    const work = (async () => {
      try {
        const supabase = createClient();
        if (!supabase) return;
        const { data } = await supabase.auth.getSession();
        if (!data.session) return;
        const { data: items, error } = await supabase.rpc("collect_record", {
          kind,
          character_type: args.characterType,
          content_id: args.contentId,
        });
        if (error || !items?.length) return;
        setQueue((q) => [...q, ...items]);
        setVersion((v) => v + 1);
      } catch {
        // Recording is a bonus; it must never get in the way.
      }
    })();
    await Promise.race([work, new Promise<void>((done) => setTimeout(done, GIVE_UP_MS))]);
  }, []);

  // A visitor who took the quiz before signing in: once signed in, save that result to the account
  // (once per sign-in), unless the account already has a newer one. It also earns slot 01.
  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;
    let savedFor: string | null = null;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const userId = session?.user.id;
      if (!userId || savedFor === userId) return;
      savedFor = userId;
      const local = readQuizResult();
      if (!local) return;
      // Leave the auth callback first: Supabase asks not to await inside it.
      setTimeout(async () => {
        try {
          const { data: last } = await supabase
            .from("collect_events")
            .select("created_at")
            .eq("user_id", userId)
            .eq("kind", "quiz_result")
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle();
          if (last && Date.parse(last.created_at) >= local.at) return;
          await record("quiz_result", { characterType: local.type });
        } catch {
          // Saving is a bonus; the result still lives in this browser.
        }
      }, 0);
    });
    return () => data.subscription.unsubscribe();
  }, [record]);

  const api = useMemo(() => ({ version, record }), [version, record]);
  const current = queue[0];
  const closeCurrent = useCallback(() => setQueue((q) => q.slice(1)), []);

  useEffect(() => {
    if (!current) return;
    const timer = setTimeout(closeCurrent, TOAST_MS);
    return () => clearTimeout(timer);
  }, [current, closeCurrent]);

  return (
    <CollectContext.Provider value={api}>
      {children}
      <div role="status" aria-live="polite">
        {FEATURES.collectibles && current && <NewItemToast item={current} onClose={closeCurrent} />}
      </div>
    </CollectContext.Provider>
  );
}

function NewItemToast({ item, onClose }: { item: Collectible; onClose: () => void }) {
  const character = getCharacter(item.character_type);
  const { lang, tr } = useT();
  const title = slotTitle({ item, state: "earned", current: 0, target: 0, earnedAt: null }, lang);
  return (
    <div
      style={character ? houseVars(character.house) : undefined}
      className="fixed right-4 bottom-[calc(88px+env(safe-area-inset-bottom))] left-4 z-50 mx-auto flex max-w-sm items-center gap-3 rounded-card-sm border border-line bg-cream p-4 shadow-card md:right-6 md:bottom-6 md:left-auto md:mx-0"
    >
      <CollectIcon name={item.icon} earned className="size-10 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-body-sm text-ink-muted">{tr("ได้ของใหม่!", "New item!")}</p>
        <p className="truncate text-body text-ink">{title}</p>
        <Link
          href={`/collectibles/${item.character_type.toLowerCase()}`}
          className="text-body-sm text-ink underline"
          onClick={onClose}
        >
          {tr("ดูสมุด", "See the book")}
        </Link>
      </div>
      <button
        type="button"
        aria-label={tr("ปิด", "Close")}
        onClick={onClose}
        className="shrink-0 p-1 text-ink"
      >
        <XIcon className="size-5" />
      </button>
    </div>
  );
}
