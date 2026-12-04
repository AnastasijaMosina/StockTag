"use client";

import { useRef } from "react";
import { ImagePlus } from "lucide-react";

interface PhotoPickerProps {
  onSelect: (files: FileList) => void;
  label?: string;
  className?: string;
}

export function PhotoPicker({
  onSelect,
  label = "Choose photos",
  className = "",
}: PhotoPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="sr-only"
        aria-label={label}
        onChange={(event) => {
          if (event.currentTarget.files?.length) {
            onSelect(event.currentTarget.files);
          }
          event.currentTarget.value = "";
        }}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={className}
      >
        <ImagePlus className="size-4" aria-hidden="true" />
        {label}
      </button>
    </>
  );
}
