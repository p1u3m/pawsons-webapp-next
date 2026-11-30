import type { Database } from "@/lib/supabase/database.types";

export type Collectible = Database["public"]["Tables"]["collectibles"]["Row"];
export type SlotState = "earned" | "locked" | "soon";
export type Slot = {
  item: Collectible;
  state: SlotState;
  current: number;
  target: number;
  earnedAt: string | null;
};
export type Progress = {
  collectible_id: string;
  current: number;
  target: number;
  earned_at: string | null;
};

/** Group the catalog by upper-case character type, 12 slots each in slot order. */
export function buildSlots(catalog: Collectible[], progress: Progress[]): Map<string, Slot[]> {
  const byId = new Map(progress.map((p) => [p.collectible_id, p]));
  const result = new Map<string, Slot[]>();
  for (const item of [...catalog].sort((a, b) => a.slot - b.slot)) {
    const row = byId.get(item.id);
    const earnedAt = row?.earned_at ?? null;
    const state: SlotState = earnedAt ? "earned" : item.rule === "coming_soon" ? "soon" : "locked";
    const slot: Slot = {
      item,
      state,
      current: row?.current ?? 0,
      target: row?.target ?? item.rule_value ?? 0,
      earnedAt,
    };
    const key = item.character_type.toUpperCase();
    const list = result.get(key);
    if (list) list.push(slot);
    else result.set(key, [slot]);
  }
  return result;
}
