import { Bone, LoadingStatus } from "@/components/states";

export default function Loading() {
  return (
    <LoadingStatus className="wrap page-top pb-16">
      <div className="mx-auto mt-6 grid max-w-[720px] gap-6">
        <Bone className="h-10 w-2/3" />
        <Bone className="h-48 w-full rounded-card-sm" />
        <Bone className="h-32 w-full rounded-card-sm" />
      </div>
    </LoadingStatus>
  );
}
