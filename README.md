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

## Technology

| Technology | Purpose | Setup |
| --- | --- | --- |
| Next.js App Router | Application framework | Configured in `src/app` |
| React and TypeScript | UI and application logic | Installed and configured |
| Tailwind CSS | Styling | Configured in `src/app/globals.css` |
| shadcn/ui | UI components | Initialized; Button, Card, and Badge included |
| Lucide React | Icons | Installed; used on the starter page |
| Next.js Route Handlers | Server-side AI integration | Framework support; provider integration pending |
| Canvas API | Image resizing | Native browser API; workflow pending |
| File System Access API | Access to original photos | Native browser API; workflow pending |
| exifr | Reading embedded EXIF, IPTC, and XMP metadata | Shown locally for the selected photo |
| exiftool-vendored | Writing IPTC/XMP metadata | Installed; externalized for Node.js server use |
| Zod | Validating AI responses | Installed; response schema pending |

## Implementation boundaries

This is a project scaffold with browser-side photo selection implemented. Users
can add one or more images, select one photo at a time, and remove
photos before processing. Selecting another photo deselects the previous one;
clicking the selected photo deselects it. The remaining photo workflow—resizing, AI requests,
metadata validation, and export—has not yet been implemented.

The **Existing metadata** panel shows only the selected photo's embedded keywords,
title, and description from EXIF, IPTC, and XMP locally. It shows loading, empty, and
read-error states separately. Reading does not upload or modify the original.

Browser APIs and `exifr` belong in client components or browser-only helpers.
File System Access requires a secure context (HTTPS or localhost), explicit user
permission, and feature detection. It is not supported in all browsers; provide
a file-input/download fallback when implementing photo access. Canvas needs no
additional dependency.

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
- `src/hooks`: photo selection state and reserved processing-queue hook.
- `src/lib/client`: embedded metadata reader and reserved file access, resizing, and API modules.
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
