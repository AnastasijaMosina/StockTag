"use client";

import type { Photo } from "@/types/photo";
import { ProgressSummary } from "./ProgressSummary";

interface ProcessingControlsProps {
  photos: Photo[];
  running: boolean;
  cancelling: boolean;
  onStart: () => void;
  onCancel: () => void;
}

export function ProcessingControls({
  photos, running, cancelling, onStart, onCancel,
}: ProcessingControlsProps) {
  const eligible = photos.filter((photo) =>
    photo.selected && ["idle", "cancelled"].includes(photo.processing.status),
  ).length;

  return (
    <section className="rounded-xl border border-[#e7e9ef] p-3">
      <h2 className="text-[15px] font-bold">AI analysis queue</h2>
      <p className="mt-2 text-[12px] leading-5 text-[#727789]">
        Selected photos are checked one at a time. Existing keywords are skipped.
        Only a JPEG preview of at most 1024 px is uploaded, never the original.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onStart}
          disabled={running || eligible === 0}
          className="rounded-md bg-[#6266d9] px-3 py-2 text-[12px] font-medium text-white disabled:opacity-50"
        >
          Analyze selected ({eligible})
        </button>
        {running && (
          <button
            type="button"
            onClick={onCancel}
            disabled={cancelling}
            className="rounded-md border border-[#dde0e7] px-3 py-2 text-[12px] disabled:opacity-50"
          >
            {cancelling ? "Cancelling..." : "Cancel queue"}
          </button>
        )}
      </div>
      <ProgressSummary photos={photos} />
    </section>
  );
}
