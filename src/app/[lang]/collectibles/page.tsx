import { redirect } from "next/navigation";
import { FEATURES } from "@/lib/features";
import { Page, PageHeader } from "@/components/layout/page-layout";
import { getT } from "@/lib/i18n/server";
import { CollectionOverview } from "./collection-overview";

export async function generateMetadata() {
  return { title: (await getT()).tr("สมุดสะสม", "Collection book"), robots: { index: false } };
}

export default async function CollectiblesPage() {
  if (!FEATURES.collectibles) redirect("/");
  const { tr } = await getT();
  return (
    <Page className="md:gap-8">
      <PageHeader
        title={tr("สมุดสะสม", "Collection book")}
        lead={tr(
          "อ่านเรื่องและทำควิซเพื่อเก็บของสะสมของเพื่อนแต่ละตัว",
          "Read stories and take the quiz to collect each friend's gifts.",
        )}
      />
      <CollectionOverview />
    </Page>
  );
}
