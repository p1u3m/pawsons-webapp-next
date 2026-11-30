import { FinchPage, FinchTitle } from "@/components/finch/finch-ui";
import { CollectionOverview } from "./collection-overview";

export const metadata = { title: "สมุดสะสม", robots: { index: false } };

export default function Page() {
  return (
    <FinchPage>
      <FinchTitle hint="อ่านเรื่องและทำควิซเพื่อเก็บของสะสมของเพื่อนแต่ละตัว">สมุดสะสม</FinchTitle>
      <CollectionOverview />
    </FinchPage>
  );
}
