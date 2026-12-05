"use client";

import type { PhotoMetadata } from "@/lib/client/metadata";
import type { Photo, PhotoAnalysis, PhotoProcessingState } from "@/types/photo";

export interface QueueDependencies {
  readMetadata(file: File): Promise<PhotoMetadata>;
  createPreview(file: File, signal: AbortSignal): Promise<Blob>;
  analyze(preview: Blob, signal: AbortSignal): Promise<PhotoAnalysis>;
  onState(id: string, state: PhotoProcessingState): void;
  onActive(id: string | null, controller: AbortController | null): void;
  isSkipped(id: string): boolean;
}

export async function runPhotoQueue(
  photos: Pick<Photo, "id" | "file">[],
  signal: AbortSignal,
  dependencies: QueueDependencies,
): Promise<void> {
  for (const photo of photos) {
    const update = (state: PhotoProcessingState) => dependencies.onState(photo.id, state);
    if (dependencies.isSkipped(photo.id)) {
      update({ status: "skipped" });
      continue;
    }
    if (signal.aborted) {
      update({ status: "cancelled" });
      continue;
    }

    const current = new AbortController();
    const abortCurrent = () => current.abort();
    signal.addEventListener("abort", abortCurrent, { once: true });
    dependencies.onActive(photo.id, current);
    try {
      current.signal.throwIfAborted();
      update({ status: "reading" });
      const metadata = await dependencies.readMetadata(photo.file);
      current.signal.throwIfAborted();
      if (metadata.keywords.length > 0) {
        update({ status: "tagged", metadata });
        continue;
      }
      update({ status: "resizing" });
      const preview = await dependencies.createPreview(photo.file, current.signal);
      current.signal.throwIfAborted();
      update({ status: "analyzing" });
      const analysis = await dependencies.analyze(preview, current.signal);
      current.signal.throwIfAborted();
      update({ status: "analyzed", analysis });
    } catch (error) {
      if (dependencies.isSkipped(photo.id)) {
        update({ status: "skipped" });
      } else if (signal.aborted || current.signal.aborted) {
        update({ status: "cancelled" });
      } else {
        update({
          status: "error",
          message: error instanceof Error ? error.message : "Unknown photo-processing error.",
        });
      }
    } finally {
      signal.removeEventListener("abort", abortCurrent);
      dependencies.onActive(null, null);
    }
  }
}
