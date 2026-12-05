import Image from "next/image";
import { Check, X } from "lucide-react";
import type { Photo } from "@/types/photo";
import { StatusBadge } from "./StatusBadge";

interface PhotoRowProps {
  photo: Photo;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
  onRetry: (id: string) => void;
  onSkip: (id: string) => void;
  running: boolean;
}

export function PhotoRow({ photo, onToggle, onRemove, onRetry, onSkip, running }: PhotoRowProps) {
  const status = photo.processing.status;
  const retryable = ["error", "cancelled", "skipped"].includes(status);
  const skippable = ["idle", "queued", "reading", "resizing", "analyzing"].includes(status);
  return (
    <article
      className={`overflow-hidden rounded-lg border transition-colors ${
        photo.selected
          ? "border-[#6266d9] ring-1 ring-[#6266d9]/20"
          : "border-[#e7e9ef]"
      }`}
    >
      <div className="group relative aspect-[3/2] bg-[#f3f4f7]">
        <button
          type="button"
          onClick={() => onToggle(photo.id)}
          aria-pressed={photo.selected}
          aria-label={`${photo.selected ? "Deselect" : "Select"} ${photo.file.name}`}
          className="absolute inset-0 cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#6266d9]"
        >
          <Image
            src={photo.previewUrl}
            alt={photo.file.name}
            fill
            unoptimized
            className="object-contain"
            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
          />
          <span
            aria-hidden="true"
            className={`absolute left-2 top-2 flex size-7 items-center justify-center rounded-full border shadow-sm ${
              photo.selected
                ? "border-[#6266d9] bg-[#6266d9] text-white"
                : "border-white bg-white/95 text-transparent"
            }`}
          >
            <Check className="size-4" />
          </span>
        </button>
        <button
          type="button"
          onClick={() => onRemove(photo.id)}
          aria-label={`Remove ${photo.file.name}`}
          className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-full bg-white/95 text-[#626a7a] opacity-100 shadow-sm transition-opacity sm:opacity-0 sm:group-hover:opacity-100"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
      <div className="flex items-center gap-2 px-3 py-2.5">
        <button
          type="button"
          onClick={() => onToggle(photo.id)}
          aria-pressed={photo.selected}
          className="min-w-0 flex-1 truncate text-left text-[13px] font-medium text-[#34384b]"
          title={photo.file.name}
        >
          {photo.file.name}
        </button>
        <span className="shrink-0 text-[11px] text-[#858a99]">
          {formatFileSize(photo.file.size)}
        </span>
      </div>
      <p className="px-3 pb-2.5 text-[11px] text-[#858a99]">
        {photo.fileHandle ? "Original file linked" : "Download copy only"}
      </p>
      <div className="flex flex-wrap items-center gap-2 px-3 pb-2.5">
        <StatusBadge state={photo.processing} />
        {retryable && (
          <button
            type="button"
            onClick={() => onRetry(photo.id)}
            disabled={running}
            aria-label={`Retry ${photo.file.name}`}
            className="text-[12px] text-[#514fba] underline disabled:opacity-50"
          >
            Retry
          </button>
        )}
        {skippable && (
          <button
            type="button"
            onClick={() => onSkip(photo.id)}
            aria-label={`Skip ${photo.file.name}`}
            className="text-[12px] text-[#727789] underline"
          >
            Skip
          </button>
        )}
      </div>
      {photo.processing.status === "error" && (
        <p role="alert" className="break-words px-3 pb-2.5 text-[12px] text-[#b42335]">
          {photo.processing.message}
        </p>
      )}
    </article>
  );
}

function formatFileSize(size: number) {
  if (size < 1024 * 1024) return `${Math.max(1, Math.round(size / 1024))} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}
