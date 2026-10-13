import { Bone, LoadingStatus } from "@/components/states";

export default function Loading() {
  return (
    <LoadingStatus className="wrap grid gap-6 pt-6 pb-16 md:gap-8 md:pt-10">
      <Bone className="h-10 w-2/3 max-w-[420px]" />
      <div className="grid gap-3">
        <Bone className="h-28 w-full rounded-card-sm" />
        <Bone className="h-28 w-full rounded-card-sm" />
      </div>
    </LoadingStatus>
  );
}
