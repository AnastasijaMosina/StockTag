"use client";

import type { PhotoFileHandle, PhotoSource } from "@/types/photo";

type PhotoPickerWindow = Window & {
  showOpenFilePicker?: (options: {
    multiple: boolean;
    excludeAcceptAllOption: boolean;
    types: { description: string; accept: Record<string, string[]> }[];
  }) => Promise<PhotoFileHandle[]>;
};

export type PhotoSaveResult =
  | { destination: "original"; fileName: string; message: string }
  | { destination: "download"; fileName: string; message: string };

export function supportsPhotoFilePicker(): boolean {
  return (
    typeof window !== "undefined" &&
    window.isSecureContext &&
    typeof (window as PhotoPickerWindow).showOpenFilePicker === "function"
  );
}

async function assertJpegContents(blob: Blob): Promise<void> {
  const bytes = new Uint8Array(await blob.slice(0, 3).arrayBuffer());
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) {
    throw new Error("Only JPEG images are supported. Choose a valid .jpg or .jpeg file.");
  }
}

export async function validatePhotoSources(
  sources: PhotoSource[],
): Promise<PhotoSource[]> {
  for (const { file } of sources) {
    if (!/\.jpe?g$/i.test(file.name)) {
      throw new Error(`"${file.name}" is not a JPEG. Choose .jpg or .jpeg files.`);
    }
    await assertJpegContents(file);
  }
  return sources;
}

export async function pickPhotoSources(): Promise<PhotoSource[]> {
  if (!supportsPhotoFilePicker()) {
    throw new Error("Original-file access is unavailable. Use file upload instead.");
  }
  const pickerWindow = window as PhotoPickerWindow;
  if (!pickerWindow.showOpenFilePicker) {
    throw new Error("Original-file access is unavailable. Use file upload instead.");
  }

  const handles = await pickerWindow.showOpenFilePicker({
    multiple: true,
    excludeAcceptAllOption: true,
    types: [
      { description: "JPEG photos", accept: { "image/jpeg": [".jpg", ".jpeg"] } },
    ],
  });
  const sources = await Promise.all(
    handles.map(async (fileHandle) => ({
      file: await fileHandle.getFile(),
      fileHandle,
    })),
  );
  return validatePhotoSources(sources);
}

export async function requestPhotoWritePermission(
  handle: PhotoFileHandle,
): Promise<PermissionState> {
  if ((await handle.queryPermission({ mode: "readwrite" })) === "granted") {
    return "granted";
  }
  return handle.requestPermission({ mode: "readwrite" });
}

function downloadUpdatedCopy(file: File, updated: Blob): PhotoSaveResult {
  const fileName = `${file.name.replace(/\.jpe?g$/i, "")}-stocktag.jpg`;
  const url = URL.createObjectURL(updated);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  try {
    link.click();
  } finally {
    link.remove();
    // Let the browser consume the URL before releasing it.
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }
  return {
    destination: "download",
    fileName,
    message: `Download requested: ${fileName}. The original was not changed (write access is unavailable or not granted).`,
  };
}

// Pass only the full-resolution JPEG returned by the metadata route, never an AI preview.
export async function saveUpdatedPhoto(
  source: PhotoSource,
  updated: Blob,
): Promise<PhotoSaveResult> {
  await assertJpegContents(updated);
  const { file, fileHandle } = source;
  if (
    !fileHandle ||
    (await fileHandle.queryPermission({ mode: "readwrite" })) !== "granted"
  ) {
    return downloadUpdatedCopy(file, updated);
  }

  const current = await fileHandle.getFile();
  if (current.size !== file.size || current.lastModified !== file.lastModified) {
    throw new Error("The original photo changed after selection. Remove it and choose it again before saving.");
  }

  const writable = await fileHandle.createWritable();
  try {
    await writable.write(updated);
    await writable.close();
  } catch (error) {
    try {
      await writable.abort();
    } catch (abortError) {
      console.error("Could not abort the failed photo write.", abortError);
    }
    throw error;
  }
  return {
    destination: "original",
    fileName: file.name,
    message: `Updated original: ${file.name}.`,
  };
}
