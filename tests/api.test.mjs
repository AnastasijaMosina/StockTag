import assert from "node:assert/strict";
import { afterEach, mock, test } from "node:test";
import { analyzePreview } from "../src/lib/client/api.ts";

const preview = new Blob(["small preview only"], { type: "image/jpeg" });
const valid = {
  keywords: Array.from({ length: 40 }, (_, index) => `keyword${index}`),
  title: "Title",
  description: "Description",
};

afterEach(() => mock.restoreAll());

test("analysis uploads only the preview with a generic filename and propagates the abort signal", async () => {
  const controller = new AbortController();
  const fetch = mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url, "/api/analyze");
    assert.equal(options.method, "POST");
    assert.equal(options.signal, controller.signal);
    assert.deepEqual(Array.from(options.body.keys()), ["image"]);
    const image = options.body.get("image");
    assert.equal(image.name, "preview.jpg");
    assert.equal(image.size, preview.size);
    assert.equal(image.type, "image/jpeg");
    assert.equal(await image.text(), await preview.text());
    return Response.json(valid);
  });
  assert.deepEqual(await analyzePreview(preview, controller.signal), valid);
  assert.equal(fetch.mock.callCount(), 1);
});

test("HTTP errors and malformed responses are explicit, including the existing 501 endpoint", async () => {
  mock.method(globalThis, "fetch", async () => Response.json(
    { error: "Photo analysis is not implemented yet." }, { status: 501 },
  ));
  await assert.rejects(
    analyzePreview(preview, new AbortController().signal),
    /not implemented yet.*HTTP 501/,
  );
  mock.method(globalThis, "fetch", async () => new Response("Not JSON", { status: 502 }));
  await assert.rejects(
    analyzePreview(preview, new AbortController().signal),
    /invalid JSON.*HTTP 502/,
  );
});

test("invalid keyword counts, empty keywords, duplicate keywords, and missing titles are rejected", async () => {
  for (const invalid of [
    { ...valid, keywords: valid.keywords.slice(1) },
    { ...valid, keywords: [...valid.keywords.slice(1), " "] },
    { ...valid, keywords: [...valid.keywords.slice(1), "KEYWORD1"] },
    { ...valid, title: "" },
  ]) {
    mock.method(globalThis, "fetch", async () => Response.json(invalid));
    await assert.rejects(
      analyzePreview(preview, new AbortController().signal),
      /40 unique, non-empty keywords/,
    );
  }
});

test("a cancelled request cannot upload or consume an analysis result", async () => {
  const controller = new AbortController();
  controller.abort();
  const fetch = mock.method(globalThis, "fetch", async () => assert.fail("Must not upload after cancellation"));
  await assert.rejects(analyzePreview(preview, controller.signal), { name: "AbortError" });
  assert.equal(fetch.mock.callCount(), 0);
});
