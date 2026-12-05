import type { Photo } from "@/types/photo";

export function ProgressSummary({ photos }: { photos: Photo[] }) {
  const attempted = photos.filter((photo) => photo.processing.status !== "idle");
  const count = (status: string) => attempted.filter((photo) => photo.processing.status === status).length;
  const finished = attempted.filter((photo) =>
    ["analyzed", "tagged", "error", "cancelled", "skipped"].includes(photo.processing.status),
  ).length;

  if (attempted.length === 0) return null;
  return (
    <div className="mt-3 text-[12px] text-[#727789]" role="status">
      <progress
        className="h-2 w-full accent-[#6266d9]"
        value={finished}
        max={attempted.length}
        aria-label="Photo queue progress"
      />
      <p className="mt-1">{finished} of {attempted.length} finished</p>
      <p className="mt-1">
        {count("analyzed")} analyzed, {count("tagged")} already tagged, {count("error")} errors,
        {" "}{count("skipped")} skipped, {count("cancelled")} cancelled
      </p>
    </div>
  );
}
