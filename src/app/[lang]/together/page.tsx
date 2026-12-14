import { FluentEmoji } from "@/components/finch/fluent-emoji";
import { Page, PageHeader } from "@/components/layout/page-layout";
import { getT } from "@/lib/i18n/server";
import { TogetherView } from "./together-view";

export const metadata = { title: "Together" };

/** How you get along with each friend: pick anyone and see the two of you side by side. */
export default async function TogetherPage() {
  const { tr } = await getT();
  return (
    <Page width="narrow" className="md:gap-8">
      <PageHeader
        title={
          <span className="inline-flex items-center gap-2">
            <FluentEmoji name="two_hearts" size={36} outline={false} />
            {tr("กับคนอื่น", "Together")}
          </span>
        }
        lead={tr(
          "แตะเพื่อนสักตัวเพื่อดูว่าคุณกับเขาเข้ากันยังไง และต่างกันตรงไหน",
          "Tap any friend to see how the two of you get along and where you differ.",
        )}
      />
      <TogetherView />
    </Page>
  );
}
