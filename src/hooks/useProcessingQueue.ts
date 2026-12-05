"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { analyzePreview } from "@/lib/client/api";
import { readPhotoMetadata } from "@/lib/client/metadata";
import { createAiPreview } from "@/lib/client/resize";
import { runPhotoQueue } from "@/lib/client/queue";
import type { Photo, PhotoProcessingState } from "@/types/photo";

export function useProcessingQueue(
  getPhotos: () => Photo[],
  setProcessing: (id: string, state: PhotoProcessingState) => void,
) {
  const [running, setRunning] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const runRef = useRef<AbortController | null>(null);
  const activeRef = useRef<{ id: string; controller: AbortController } | null>(null);
  const skippedRef = useRef(new Set<string>());
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      runRef.current?.abort();
    };
  }, []);

  const run = useCallback(async (photos: Photo[]) => {
    // The ref locks synchronously, before React renders the disabled controls.
    if (runRef.current || photos.length === 0) return;
    const controller = new AbortController();
    runRef.current = controller;
    skippedRef.current.clear();
    setRunning(true);
    setCancelling(false);
    photos.forEach((photo) => setProcessing(photo.id, { status: "queued" }));
    try {
      await runPhotoQueue(photos, controller.signal, {
        readMetadata: readPhotoMetadata,
        createPreview: createAiPreview,
        analyze: analyzePreview,
        isSkipped: (id) => skippedRef.current.has(id),
        onState: (id, state) => {
          if (mountedRef.current && getPhotos().some((photo) => photo.id === id)) {
            setProcessing(id, state);
          }
        },
        onActive: (id, current) => {
          activeRef.current = id && current ? { id, controller: current } : null;
        },
      });
    } finally {
      runRef.current = null;
      activeRef.current = null;
      if (mountedRef.current) {
        setRunning(false);
        setCancelling(false);
      }
    }
  }, [getPhotos, setProcessing]);

  const start = useCallback(() => {
    void run(getPhotos().filter((photo) =>
      photo.selected && ["idle", "cancelled"].includes(photo.processing.status),
    ));
  }, [getPhotos, run]);

  const retry = useCallback((id: string) => {
    void run(getPhotos().filter((photo) =>
      photo.id === id && ["error", "cancelled", "skipped"].includes(photo.processing.status),
    ));
  }, [getPhotos, run]);

  const skip = useCallback((id: string) => {
    const photo = getPhotos().find((photo) => photo.id === id);
    if (!photo || ["tagged", "analyzed", "error", "cancelled", "skipped"].includes(photo.processing.status)) return;
    skippedRef.current.add(id);
    setProcessing(id, { status: "skipped" });
    if (activeRef.current?.id === id) activeRef.current.controller.abort();
  }, [getPhotos, setProcessing]);

  const cancel = useCallback(() => {
    if (runRef.current) {
      setCancelling(true);
      runRef.current.abort();
    }
  }, []);

  return { running, cancelling, start, retry, skip, cancel };
}
