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
import { PhotoFileAccess } from "@/components/PhotoFileAccess";
import { ProcessingControls } from "@/components/ProcessingControls";
import { usePhotos } from "@/hooks/usePhotos";
import { useProcessingQueue } from "@/hooks/useProcessingQueue";

const pickerButtonClass =
  "flex h-9 items-center gap-2 rounded-md border border-[#dde0e7] bg-white px-3 text-sm font-medium text-[#34384b] shadow-[0_1px_2px_rgba(30,35,60,.04)] transition-colors hover:bg-[#f8f8fb]";

export default function Home() {
  const { photos, addPhotos, togglePhoto, removePhoto, clearPhotos, selectAll, getPhotos, setProcessing } =
    usePhotos();
  const queue = useProcessingQueue(getPhotos, setProcessing);
  const selectedPhotos = photos.filter((photo) => photo.selected);
  const previewPhoto = selectedPhotos[0];
  const analysis = previewPhoto?.processing.status === "analyzed"
    ? previewPhoto.processing.analysis
    : undefined;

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
                  Select photos for batch analysis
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
                    onClick={selectAll}
                    className="text-[12px] font-medium text-[#514fba]"
                  >
                    Select all
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      queue.cancel();
                      clearPhotos();
                    }}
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
                  onRemove={(id) => {
                    queue.skip(id);
                    removePhoto(id);
                  }}
                  onRetry={queue.retry}
                  onSkip={queue.skip}
                  running={queue.running}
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
                  Add JPEGs and select photos for batch analysis.
                  The preview shows the first selected photo.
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
              <span>{selectedPhotos.length} selected for analysis</span>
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
          {previewPhoto && <PhotoFileAccess key={previewPhoto.id} photo={previewPhoto} />}

          <ProcessingControls
            photos={photos}
            running={queue.running}
            cancelling={queue.cancelling}
            onStart={queue.start}
            onCancel={queue.cancel}
          />

          <div className="rounded-xl border border-[#e7e9ef] p-3">
            <div className="flex items-center gap-2">
              <Tags className="size-[18px]" aria-hidden="true" />
              <h2 className="text-[15px] font-bold">Keywords</h2>
            </div>
            {analysis ? (
              <div className="mt-2 space-y-2 text-[12px]">
                <p className="font-semibold">{analysis.title}</p>
                <p className="text-[#727789]">{analysis.description}</p>
                <ul className="flex flex-wrap gap-1.5" aria-label="Generated keywords">
                  {analysis.keywords.map((keyword) => (
                    <li key={keyword} className="max-w-full break-words rounded-md bg-[#eef0ff] px-2 py-1 text-[#514fba]">
                      {keyword}
                    </li>
                  ))}
                </ul>
                <p className="text-[#727789]">Analysis only. Metadata has not been written to the original.</p>
              </div>
            ) : (
              <p className="mt-2 text-[12px] text-[#727789]">
                AI-generated keywords for the first selected photo will appear after analysis.
              </p>
            )}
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
