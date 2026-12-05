"use client";

import { useRef, useState } from "react";
import { ImagePlus } from "lucide-react";
import {
  pickPhotoSources,
  supportsPhotoFilePicker,
  validatePhotoSources,
} from "@/lib/client/files";
import type { PhotoSource } from "@/types/photo";

interface PhotoPickerProps {
  onSelect: (sources: PhotoSource[]) => void;
  label?: string;
  className?: string;
}

export function PhotoPicker({
  onSelect,
  label = "Choose photos",
  className = "",
}: PhotoPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function selectPhotos(files?: File[]) {
    setError(undefined);
    setBusy(true);
    try {
      const sources = files
        ? await validatePhotoSources(files.map((file) => ({ file })))
        : await pickPhotoSources();
      onSelect(sources);
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setError(
          error instanceof Error ? error.message : "Could not open the selected photos.",
        );
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,.jpg,.jpeg"
        multiple
        className="sr-only"
        aria-label={label}
        onChange={(event) => {
          const files = Array.from(event.currentTarget.files ?? []);
          event.currentTarget.value = "";
          if (files.length > 0) void selectPhotos(files);
        }}
      />
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            if (supportsPhotoFilePicker()) {
              void selectPhotos();
            } else {
              setError(undefined);
              inputRef.current?.click();
            }
          }}
          className={`${className} disabled:opacity-50`}
        >
          <ImagePlus className="size-4" aria-hidden="true" />
          {busy ? "Opening photos..." : label}
        </button>
        <button
          type="button"
          disabled={busy}
          className="text-[12px] text-[#514fba] underline disabled:opacity-50"
          onClick={() => {
            setError(undefined);
            inputRef.current?.click();
          }}
        >
          Use file upload (download copy)
        </button>
      </div>
      {error && <p role="alert" className="max-w-sm text-[12px] text-[#b42335]">{error}</p>}
    </div>
  );
}
