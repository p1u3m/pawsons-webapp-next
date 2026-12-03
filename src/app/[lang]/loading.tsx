import { Bone, LoadingStatus } from "@/components/states";

export default function Loading() {
  return (
    <LoadingStatus className="wrap grid gap-3 pt-6 md:pt-10">
      <Bone className="h-[220px] rounded-card md:h-[320px]" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Bone className="h-[150px] rounded-card-sm" />
        <Bone className="h-[150px] rounded-card-sm" />
        <Bone className="h-[150px] rounded-card-sm" />
        <Bone className="h-[150px] rounded-card-sm" />
      </div>
    </LoadingStatus>
  );
}
