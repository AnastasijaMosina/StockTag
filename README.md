# StockTag

A Next.js App Router starter for AI-assisted stock photo metadata.

## Development

Requires Node.js 20.9 or newer and npm.

```powershell
npm install
npm run dev
```

Open http://localhost:3000.

```powershell
npm run lint
npm run typecheck
npm run build
npm start
```

Run `npm run build` before `npm start`.

Client helper tests use Node.js 22.18 or newer (built-in TypeScript support):

```powershell
npm test
```

## Technology

| Technology | Purpose | Setup |
| --- | --- | --- |
| Next.js App Router | Application framework | Configured in `src/app` |
| React and TypeScript | UI and application logic | Installed and configured |
| Tailwind CSS | Styling | Configured in `src/app/globals.css` |
| shadcn/ui | UI components | Initialized; Button, Card, and Badge included |
| Lucide React | Icons | Installed; used on the starter page |
| Next.js Route Handlers | Server-side AI integration | Framework support; provider integration pending |
| Canvas API | Image resizing | In-memory JPEG previews capped at 1024 px; originals unchanged |
| File System Access API | Access to original photos | JPEG picker and explicit write permission; file-input/download fallback |
| exifr | Reading embedded EXIF, IPTC, and XMP metadata | Shown locally for the selected photo |
| exiftool-vendored | Writing IPTC/XMP metadata | Installed; externalized for Node.js server use |
| Zod | Validating AI responses | Client validates 40 unique keywords, title, and description |

## Implementation boundaries

Users can add JPEGs, select multiple photos (or **Select all**), and start
**Analyze selected**. The preview and metadata panel show the first selected photo.
The sequential queue reads embedded metadata before resizing; any existing keywords
mark the photo **Already tagged** and bypass AI. Metadata-read errors are shown
explicitly and never treated as an untagged photo.

Untagged photos get an in-memory JPEG preview with a 1024 px maximum dimension,
preserving aspect ratio and never upscaling. Only that encoded preview is sent to
`/api/analyze` as multipart field `image` with filename `preview.jpg`; the original
file, its filename, and its metadata are not uploaded to AI. Resizing does not modify
the source. The response must contain 40 unique, non-empty keywords, a title, and
a description. A valid response marks the photo **Analyzed (not saved)**, not tagged;
metadata write-back remains unimplemented.

Each photo shows its current stage or error. Errors do not stop other queued photos.
**Retry** rechecks a failed, cancelled, or skipped photo after the queue is idle.
**Skip** excludes a waiting photo or aborts the active photo and continues to the
next. **Cancel queue** aborts the current request and cancels remaining jobs.
Uncancellable metadata reads/decoding/encoding are allowed to settle, but no upload
or result is accepted after cancellation. The queue remains locked until they settle
to prevent overlapping runs. Removing a photo skips its job; clearing photos or
unmounting the page cancels the queue. Newly added photos require another run.

The **Existing metadata** panel shows only the selected photo's embedded keywords,
title, and description from EXIF, IPTC, and XMP locally. It shows loading, empty, and
read-error states separately. Reading does not upload or modify the original.

Browser APIs and `exifr` belong in client components or browser-only helpers.
File System Access requires a secure context (HTTPS or localhost) and feature
detection. **Choose photos** uses the native JPEG picker when available, retaining
browser file handles in memory. Selecting files does not grant write access or
modify them. For the selected photo, **Allow original updates** explicitly requests
read/write permission. Only use this option if you consent to future metadata
updates being written to that original JPEG.

Unsupported browsers use the file input instead. **Use file upload (download
copy)** is also available explicitly, including after native-picker errors.
Both paths validate JPEG extensions and signatures. File-input selections have
no writable handles, and the UI labels them **Download copy only**.

`saveUpdatedPhoto` in `src/lib/client/files.ts` accepts the full-resolution JPEG
returned by the future metadata workflow, not an AI preview. It writes through
the selected handle only while read/write permission is granted; otherwise it
requests a download named `<original-stem>-stocktag.jpg`, leaving the original
unchanged. Its result distinguishes an original write (after the write stream
closes) from a download request, which cannot confirm a completed browser download.
Callers must display its returned message and surface rejected saves as errors.
Permission prompts must run from an explicit user gesture, before asynchronous
processing; the save helper checks permission without requesting it.
Changed-on-disk originals are rejected rather than overwritten, and write failures
are surfaced rather than silently converted into downloads.

The save helper is ready for integration; no metadata update is generated or saved
by the current UI. Canvas needs no additional dependency.

Keep AI credentials on the server, never in `NEXT_PUBLIC_*` variables. Implement
AI calls in `src/app/api/<route>/route.ts`, validate requests and provider responses
with Zod, and add authentication, upload limits, and rate limiting before exposing
the endpoint. No AI provider or credentials are configured.

ExifTool is a native server-side process, not a browser metadata writer. Use
the default Node.js Route Handler runtime and `import "server-only"`
in metadata-writing helpers. A server cannot directly access a browser's file
handle: upload an explicitly selected copy, process it in temporary storage,
return the result, and clean up temporary files. Never accept arbitrary filesystem
paths from clients or overwrite originals without explicit confirmation.

With this project's `cacheComponents` setting, do not add a `runtime` segment
export: the installed Next.js version rejects that configuration.

`exiftool-vendored` includes the platform-specific executable. Its deployment
needs process spawning and a writable temporary directory; verify these
capabilities with the chosen host. Edge runtime and static export cannot run it.

## Structure

- `src/app`: App Router pages, layout, styles, and Route Handlers.
- `src/app/api/analyze/route.ts`: analysis endpoint scaffold.
- `src/app/api/metadata/route.ts`: metadata export endpoint scaffold.
- `src/components`: Header and photo-selection components.
- `src/components/ui`: shadcn/ui components.
- `src/hooks`: multi-photo selection state and cancellable processing-queue hook.
- `src/lib/client`: metadata reader, JPEG file access/save helpers, preview resizing, analysis API client, and sequential queue runner.
- `src/lib/server`: server-only AI and ExifTool module scaffolds.
- `src/lib/schemas.ts` and `src/lib/prompts.ts`: reserved validation and prompt modules.
- `src/lib/utils.ts`: shared UI utilities.
- `src/types/photo.ts`: photo selection type.
- `.env.local`: ignored local configuration; no credentials configured.
- `public`: static assets.
- `components.json`: shadcn/ui configuration.

The project root remains `StockTag`; no nested `stock-tagger` directory is needed.
Photo previews use temporary object URLs that are released when photos are
removed or the page is closed. Both API endpoints return HTTP 501 with an
explicit error on POST until their workflows are implemented.

Add further UI components with `npx shadcn@latest add <component>`.
