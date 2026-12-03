import { Bone, LoadingStatus } from "@/components/states";

export default function Loading() {
  return (
    <LoadingStatus className="grid gap-4">
      <Bone className="h-10 w-48" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        <Bone className="h-24" />
        <Bone className="h-24" />
        <Bone className="h-24" />
      </div>
      <Bone className="h-64" />
    </LoadingStatus>
  );
}
