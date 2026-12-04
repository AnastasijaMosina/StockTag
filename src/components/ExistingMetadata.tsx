"use client";

import { useEffect, useState } from "react";
import { readPhotoMetadata, type PhotoMetadata } from "@/lib/client/metadata";
import type { Photo } from "@/types/photo";

type MetadataState =
  | { status: "loading" }
  | { status: "ready"; metadata: PhotoMetadata }
  | { status: "error"; message: string };

export function ExistingMetadata({ photo }: { photo?: Photo }) {
  return (
    <section className="rounded-xl border border-[#e7e9ef] p-3">
      <h2 className="text-[15px] font-bold">Existing metadata</h2>
      <p className="mt-1 text-[12px] text-[#727789]">
        Embedded in the original photo. Read locally, without changing the file.
      </p>
      {photo ? (
        <MetadataFields key={photo.id} file={photo.file} />
      ) : (
        <p className="mt-3 text-[12px] text-[#727789]">
          Select a photo to view its existing tags and metadata.
        </p>
      )}
    </section>
  );
}

function MetadataFields({ file }: { file: File }) {
  const [state, setState] = useState<MetadataState>({ status: "loading" });

  useEffect(() => {
    let active = true;
    readPhotoMetadata(file).then(
      (metadata) => {
        if (active) setState({ status: "ready", metadata });
      },
      (error: unknown) => {
        if (active) {
          setState({
            status: "error",
            message: error instanceof Error ? error.message : "Unknown metadata reading error.",
          });
        }
      },
    );
    return () => {
      active = false;
    };
  }, [file]);

  if (state.status === "loading") {
    return <p role="status" className="mt-3 text-[12px] text-[#727789]">Reading metadata...</p>;
  }
  if (state.status === "error") {
    return (
      <p role="alert" className="mt-3 break-words text-[12px] text-[#b42335]">
        Could not read metadata: {state.message}
      </p>
    );
  }

  const { keywords, fields } = state.metadata;
  return (
    <div className="mt-3 space-y-3 text-[12px]">
      <div>
        <h3 className="flex items-center justify-between gap-2 font-semibold">
          Existing keywords
          <span className="text-[#727789]">{keywords.length}/50</span>
        </h3>
        {keywords.length > 0 ? (
          <ul className="mt-2 flex max-h-40 flex-wrap gap-1.5 overflow-y-auto" aria-label="Existing keywords">
            {keywords.map((keyword) => (
              <li key={keyword} className="max-w-full break-words rounded-md bg-[#eef0ff] px-2 py-1 text-[#514fba]">
                {keyword}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-[#727789]">No embedded keywords found.</p>
        )}
      </div>
      {fields.length > 0 ? (
        <dl className="max-h-64 space-y-2 overflow-y-auto">
          {fields.map(({ label, value }) => (
            <div key={label} className="break-words border-t border-[#edf0f4] pt-2">
              <dt className="font-semibold">{label}</dt>
              <dd className="mt-0.5 whitespace-pre-wrap text-[#727789]">{value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="text-[#727789]">No embedded title or description found.</p>
      )}
    </div>
  );
}
