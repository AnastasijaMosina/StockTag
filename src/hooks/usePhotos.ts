"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Photo } from "@/types/photo";

export function usePhotos() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const photosRef = useRef<Photo[]>([]);

  const updatePhotos = useCallback((update: (current: Photo[]) => Photo[]) => {
    setPhotos((current) => {
      const next = update(current);
      photosRef.current = next;
      return next;
    });
  }, []);

  useEffect(
    () => () => {
      photosRef.current.forEach((photo) => URL.revokeObjectURL(photo.previewUrl));
    },
    [],
  );

  const addPhotos = useCallback(
    (files: FileList | File[]) => {
      const added = Array.from(files).map((file) => ({
        id: crypto.randomUUID(),
        file,
        previewUrl: URL.createObjectURL(file),
        selected: false,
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
        current.map((photo) => ({
          ...photo,
          selected: photo.id === id && !photo.selected,
        })),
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

  return { photos, addPhotos, togglePhoto, removePhoto, clearPhotos };
}
