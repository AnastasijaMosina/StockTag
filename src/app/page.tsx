"use client";

import {
  ChevronDown,
  Folder,
  Image as ImageIcon,
  Settings,
  Tags,
  Upload,
} from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#fafafa] text-[#252638]">
      <header className="h-[65px] border-b border-[#eceef3] bg-white">
        <div className="flex h-full items-center px-6">
          <div className="flex items-center">
            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg text-[#6266d9]">
                <Tags className="size-7 fill-[#6266d9] text-[#6266d9]" />
              </div>
              <span className="text-[25px] font-bold tracking-tight">StockTag</span>
            </div>
            <div className="mx-5 h-7 w-px bg-[#e5e7ec]" />
            <span className="text-[15px] font-medium text-[#7b8092]">
              AI-powered photo keywording
            </span>
          </div>
          <button className="ml-auto flex h-9 items-center gap-2 rounded-lg border border-[#dde0e7] bg-white px-3 text-sm font-semibold shadow-[0_1px_2px_rgba(30,35,60,.04)]">
            <Settings className="size-4" />
            Settings
          </button>
        </div>
      </header>

      <div className="grid h-[calc(100vh-65px)] grid-cols-[minmax(650px,1fr)_354px] gap-3 p-4">
        <section className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-[#e3e5eb] bg-white shadow-[0_1px_2px_rgba(30,35,60,.03)]">
          <div className="flex min-h-[92px] items-center justify-between border-b border-[#edf0f4] px-6">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-[#eef0ff] text-[#6266d9]">
                <Folder className="size-6" />
              </div>
              <div>
                <h1 className="text-[18px] font-bold leading-5">Stock Photos</h1>
                <p className="mt-1 text-[13px] text-[#687086]">
                  No folder selected
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="flex h-9 items-center gap-2 rounded-md border border-[#dde0e7] bg-white px-3 text-sm font-medium">
                <ImageIcon className="size-4" />
                Choose photos
              </button>
              <button className="flex h-9 items-center gap-2 rounded-md border border-[#6460cf] bg-[#6266d9] px-3 text-sm font-medium text-white shadow-sm">
                <Folder className="size-4" />
                Open folder
              </button>
            </div>
          </div>

          <div className="flex flex-1 items-center justify-center">
            <div className="flex max-w-sm flex-col items-center text-center">
              <div className="flex size-16 items-center justify-center rounded-2xl border border-[#e6e8ef] bg-[#f8f8fb] text-[#9ba0b1]">
                <Upload className="size-7" strokeWidth={1.7} />
              </div>
              <h2 className="mt-5 text-[17px] font-bold">Choose photos to get started</h2>
              <p className="mt-2 text-[13px] leading-5 text-[#7b8092]">
                Select a folder or add photos from your device.
              </p>
              <button className="mt-5 flex h-9 items-center gap-2 rounded-md border border-[#6460cf] bg-[#6266d9] px-4 text-sm font-medium text-white shadow-sm">
                <Folder className="size-4" />
                Open folder
              </button>
            </div>
          </div>

          <footer className="flex h-[43px] items-center border-t border-[#edf0f4] px-6 text-[12px] text-[#646a7b]">
            0 photos
          </footer>
        </section>

        <aside className="overflow-y-auto rounded-xl border border-[#e3e5eb] bg-white p-4 shadow-[0_1px_2px_rgba(30,35,60,.03)]">
          <div className="flex h-[190px] items-center justify-center rounded-lg border border-dashed border-[#dde1e9] bg-[#fafafa]">
            <div className="text-center text-[#9ba0b1]">
              <ImageIcon className="mx-auto size-7" strokeWidth={1.5} />
              <p className="mt-2 text-[12px]">No photo selected</p>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-[#e7e9ef] p-3">
            <h3 className="text-[15px] font-bold">Keywords</h3>
            <p className="mt-2 text-[12px] text-[#727789]">
              Keywords will appear here after a photo is selected.
            </p>
          </div>

          <div className="mt-4 rounded-xl border border-[#e7e9ef] p-3">
            <div className="flex items-center gap-2">
              <Settings className="size-[18px]" />
              <h3 className="text-[15px] font-bold">Settings</h3>
            </div>
            <div className="mt-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[12px]">Keywords per image</span>
                <button className="flex h-8 w-[99px] items-center justify-between rounded-md border border-[#e1e4ea] px-3 text-[12px]">
                  40
                  <ChevronDown className="size-3.5" />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[12px]">AI preview (max dimension)</span>
                <button className="flex h-8 w-[99px] items-center justify-between rounded-md border border-[#e1e4ea] px-3 text-[12px]">
                  1024 px
                  <ChevronDown className="size-3.5" />
                </button>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
