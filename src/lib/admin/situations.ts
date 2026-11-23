import type { requireAdmin } from "@/lib/admin/auth";

type AdminClient = Awaited<ReturnType<typeof requireAdmin>>["supabase"];

/** One story told by several characters: the number they share, a sample title, how many posts. */
export type SituationOption = { no: number; title: string; count: number };

/**
 * Every situation number in use, with a sample title (the Thai one when there is one) and the
 * number of posts that carry it, so the post form can offer them instead of a blank number.
 */
export async function getSituationOptions(supabase: AdminClient): Promise<SituationOption[]> {
  const { data } = await supabase
    .from("contents")
    .select("situation_no,title,language")
    .not("situation_no", "is", null)
    .order("id");
  const byNo = new Map<number, SituationOption & { thai: boolean }>();
  for (const row of data ?? []) {
    if (row.situation_no === null) continue;
    const thai = row.language === "th";
    const found = byNo.get(row.situation_no);
    if (!found) {
      byNo.set(row.situation_no, { no: row.situation_no, title: row.title, count: 1, thai });
    } else {
      found.count += 1;
      if (thai && !found.thai) {
        found.title = row.title;
        found.thai = true;
      }
    }
  }
  return [...byNo.values()]
    .sort((a, b) => a.no - b.no)
    .map(({ no, title, count }) => ({ no, title, count }));
}
