import { Bone, LoadingStatus } from "@/components/states";

export default function Loading() {
  return (
    <LoadingStatus className="wrap page-top pb-16">
      <div className="mx-auto mt-6 grid max-w-[920px] items-start gap-8 md:grid-cols-[minmax(0,380px)_1fr] md:gap-14">
        <Bone className="aspect-[4/5] w-full rounded-card-sm" />
        <div className="grid gap-4">
          <Bone className="h-10 w-4/5" />
          <Bone className="h-6 w-full" />
          <Bone className="h-6 w-2/3" />
        </div>
      </div>
    </LoadingStatus>
  );
}
