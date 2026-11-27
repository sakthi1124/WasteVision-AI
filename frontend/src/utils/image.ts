export const ACCEPTED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
export const ACCEPT_ATTRIBUTE = ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp";
export const DEFAULT_MAX_SIZE_MB = 10;
export const CAPTURE_MAX_DIMENSION = 1600;
export const CAPTURE_QUALITY = 0.9;

export interface FileValidationResult {
  ok: boolean;
  message?: string;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function validateImageFile(file: File, maxBytes: number): FileValidationResult {
  if (!file) return { ok: false, message: "No file was selected." };

  const type = (file.type || "").toLowerCase();
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  const extensionAllowed = ["jpg", "jpeg", "png", "webp"].includes(extension);

  if (!ACCEPTED_TYPES.includes(type) && !(type === "" && extensionAllowed)) {
    return {
      ok: false,
      message: "Unsupported file type. Please use a JPG, PNG or WEBP image.",
    };
  }

  if (file.size === 0) {
    return { ok: false, message: "That file is empty. Please choose another image." };
  }

  if (file.size > maxBytes) {
    return {
      ok: false,
      message: `That image is ${formatBytes(file.size)}. Please use a file under ${formatBytes(maxBytes)}.`,
    };
  }

  return { ok: true };
}

function canvasToBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Could not process the captured image"))),
      "image/jpeg",
      quality,
    );
  });
}

/** Draw a video frame onto a canvas and return a compressed JPEG file. */
export async function captureVideoFrame(
  video: HTMLVideoElement,
  maxDimension = CAPTURE_MAX_DIMENSION,
  quality = CAPTURE_QUALITY,
): Promise<File> {
  const width = video.videoWidth;
  const height = video.videoHeight;
  if (!width || !height) {
    throw new Error("The camera frame is not ready yet. Please try again.");
  }

  const scale = Math.min(1, maxDimension / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);

  const context = canvas.getContext("2d");
  if (!context) throw new Error("Your browser could not process the camera image.");

  context.drawImage(video, 0, 0, canvas.width, canvas.height);
  const blob = await canvasToBlob(canvas, quality);
  return new File([blob], `wastevision-${Date.now()}.jpg`, { type: "image/jpeg" });
}

export function previewUrlFor(file: File): string {
  return URL.createObjectURL(file);
}
