import type { ReactNode, RefObject } from "react";

interface CameraPreviewProps {
  videoRef: RefObject<HTMLVideoElement>;
  active: boolean;
  children?: ReactNode;
}

/** Live camera viewport with a scanning frame guide. */
export function CameraPreview({ videoRef, active, children }: CameraPreviewProps) {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-forest">
      <video
        ref={videoRef}
        className="h-full max-h-[62vh] w-full object-cover sm:max-h-[52vh]"
        style={{ aspectRatio: "4 / 3" }}
        playsInline
        muted
        autoPlay
        aria-label="Live camera preview"
      />

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-forest/30 via-transparent to-forest/45" />

      <div className="pointer-events-none absolute inset-6 sm:inset-10">
        <div className="relative h-full w-full rounded-2xl border border-white/30">
          <span className="absolute -left-0.5 -top-0.5 h-7 w-7 rounded-tl-xl border-l-2 border-t-2 border-lime" />
          <span className="absolute -right-0.5 -top-0.5 h-7 w-7 rounded-tr-xl border-r-2 border-t-2 border-lime" />
          <span className="absolute -bottom-0.5 -left-0.5 h-7 w-7 rounded-bl-xl border-b-2 border-l-2 border-lime" />
          <span className="absolute -bottom-0.5 -right-0.5 h-7 w-7 rounded-br-xl border-b-2 border-r-2 border-lime" />
          {active && (
            <span className="absolute inset-x-1 top-0 h-0.5 rounded-full bg-lime/70 animate-scanline" />
          )}
        </div>
      </div>

      <p className="pointer-events-none absolute inset-x-0 top-3 text-center text-[11px] font-medium uppercase tracking-[0.2em] text-white/80">
        Place one item inside the frame
      </p>

      {children}
    </div>
  );
}
