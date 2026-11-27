import { ImageUp, UploadCloud } from "lucide-react";
import { useRef, useState } from "react";

import { ACCEPT_ATTRIBUTE, DEFAULT_MAX_SIZE_MB } from "../utils/image";

interface ImageUploaderProps {
  onSelect: (file: File) => void;
  disabled?: boolean;
  compact?: boolean;
  maxSizeMb?: number;
}

export function ImageUploader({
  onSelect,
  disabled = false,
  compact = false,
  maxSizeMb = DEFAULT_MAX_SIZE_MB,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const dragDepth = useRef(0);

  const handleFiles = (files: FileList | null) => {
    const file = files?.[0];
    if (file) onSelect(file);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div
      onDragEnter={(event) => {
        event.preventDefault();
        dragDepth.current += 1;
        if (!disabled) setDragging(true);
      }}
      onDragOver={(event) => event.preventDefault()}
      onDragLeave={(event) => {
        event.preventDefault();
        dragDepth.current = Math.max(0, dragDepth.current - 1);
        if (dragDepth.current === 0) setDragging(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        dragDepth.current = 0;
        setDragging(false);
        if (!disabled) handleFiles(event.dataTransfer.files);
      }}
      className={`relative flex h-full flex-col items-center justify-center gap-2 rounded-3xl border border-dashed p-6 text-center transition-colors ${
        dragging
          ? "border-jade bg-sage/70"
          : "border-line bg-white hover:border-jade/50 hover:bg-sage/30"
      } ${disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"} ${compact ? "py-6" : "py-10"}`}
      onClick={() => !disabled && inputRef.current?.click()}
      onKeyDown={(event) => {
        if (!disabled && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          inputRef.current?.click();
        }
      }}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-label="Upload a waste image"
    >
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT_ATTRIBUTE}
        className="hidden"
        disabled={disabled}
        onChange={(event) => handleFiles(event.target.files)}
      />

      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sage text-pine">
        {compact ? (
          <ImageUp className="h-5 w-5" aria-hidden="true" />
        ) : (
          <UploadCloud className="h-6 w-6" aria-hidden="true" />
        )}
      </span>

      <p className="text-sm font-semibold text-forest">
        {dragging ? "Drop the image here" : "Upload an image"}
      </p>
      <p className="text-xs text-ink/55">
        Drag &amp; drop or click to browse · JPG, PNG, WEBP · up to {maxSizeMb} MB
      </p>
    </div>
  );
}
