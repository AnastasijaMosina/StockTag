"use client";

import Image from "next/image";
import {
  Folder,
  Image as ImageIcon,
  Settings,
  Tags,
  Trash2,
  Upload,
} from "lucide-react";
import { PhotoList } from "@/components/PhotoList";
import { PhotoPicker } from "@/components/PhotoPicker";
import { ExistingMetadata } from "@/components/ExistingMetadata";
import { usePhotos } from "@/hooks/usePhotos";

const pickerButtonClass =
  "flex h-9 items-center gap-2 rounded-md border border-[#dde0e7] bg-white px-3 text-sm font-medium text-[#34384b] shadow-[0_1px_2px_rgba(30,35,60,.04)] transition-colors hover:bg-[#f8f8fb]";

export default function Home() {
  const { photos, addPhotos, togglePhoto, removePhoto, clearPhotos } =
    usePhotos();
  const selectedPhotos = photos.filter((photo) => photo.selected);
  const previewPhoto = selectedPhotos[0];

  return (
    <main className="min-h-screen bg-[#fafafa] text-[#252638]">
      <header className="flex h-[65px] items-center border-b border-[#eceef3] bg-white px-6">
        <div className="flex items-center gap-2">
          <Tags className="size-7 text-[#6266d9]" aria-hidden="true" />
          <span className="text-[25px] font-bold tracking-tight">StockTag</span>
        </div>
        <div className="mx-5 hidden h-7 w-px bg-[#e5e7ec] sm:block" />
        <span className="hidden text-[15px] font-medium text-[#7b8092] sm:block">
          AI-powered photo keywording
        </span>
        <button
          type="button"
          className="ml-auto flex h-9 items-center gap-2 rounded-lg border border-[#dde0e7] bg-white px-3 text-sm font-semibold shadow-[0_1px_2px_rgba(30,35,60,.04)]"
        >
          <Settings className="size-4" aria-hidden="true" />
          Settings
        </button>
      </header>

      <div className="grid min-h-[calc(100vh-65px)] grid-cols-1 gap-3 p-4 xl:h-[calc(100vh-65px)] xl:grid-cols-[minmax(0,1fr)_354px]">
        <section className="flex min-h-[65vh] min-w-0 flex-col overflow-hidden rounded-xl border border-[#e3e5eb] bg-white shadow-[0_1px_2px_rgba(30,35,60,.03)] xl:min-h-0">
          <div className="flex min-h-[92px] flex-wrap items-center justify-between gap-3 border-b border-[#edf0f4] px-4 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-[#eef0ff] text-[#6266d9]">
                <Folder className="size-6" aria-hidden="true" />
              </div>
              <div>
                <h1 className="text-[18px] font-bold leading-5">Your photos</h1>
                <p className="mt-1 text-[13px] text-[#687086]">
                  Select one photo at a time for AI tagging
                </p>
              </div>
            </div>
            <PhotoPicker
              onSelect={addPhotos}
              className={`${pickerButtonClass} border-[#6460cf] text-[#514fba]`}
            />
          </div>

          {photos.length > 0 ? (
            <>
              <div className="flex min-h-12 items-center justify-between border-b border-[#edf0f4] px-4 sm:px-6">
                <span className="text-[12px] text-[#687086]">
                  {selectedPhotos.length} of {photos.length} selected
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={clearPhotos}
                    className="flex items-center gap-1.5 text-[12px] font-medium text-[#777d8e] hover:text-[#b42335]"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                    Clear
                  </button>
                </div>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto">
                <PhotoList
                  photos={photos}
                  onToggle={togglePhoto}
                  onRemove={removePhoto}
                />
              </div>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center px-6 py-10">
              <div className="flex max-w-sm flex-col items-center text-center">
                <div className="flex size-16 items-center justify-center rounded-2xl border border-[#e6e8ef] bg-[#f8f8fb] text-[#9ba0b1]">
                  <Upload className="size-7" strokeWidth={1.7} aria-hidden="true" />
                </div>
                <h2 className="mt-5 text-[17px] font-bold">
                  Choose photos to get started
                </h2>
                <p className="mt-2 text-[13px] leading-5 text-[#7b8092]">
                  Add one or more images, then select one photo at a time for
                  AI tagging.
                </p>
                <PhotoPicker
                  onSelect={addPhotos}
                  className={`${pickerButtonClass} mt-5`}
                />
              </div>
            </div>
          )}

          <footer className="flex h-[43px] items-center justify-between border-t border-[#edf0f4] px-6 text-[12px] text-[#646a7b]">
            <span>
              {photos.length} {photos.length === 1 ? "photo" : "photos"}
            </span>
            {photos.length > 0 && (
              <span>{selectedPhotos.length} selected for tagging</span>
            )}
          </footer>
        </section>

        <aside className="flex min-h-0 flex-col gap-4 overflow-y-auto rounded-xl border border-[#e3e5eb] bg-white p-4 shadow-[0_1px_2px_rgba(30,35,60,.03)]">
          <div className="relative flex h-[190px] shrink-0 items-center justify-center overflow-hidden rounded-lg border border-dashed border-[#dde1e9] bg-[#fafafa]">
            {previewPhoto ? (
              <Image
                src={previewPhoto.previewUrl}
                alt={previewPhoto.file.name}
                fill
                unoptimized
                sizes="322px"
                className="object-contain"
              />
            ) : (
              <div className="text-center text-[#9ba0b1]">
                <ImageIcon
                  className="mx-auto size-7"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <p className="mt-2 text-[12px]">No selected photo</p>
              </div>
            )}
          </div>

          <ExistingMetadata photo={previewPhoto} />

          <div className="rounded-xl border border-[#e7e9ef] p-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[15px] font-bold">AI tagging selection</h2>
              <span className="rounded-full bg-[#eef0ff] px-2 py-1 text-[11px] font-semibold text-[#5559c7]">
                {selectedPhotos.length} selected
              </span>
            </div>
            <p className="mt-2 text-[12px] leading-5 text-[#727789]">
              {selectedPhotos.length > 0
                ? "This photo is selected and ready to be used in the AI tag prompt."
                : "Select a photo to prepare it for the AI tag prompt."}
            </p>
          </div>

          <div className="rounded-xl border border-[#e7e9ef] p-3">
            <div className="flex items-center gap-2">
              <Tags className="size-[18px]" aria-hidden="true" />
              <h2 className="text-[15px] font-bold">Keywords</h2>
            </div>
            <p className="mt-2 text-[12px] text-[#727789]">
              AI-generated keywords will appear here after analysis.
            </p>
          </div>

          <div className="rounded-xl border border-[#e7e9ef] p-3">
            <div className="flex items-center gap-2">
              <Settings className="size-[18px]" aria-hidden="true" />
              <h2 className="text-[15px] font-bold">Settings</h2>
            </div>
            <div className="mt-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[12px]">Keywords per image</span>
                <span className="rounded-md border border-[#e1e4ea] px-3 py-1.5 text-[12px]">
                  40
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[12px]">AI preview max dimension</span>
                <span className="rounded-md border border-[#e1e4ea] px-3 py-1.5 text-[12px]">
                  1024 px
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
