"use client";

import { parse } from "exifr";

export interface PhotoMetadata {
  keywords: string[];
  fields: { label: string; value: string }[];
}

function textValues(value: unknown): string[] {
  if (typeof value === "string") return value.trim() ? [value.trim()] : [];
  if (typeof value === "number" || typeof value === "boolean") {
    return [String(value)];
  }
  if (value instanceof Date) return [value.toLocaleString()];
  if (ArrayBuffer.isView(value)) return [];
  if (Array.isArray(value)) return value.flatMap(textValues);
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    // XMP language alternatives contain a value alongside language attributes.
    return "value" in record
      ? textValues(record.value)
      : Object.values(record).flatMap(textValues);
  }
  return [];
}

export async function readPhotoMetadata(file: File): Promise<PhotoMetadata> {
  const parsed: unknown = await parse(file, {
    xmp: true,
    iptc: true,
    icc: false,
    mergeOutput: true,
  });
  if (parsed === undefined) return { keywords: [], fields: [] };
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("The photo contains unreadable metadata.");
  }

  const tags = parsed as Record<string, unknown>;
  const keywordTags = new Set(["Keywords", "Subject", "subject", "XPKeywords"]);
  const keywords = [
    ...new Set(
      Object.entries(tags).flatMap(([key, value]) => {
        if (!keywordTags.has(key)) return [];
        const values = textValues(value);
        return key === "XPKeywords"
          ? values.flatMap((text) => text.split(";").map((tag) => tag.trim())).filter(Boolean)
          : values;
      }),
    ),
  ];
  const fieldSources = [
    { label: "Title", keys: ["title", "Title", "ObjectName", "XPTitle", "Headline"] },
    {
      label: "Description",
      keys: ["description", "Description", "Caption", "ImageDescription", "XPComment"],
    },
  ];
  const fields = fieldSources.flatMap(({ label, keys }) => {
    const value = keys
      .map((key) => textValues(tags[key]).join(", "))
      .find((text) => text.length > 0);
    return value ? [{ label, value }] : [];
  });

  return { keywords, fields };
}
