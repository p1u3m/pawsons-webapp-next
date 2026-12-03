import { getT } from "@/lib/i18n/server";
import { RoomItemsView } from "@/components/coins/coins-pages";

export async function generateMetadata() {
  return { title: (await getT()).tr("ของในห้อง", "In my room"), robots: { index: false } };
}

export default function Page() {
  return <RoomItemsView />;
}
