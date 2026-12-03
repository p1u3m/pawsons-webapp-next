import { Page, PageHeader } from "@/components/layout/page-layout";
import { CollectionOverview } from "./collection-overview";

export const metadata = { title: "สมุดสะสม", robots: { index: false } };

export default function CollectiblesPage() {
  return (
    <Page className="md:gap-8">
      <PageHeader title="สมุดสะสม" lead="อ่านเรื่องและทำควิซเพื่อเก็บของสะสมของเพื่อนแต่ละตัว" />
      <CollectionOverview />
    </Page>
  );
}
