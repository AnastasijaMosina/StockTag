"use client";

import { useState } from "react";
import { requestPhotoWritePermission } from "@/lib/client/files";
import type { Photo } from "@/types/photo";

export function PhotoFileAccess({ photo }: { photo: Photo }) {
  const [permission, setPermission] = useState<PermissionState>("prompt");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function allowOriginalUpdates() {
    if (!photo.fileHandle) return;
    setBusy(true);
    setError(undefined);
    try {
      setPermission(await requestPhotoWritePermission(photo.fileHandle));
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Could not request write permission.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-xl border border-[#e7e9ef] p-3">
      <h2 className="text-[15px] font-bold">File access</h2>
      <p className="mt-2 text-[12px] leading-5 text-[#727789]" role="status">
        {!photo.fileHandle
          ? "Download copy only. Updated photos will download as a separate -stocktag.jpg file; the original will not be changed."
          : permission === "granted"
            ? "Write permission granted. Future metadata updates can be saved to this original JPEG. No changes have been made."
            : permission === "denied"
              ? "Write permission was denied. Updated photos will download as a separate -stocktag.jpg copy; the original will not be changed."
              : "Original JPEG linked, but unchanged. Check or grant write access for future metadata updates. Without write permission, updates download as a separate copy."}
      </p>
      {photo.fileHandle && permission !== "granted" && (
        <button
          type="button"
          disabled={busy}
          onClick={() => void allowOriginalUpdates()}
          className="mt-2 rounded-md border border-[#dde0e7] px-3 py-1.5 text-[12px] font-medium text-[#514fba] disabled:opacity-50"
        >
          {busy ? "Requesting permission..." : "Allow original updates"}
        </button>
      )}
      {error && <p role="alert" className="mt-2 text-[12px] text-[#b42335]">{error}</p>}
    </section>
  );
}
