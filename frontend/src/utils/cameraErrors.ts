export type CameraErrorCode =
  | "insecure"
  | "unsupported"
  | "denied"
  | "not_found"
  | "in_use"
  | "unknown";

export interface CameraIssue {
  code: CameraErrorCode;
  title: string;
  message: string;
  hint?: string;
}

/** Camera APIs require a secure context (HTTPS or localhost). */
export function isSecureCameraContext(): boolean {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  const isLoopback = host === "localhost" || host === "127.0.0.1" || host === "::1";
  return window.isSecureContext !== false || isLoopback;
}

export function isCameraSupported(): boolean {
  return (
    typeof navigator !== "undefined" &&
    !!navigator.mediaDevices &&
    typeof navigator.mediaDevices.getUserMedia === "function"
  );
}

/** Problems that make the camera unusable before permission is even requested. */
export function getEnvironmentIssue(): CameraIssue | null {
  if (!isSecureCameraContext()) {
    return {
      code: "insecure",
      title: "Camera needs a secure connection",
      message:
        "Browsers only allow camera access over HTTPS or on localhost. Open the app on https:// or run it locally at http://localhost:5173.",
      hint: "You can still upload a photo instead.",
    };
  }

  if (!isCameraSupported()) {
    return {
      code: "unsupported",
      title: "Camera not supported in this browser",
      message:
        "This browser does not expose camera access. Try a recent version of Chrome, Edge, Safari or Firefox.",
      hint: "You can still upload a photo instead.",
    };
  }

  return null;
}

export function mapCameraError(error: unknown): CameraIssue {
  const name = error instanceof DOMException ? error.name : "";

  switch (name) {
    case "NotAllowedError":
    case "SecurityError":
      return {
        code: "denied",
        title: "Camera permission was blocked",
        message:
          "WasteVision needs camera permission to scan an item. Allow camera access for this site in your browser settings, then try again.",
        hint: "Uploads work without camera permission.",
      };
    case "NotFoundError":
    case "DevicesNotFoundError":
      return {
        code: "not_found",
        title: "No camera detected",
        message:
          "We could not find a camera on this device. Connect a camera or upload a photo of the item instead.",
        hint: "You can still upload a photo instead.",
      };
    case "OverconstrainedError":
    case "ConstraintNotSatisfiedError":
      return {
        code: "not_found",
        title: "Requested camera is unavailable",
        message:
          "This device does not offer the requested camera. Try the camera switch button or upload a photo instead.",
        hint: "You can still upload a photo instead.",
      };
    case "NotReadableError":
    case "TrackStartError":
      return {
        code: "in_use",
        title: "Camera is busy",
        message: "Another application is already using the camera. Close it, then try again.",
        hint: "You can still upload a photo instead.",
      };
    default:
      break;
  }

  return (
    getEnvironmentIssue() ?? {
      code: "unknown",
      title: "Camera could not be started",
      message:
        "Something prevented the camera from opening. Try reloading the page or upload a photo instead.",
      hint: "You can still upload a photo instead.",
    }
  );
}
