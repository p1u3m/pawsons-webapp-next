import { Bone, LoadingStatus } from "@/components/states";

export default function Loading() {
  return (
    <LoadingStatus className="wrap grid min-h-[60vh] place-content-center justify-items-center gap-4 py-16">
      <Bone className="h-10 w-64" />
      <Bone className="h-6 w-48" />
    </LoadingStatus>
  );
}
