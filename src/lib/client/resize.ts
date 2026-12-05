"use client";

export async function createAiPreview(file: File, signal: AbortSignal): Promise<Blob> {
  signal.throwIfAborted();
  let image: CanvasImageSource;
  let width: number;
  let height: number;
  let dispose: () => void;

  if (typeof createImageBitmap === "function") {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    image = bitmap;
    width = bitmap.width;
    height = bitmap.height;
    dispose = () => bitmap.close();
  } else {
    const url = URL.createObjectURL(file);
    const element = new Image();
    element.src = url;
    try {
      await element.decode();
    } catch (error) {
      URL.revokeObjectURL(url);
      throw error;
    }
    image = element;
    width = element.naturalWidth;
    height = element.naturalHeight;
    dispose = () => URL.revokeObjectURL(url);
  }

  let canvas: HTMLCanvasElement | undefined;
  try {
    signal.throwIfAborted();
    if (width <= 0 || height <= 0) throw new Error("The JPEG has invalid image dimensions.");
    const scale = Math.min(1, 1024 / Math.max(width, height));
    const previewCanvas = document.createElement("canvas");
    canvas = previewCanvas;
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Could not create the AI preview canvas.");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const preview = await new Promise<Blob>((resolve, reject) => {
      previewCanvas.toBlob(
        (blob) => blob ? resolve(blob) : reject(new Error("Could not encode the AI preview as JPEG.")),
        "image/jpeg",
        0.85,
      );
    });
    signal.throwIfAborted();
    return preview;
  } finally {
    dispose();
    if (canvas) {
      canvas.width = 0;
      canvas.height = 0;
    }
  }
}
