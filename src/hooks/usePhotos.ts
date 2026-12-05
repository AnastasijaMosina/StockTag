"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Photo, PhotoProcessingState, PhotoSource } from "@/types/photo";

export function usePhotos() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const photosRef = useRef<Photo[]>([]);

  const updatePhotos = useCallback((update: (current: Photo[]) => Photo[]) => {
    const next = update(photosRef.current);
    photosRef.current = next;
    setPhotos(next);
  }, []);

  useEffect(
    () => () => {
      photosRef.current.forEach((photo) => URL.revokeObjectURL(photo.previewUrl));
    },
    [],
  );

  const addPhotos = useCallback(
    (sources: PhotoSource[]) => {
      const added: Photo[] = sources.map((source) => ({
        ...source,
        id: crypto.randomUUID(),
        previewUrl: URL.createObjectURL(source.file),
        selected: false,
        processing: { status: "idle" },
      }));

      if (added.length > 0) {
        updatePhotos((current) => [
          ...current,
          ...added.map((photo, index) => ({
            ...photo,
            selected: index === 0 && !current.some((item) => item.selected),
          })),
        ]);
      }
    },
    [updatePhotos],
  );

  const togglePhoto = useCallback(
    (id: string) => {
      updatePhotos((current) =>
        current.map((photo) =>
          photo.id === id ? { ...photo, selected: !photo.selected } : photo,
        ),
      );
    },
    [updatePhotos],
  );

  const removePhoto = useCallback(
    (id: string) => {
      const removed = photosRef.current.find((photo) => photo.id === id);
      if (removed) URL.revokeObjectURL(removed.previewUrl);
      updatePhotos((current) => current.filter((photo) => photo.id !== id));
    },
    [updatePhotos],
  );

  const clearPhotos = useCallback(() => {
    photosRef.current.forEach((photo) => URL.revokeObjectURL(photo.previewUrl));
    updatePhotos(() => []);
  }, [updatePhotos]);

  const selectAll = useCallback(() => {
    updatePhotos((current) => current.map((photo) => ({ ...photo, selected: true })));
  }, [updatePhotos]);

  const getPhotos = useCallback(() => photosRef.current, []);
  const setProcessing = useCallback(
    (id: string, processing: PhotoProcessingState) => {
      updatePhotos((current) =>
        current.map((photo) => photo.id === id ? { ...photo, processing } : photo),
      );
    },
    [updatePhotos],
  );

  return { photos, addPhotos, togglePhoto, removePhoto, clearPhotos, selectAll, getPhotos, setProcessing };
}
