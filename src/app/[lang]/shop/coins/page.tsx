import { getT } from "@/lib/i18n/server";
import { CoinShop } from "@/components/coins/coins-pages";

export async function generateMetadata() {
  return { title: (await getT()).tr("ของแต่งห้อง", "Room decorations"), robots: { index: false } };
}

export default function Page() {
  return <CoinShop />;
}
