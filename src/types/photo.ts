import type { PhotoMetadata } from "@/lib/client/metadata";

export interface PhotoFileHandle extends FileSystemFileHandle {
  queryPermission(options: { mode: "readwrite" }): Promise<PermissionState>;
  requestPermission(options: { mode: "readwrite" }): Promise<PermissionState>;
}

export interface PhotoSource {
  file: File;
  fileHandle?: PhotoFileHandle;
}

export interface Photo extends PhotoSource {
  id: string;
  previewUrl: string;
  selected: boolean;
  processing: PhotoProcessingState;
}

export interface PhotoAnalysis {
  keywords: string[];
  title: string;
  description: string;
}

export type PhotoProcessingState =
  | { status: "idle" | "queued" | "reading" | "resizing" | "analyzing" | "cancelled" | "skipped" }
  | { status: "tagged"; metadata: PhotoMetadata }
  | { status: "analyzed"; analysis: PhotoAnalysis }
  | { status: "error"; message: string };
