"use client";

import { z } from "zod";
import type { PhotoAnalysis } from "@/types/photo";

const analysisSchema = z.object({
  keywords: z.array(z.string().trim().min(1)).length(40).refine(
    (keywords) => new Set(keywords.map((keyword) => keyword.toLowerCase())).size === keywords.length,
    "Keywords must be unique.",
  ),
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
});

export async function analyzePreview(preview: Blob, signal: AbortSignal): Promise<PhotoAnalysis> {
  signal.throwIfAborted();
  const body = new FormData();
  body.append("image", preview, "preview.jpg");
  const response = await fetch("/api/analyze", { method: "POST", body, signal });
  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new Error(`Analysis returned invalid JSON (HTTP ${response.status}).`);
  }
  signal.throwIfAborted();
  if (!response.ok) {
    const message = data && typeof data === "object" && "error" in data && typeof data.error === "string"
      ? data.error
      : "Photo analysis failed.";
    throw new Error(`${message} (HTTP ${response.status})`);
  }
  const result = analysisSchema.safeParse(data);
  if (!result.success) {
    throw new Error("Analysis must return 40 unique, non-empty keywords, a title, and a description.");
  }
  return result.data;
}
