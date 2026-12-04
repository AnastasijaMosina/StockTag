import type { Photo } from "@/types/photo";
import { PhotoRow } from "./PhotoRow";

interface PhotoListProps {
  photos: Photo[];
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
}

export function PhotoList({ photos, onToggle, onRemove }: PhotoListProps) {
  if (photos.length === 0) return null;

  return (
    <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
      {photos.map((photo) => (
        <PhotoRow
          key={photo.id}
          photo={photo}
          onToggle={onToggle}
          onRemove={onRemove}
        />
      ))}
    </div>
  );
}
