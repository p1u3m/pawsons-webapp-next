import { Bone, LoadingStatus } from "@/components/states";

export default function Loading() {
  return (
    <LoadingStatus className="wrap page-top grid max-w-2xl content-start gap-8 pb-16 md:pb-20">
      <Bone className="h-10 w-1/2 max-w-[360px]" />
      <div className="grid gap-3">
        <Bone className="h-20 w-full rounded-card-sm" />
        <Bone className="h-20 w-full rounded-card-sm" />
        <Bone className="h-20 w-full rounded-card-sm" />
      </div>
    </LoadingStatus>
  );
}
