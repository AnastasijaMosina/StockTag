import assert from "node:assert/strict";
import { afterEach, mock, test } from "node:test";
import { createAiPreview } from "../src/lib/client/resize.ts";

afterEach(() => {
  mock.restoreAll();
  delete globalThis.createImageBitmap;
  delete globalThis.document;
  delete globalThis.Image;
});

function setup(width, height, encode) {
  const close = mock.fn();
  const draw = mock.fn();
  const output = new Blob(["resized"], { type: "image/jpeg" });
  const canvas = {
    width: 0,
    height: 0,
    getContext: () => ({ drawImage: draw }),
    toBlob: encode ?? ((callback, type, quality) => {
      assert.equal(type, "image/jpeg");
      assert.equal(quality, 0.85);
      callback(output);
    }),
  };
  globalThis.createImageBitmap = mock.fn(async () => ({ width, height, close }));
  globalThis.document = { createElement: () => canvas };
  return { close, draw, output, canvas };
}

test("actual canvas dimensions respect the 1024 px cap, orientation, aspect ratio, and no upscaling", async () => {
  const file = new File(["original JPEG with metadata"], "original.jpg");
  const before = await file.arrayBuffer();
  for (const [width, height, expected] of [
    [6000, 4000, [1024, 683]],
    [4000, 6000, [683, 1024]],
    [1025, 1024, [1024, 1023]],
    [512, 256, [512, 256]],
    [1, 5000, [1, 1024]],
  ]) {
    const { close, draw, output, canvas } = setup(width, height);
    const blob = await createAiPreview(file, new AbortController().signal);
    assert.equal(blob, output);
    assert.notEqual(blob, file);
    assert.deepEqual(draw.mock.calls[0].arguments.slice(1), [0, 0, ...expected]);
    assert.ok(Math.max(...expected) <= 1024);
    assert.deepEqual(createImageBitmap.mock.calls[0].arguments, [
      file, { imageOrientation: "from-image" },
    ]);
    assert.equal(close.mock.callCount(), 1);
    assert.equal(canvas.width, 0);
    assert.equal(canvas.height, 0);
  }
  assert.deepEqual(await file.arrayBuffer(), before);
});

test("cancellation during decoding closes the decoded image and prevents encoding", async () => {
  let resolveBitmap;
  const close = mock.fn();
  globalThis.createImageBitmap = () => new Promise((resolve) => { resolveBitmap = resolve; });
  globalThis.document = { createElement: () => assert.fail("Must not create a cancelled preview") };
  const controller = new AbortController();
  const run = createAiPreview(new File(["original"], "photo.jpg"), controller.signal);
  controller.abort();
  resolveBitmap({ width: 4000, height: 3000, close });
  await assert.rejects(run, { name: "AbortError" });
  assert.equal(close.mock.callCount(), 1);
});

test("cancellation during encoding discards the preview and frees its canvas", async () => {
  let complete;
  const ready = new Promise((resolve) => {
    const { close, canvas } = setup(4000, 3000, (callback) => {
      complete = callback;
      resolve({ close, canvas });
    });
  });
  const controller = new AbortController();
  const run = createAiPreview(new File(["original"], "photo.jpg"), controller.signal);
  const { close, canvas } = await ready;
  controller.abort();
  complete(new Blob(["preview"], { type: "image/jpeg" }));
  await assert.rejects(run, { name: "AbortError" });
  assert.equal(close.mock.callCount(), 1);
  assert.equal(canvas.width, 0);
});

test("encoding failures are explicit and still release image resources", async () => {
  const { close } = setup(4000, 3000, (callback) => callback(null));
  await assert.rejects(
    createAiPreview(new File(["original"], "photo.jpg"), new AbortController().signal),
    /Could not encode/,
  );
  assert.equal(close.mock.callCount(), 1);
});

test("HTML image fallback also resizes and releases its temporary source URL", async () => {
  const { canvas, draw } = setup(3000, 2000);
  delete globalThis.createImageBitmap;
  globalThis.Image = class {
    naturalWidth = 3000;
    naturalHeight = 2000;
    async decode() {}
  };
  mock.method(URL, "createObjectURL", () => "blob:original");
  const revoke = mock.method(URL, "revokeObjectURL", () => {});
  await createAiPreview(new File(["original"], "photo.jpg"), new AbortController().signal);
  assert.deepEqual(draw.mock.calls[0].arguments.slice(1), [0, 0, 1024, 683]);
  assert.deepEqual(revoke.mock.calls[0].arguments, ["blob:original"]);
  assert.equal(canvas.width, 0);
});
