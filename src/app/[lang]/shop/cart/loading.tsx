import { Bone, LoadingStatus } from "@/components/states";

export default function Loading() {
  return (
    <LoadingStatus className="wrap page-top grid content-start gap-8 pb-16 md:pb-20">
      <Bone className="h-10 w-2/3 max-w-[420px]" />
      <div className="grid gap-3">
        <Bone className="h-28 w-full rounded-card-sm" />
        <Bone className="h-28 w-full rounded-card-sm" />
      </div>
    </LoadingStatus>
  );
}
