import { useCallback, useEffect, useRef, useState } from "react";

import type { CameraIssue } from "../utils/cameraErrors";
import { getEnvironmentIssue, mapCameraError } from "../utils/cameraErrors";
import { captureVideoFrame } from "../utils/image";

export type CameraStatus = "idle" | "starting" | "active" | "error";

interface StartOptions {
  deviceId?: string;
  facing?: "environment" | "user";
}

export function useCamera() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [status, setStatus] = useState<CameraStatus>("idle");
  const [issue, setIssue] = useState<CameraIssue | null>(null);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [activeDeviceId, setActiveDeviceId] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");

  const stopTracks = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);

  const start = useCallback(
    async (options: StartOptions = {}) => {
      const environmentIssue = getEnvironmentIssue();
      if (environmentIssue) {
        setIssue(environmentIssue);
        setStatus("error");
        return;
      }

      const mediaDevices = navigator.mediaDevices;
      const facing = options.facing ?? facingMode;

      setStatus("starting");
      setIssue(null);
      stopTracks();

      const constraints: MediaStreamConstraints = {
        audio: false,
        video: options.deviceId
          ? {
              deviceId: { exact: options.deviceId },
              width: { ideal: 1920 },
              height: { ideal: 1080 },
            }
          : {
              facingMode: { ideal: facing },
              width: { ideal: 1920 },
              height: { ideal: 1080 },
            },
      };

      try {
        const stream = await mediaDevices.getUserMedia(constraints);
        streamRef.current = stream;

        const track = stream.getVideoTracks()[0];
        const settings = track?.getSettings();
        if (settings?.deviceId) setActiveDeviceId(settings.deviceId);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          try {
            await videoRef.current.play();
          } catch {
            /* Autoplay can be deferred until the next user gesture; muted inline playback usually works. */
          }
        }

        setFacingMode(facing);
        setStatus("active");

        try {
          const allDevices = await mediaDevices.enumerateDevices();
          setDevices(allDevices.filter((device) => device.kind === "videoinput"));
        } catch {
          setDevices([]);
        }
      } catch (error) {
        stopTracks();
        setIssue(mapCameraError(error));
        setStatus("error");
      }
    },
    [facingMode, stopTracks],
  );

  const stop = useCallback(() => {
    stopTracks();
    setStatus("idle");
  }, [stopTracks]);

  const switchCamera = useCallback(async () => {
    if (devices.length < 2) return;
    const currentIndex = devices.findIndex((device) => device.deviceId === activeDeviceId);
    const next = devices[(currentIndex + 1) % devices.length];
    await start({ deviceId: next.deviceId });
  }, [activeDeviceId, devices, start]);

  const capture = useCallback(async (): Promise<File> => {
    if (!videoRef.current) throw new Error("The camera preview is not ready yet.");
    return captureVideoFrame(videoRef.current);
  }, []);

  useEffect(() => stopTracks, [stopTracks]);

  return {
    videoRef,
    status,
    issue,
    devices,
    hasMultipleCameras: devices.length > 1,
    start,
    stop,
    switchCamera,
    capture,
  };
}
