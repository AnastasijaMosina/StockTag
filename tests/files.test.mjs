import assert from "node:assert/strict";
import { afterEach, mock, test } from "node:test";
import {
  pickPhotoSources,
  requestPhotoWritePermission,
  saveUpdatedPhoto,
  supportsPhotoFilePicker,
  validatePhotoSources,
} from "../src/lib/client/files.ts";

const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0xff, 0xd9]);
const original = new File([jpeg], "photo.JPEG", {
  type: "image/jpeg",
  lastModified: 100,
});
const updated = new Blob([jpeg, "updated"], { type: "image/jpeg" });

afterEach(() => {
  mock.restoreAll();
  mock.timers.reset();
  delete globalThis.window;
  delete globalThis.document;
});

function mockDownload() {
  const clicked = mock.fn();
  const removed = mock.fn();
  const link = { href: "", download: "", click: clicked, remove: removed };
  globalThis.document = {
    createElement: () => link,
    body: { appendChild: mock.fn() },
  };
  mock.method(URL, "createObjectURL", () => "blob:updated-photo");
  const revoke = mock.method(URL, "revokeObjectURL", () => {});
  mock.timers.enable({ apis: ["setTimeout"] });
  return { link, clicked, removed, revoke };
}

test("native picker is secure-context only and retains selected handles without write permission prompts", async () => {
  assert.equal(supportsPhotoFilePicker(), false);
  const requestPermission = mock.fn();
  const handle = { getFile: async () => original, requestPermission };
  const picker = mock.fn(async () => [handle]);
  globalThis.window = { isSecureContext: false, showOpenFilePicker: picker };
  assert.equal(supportsPhotoFilePicker(), false);
  window.isSecureContext = true;
  assert.equal(supportsPhotoFilePicker(), true);
  const sources = await pickPhotoSources();
  assert.equal(sources[0].file, original);
  assert.equal(sources[0].fileHandle, handle);
  assert.deepEqual(picker.mock.calls[0].arguments[0].types[0].accept, {
    "image/jpeg": [".jpg", ".jpeg"],
  });
  assert.equal(requestPermission.mock.callCount(), 0);
});

test("native picker cancellation and failures propagate without silently switching paths", async () => {
  await assert.rejects(pickPhotoSources(), /Use file upload/);
  const cancelled = new DOMException("Cancelled", "AbortError");
  globalThis.window = {
    isSecureContext: true,
    showOpenFilePicker: async () => { throw cancelled; },
  };
  await assert.rejects(pickPhotoSources(), (error) => error === cancelled);
  window.showOpenFilePicker = undefined;
  await assert.rejects(pickPhotoSources(), /Use file upload/);
});

test("file-input sources accept JPEGs without handles and reject unsupported or disguised files", async () => {
  const sources = await validatePhotoSources([{ file: original }]);
  assert.equal(sources[0].fileHandle, undefined);
  await assert.rejects(
    validatePhotoSources([{ file: new File([jpeg], "photo.png") }]),
    /not a JPEG/,
  );
  await assert.rejects(
    validatePhotoSources([{ file: new File(["not jpeg"], "photo.jpg") }]),
    /valid .jpg or .jpeg/,
  );
});

test("explicit write permission checks existing grants and requests readwrite only if needed", async () => {
  const requestPermission = mock.fn(async () => "denied");
  const handle = {
    queryPermission: mock.fn(async () => "granted"),
    requestPermission,
  };
  assert.equal(await requestPhotoWritePermission(handle), "granted");
  assert.equal(requestPermission.mock.callCount(), 0);
  handle.queryPermission = async () => "prompt";
  assert.equal(await requestPhotoWritePermission(handle), "denied");
  assert.deepEqual(requestPermission.mock.calls[0].arguments, [{ mode: "readwrite" }]);
});

test("saving without a handle requests a distinctly named copy and releases its URL later", async () => {
  const { link, clicked, removed, revoke } = mockDownload();
  const result = await saveUpdatedPhoto({ file: original }, updated);
  assert.equal(result.destination, "download");
  assert.equal(result.fileName, "photo-stocktag.jpg");
  assert.match(result.message, /original was not changed/);
  assert.equal(link.download, result.fileName);
  assert.equal(clicked.mock.callCount(), 1);
  assert.equal(removed.mock.callCount(), 1);
  assert.equal(revoke.mock.callCount(), 0);
  mock.timers.tick(60_000);
  assert.equal(revoke.mock.callCount(), 1);
});

test("denied or revoked write access downloads a copy without prompting or writing", async () => {
  mockDownload();
  const requestPermission = mock.fn();
  const createWritable = mock.fn();
  const fileHandle = {
    queryPermission: async () => "denied",
    requestPermission,
    createWritable,
  };
  const result = await saveUpdatedPhoto({ file: original, fileHandle }, updated);
  assert.equal(result.destination, "download");
  assert.equal(requestPermission.mock.callCount(), 0);
  assert.equal(createWritable.mock.callCount(), 0);
});

test("granted access writes updated bytes and reports original success only after closing", async () => {
  const events = [];
  const fileHandle = {
    queryPermission: async () => "granted",
    getFile: async () => original,
    createWritable: async () => ({
      write: async (bytes) => { assert.equal(bytes, updated); events.push("write"); },
      close: async () => { events.push("close"); },
    }),
  };
  const result = await saveUpdatedPhoto({ file: original, fileHandle }, updated);
  assert.deepEqual(events, ["write", "close"]);
  assert.equal(result.destination, "original");
});

test("external changes and invalid output prevent original writes", async () => {
  const createWritable = mock.fn();
  const fileHandle = {
    queryPermission: async () => "granted",
    getFile: async () => new File([jpeg], "photo.JPEG", { lastModified: 200 }),
    createWritable,
  };
  await assert.rejects(
    saveUpdatedPhoto({ file: original, fileHandle }, updated),
    /changed after selection/,
  );
  await assert.rejects(
    saveUpdatedPhoto({ file: original, fileHandle }, new Blob(["error response"])),
    /valid .jpg or .jpeg/,
  );
  assert.equal(createWritable.mock.callCount(), 0);
});

test("write and close failures abort and surface errors instead of reporting success or downloading", async () => {
  for (const step of ["write", "close"]) {
    const failure = new Error(`${step} failed`);
    const abort = mock.fn(async () => {});
    const fileHandle = {
      queryPermission: async () => "granted",
      getFile: async () => original,
      createWritable: async () => ({
        write: async () => { if (step === "write") throw failure; },
        close: async () => { if (step === "close") throw failure; },
        abort,
      }),
    };
    await assert.rejects(
      saveUpdatedPhoto({ file: original, fileHandle }, updated),
      (error) => error === failure,
    );
    assert.equal(abort.mock.callCount(), 1);
  }
});
