import { Bone, LoadingStatus } from "@/components/states";

export default function Loading() {
  return (
    <LoadingStatus className="wrap page-top grid content-start gap-8 pb-16 md:pb-20">
      <Bone className="h-10 w-2/3 max-w-[420px]" />
      <div className="flex gap-2">
        <Bone className="h-11 w-24 rounded-full" />
        <Bone className="h-11 w-24 rounded-full" />
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {Array.from({ length: 8 }, (_, i) => (
          <Bone key={i} className="aspect-square w-full rounded-card-sm" />
        ))}
      </div>
    </LoadingStatus>
  );
}
