import assert from "node:assert/strict";
import { test } from "node:test";
import { runPhotoQueue } from "../src/lib/client/queue.ts";

const photo = (id) => ({ id, file: new File(["original"], `${id}.jpg`) });
const metadata = { keywords: [], fields: [] };
const analysis = { keywords: ["generated"], title: "Title", description: "Description" };
const preview = new Blob(["small preview"], { type: "image/jpeg" });

function deferred() {
  let resolve;
  const promise = new Promise((done) => { resolve = done; });
  return { promise, resolve };
}

function setup(overrides = {}) {
  const states = new Map();
  const history = [];
  const dependencies = {
    readMetadata: async () => metadata,
    createPreview: async () => preview,
    analyze: async () => analysis,
    onState: (id, state) => { states.set(id, state); history.push([id, state.status]); },
    onActive: () => {},
    isSkipped: () => false,
    ...overrides,
  };
  return { dependencies, states, history };
}

test("jobs are sequential and existing keywords bypass both resizing and AI", async () => {
  const started = deferred();
  const release = deferred();
  const reads = [];
  const resized = [];
  let requests = 0;
  const { dependencies, states, history } = setup({
    readMetadata: async (file) => {
      reads.push(file.name);
      return file.name === "tagged.jpg" ? { keywords: ["existing"], fields: [] } : metadata;
    },
    createPreview: async (file) => { resized.push(file.name); return preview; },
    analyze: async (blob) => {
      assert.equal(blob, preview);
      assert.equal(blob instanceof File, false);
      requests++;
      if (requests === 1) { started.resolve(); await release.promise; }
      return analysis;
    },
  });
  const run = runPhotoQueue(
    [photo("first"), photo("tagged"), photo("last")],
    new AbortController().signal,
    dependencies,
  );
  await started.promise;
  assert.deepEqual(reads, ["first.jpg"]);
  release.resolve();
  await run;
  assert.deepEqual(reads, ["first.jpg", "tagged.jpg", "last.jpg"]);
  assert.deepEqual(resized, ["first.jpg", "last.jpg"]);
  assert.equal(requests, 2);
  assert.equal(states.get("tagged").status, "tagged");
  assert.deepEqual(history.filter(([id]) => id === "first").map(([, status]) => status),
    ["reading", "resizing", "analyzing", "analyzed"]);
});

test("read, resize, and AI errors stay per-photo, continue the queue, and can be retried", async () => {
  let failAnalysis = true;
  const { dependencies, states } = setup({
    readMetadata: async (file) => {
      if (file.name === "read.jpg") throw new Error("Metadata failed");
      return metadata;
    },
    createPreview: async (file) => {
      if (file.name === "resize.jpg") throw new Error("Resize failed");
      return new Blob([file.name]);
    },
    analyze: async (blob) => {
      if (await blob.text() === "ai.jpg" && failAnalysis) throw new Error("AI failed");
      return analysis;
    },
  });
  await runPhotoQueue(
    [photo("read"), photo("resize"), photo("ai"), photo("ok")],
    new AbortController().signal,
    dependencies,
  );
  assert.deepEqual(states.get("read"), { status: "error", message: "Metadata failed" });
  assert.deepEqual(states.get("resize"), { status: "error", message: "Resize failed" });
  assert.deepEqual(states.get("ai"), { status: "error", message: "AI failed" });
  assert.equal(states.get("ok").status, "analyzed");
  failAnalysis = false;
  await runPhotoQueue([photo("ai")], new AbortController().signal, dependencies);
  assert.equal(states.get("ai").status, "analyzed");
});

test("cancelling aborts in-flight AI and leaves remaining jobs cancelled without new requests", async () => {
  const started = deferred();
  const controller = new AbortController();
  let calls = 0;
  const { dependencies, states } = setup({
    analyze: async (_, signal) => {
      calls++;
      started.resolve();
      return new Promise((_, reject) => {
        signal.addEventListener("abort", () => reject(signal.reason), { once: true });
      });
    },
  });
  const run = runPhotoQueue([photo("active"), photo("pending")], controller.signal, dependencies);
  await started.promise;
  controller.abort();
  await run;
  assert.equal(calls, 1);
  assert.equal(states.get("active").status, "cancelled");
  assert.equal(states.get("pending").status, "cancelled");
});

test("cancelling while metadata is being read prevents later resizing and uploads", async () => {
  const read = deferred();
  const started = deferred();
  const controller = new AbortController();
  const { dependencies, states } = setup({
    readMetadata: async () => { started.resolve(); return read.promise; },
    createPreview: async () => { assert.fail("Must not resize after cancellation"); },
  });
  const run = runPhotoQueue([photo("active"), photo("pending")], controller.signal, dependencies);
  await started.promise;
  controller.abort();
  read.resolve(metadata);
  await run;
  assert.equal(states.get("active").status, "cancelled");
  assert.equal(states.get("pending").status, "cancelled");
});

test("skipping active and pending photos cancels only the active job and continues to the next", async () => {
  const started = deferred();
  const skipped = new Set();
  let current;
  let calls = 0;
  const { dependencies, states } = setup({
    isSkipped: (id) => skipped.has(id),
    onActive: (_, controller) => { current = controller; },
    analyze: async (_, signal) => {
      calls++;
      if (calls > 1) return analysis;
      started.resolve();
      return new Promise((_, reject) => {
        signal.addEventListener("abort", () => reject(signal.reason), { once: true });
      });
    },
  });
  const run = runPhotoQueue(
    [photo("active"), photo("pending"), photo("next")],
    new AbortController().signal,
    dependencies,
  );
  await started.promise;
  skipped.add("active");
  skipped.add("pending");
  current.abort();
  await run;
  assert.equal(calls, 2);
  assert.equal(states.get("active").status, "skipped");
  assert.equal(states.get("pending").status, "skipped");
  assert.equal(states.get("next").status, "analyzed");
});

test("an unrelated AbortError is an error, not a success-shaped cancellation", async () => {
  const { dependencies, states } = setup({
    analyze: async () => { throw new DOMException("Provider aborted", "AbortError"); },
  });
  await runPhotoQueue([photo("one")], new AbortController().signal, dependencies);
  assert.deepEqual(states.get("one"), { status: "error", message: "Provider aborted" });
});
