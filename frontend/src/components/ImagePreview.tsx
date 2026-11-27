import { RefreshCw, Trash2 } from "lucide-react";

import { formatBytes } from "../utils/image";

interface ImagePreviewProps {
  src: string;
  fileName?: string;
  fileSize?: number;
  onReplace: () => void;
  onRemove: () => void;
}

export function ImagePreview({ src, fileName, fileSize, onReplace, onRemove }: ImagePreviewProps) {
  return (
    <figure className="space-y-3">
      <div className="relative overflow-hidden rounded-3xl bg-forest/5">
        <img
          src={src}
          alt="Waste item ready for analysis"
          className="max-h-[58vh] w-full object-contain"
        />
        <div className="absolute right-3 top-3 flex gap-2">
          <button
            type="button"
            onClick={onReplace}
            className="flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-2 text-xs font-semibold text-forest shadow-sm transition hover:bg-white"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Replace
          </button>
          <button
            type="button"
            onClick={onRemove}
            className="flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-2 text-xs font-semibold text-red-600 shadow-sm transition hover:bg-white"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Remove
          </button>
        </div>
      </div>

      <figcaption className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-ink/55">
        <span className="truncate">{fileName ?? "Captured image"}</span>
        {typeof fileSize === "number" && <span>{formatBytes(fileSize)}</span>}
      </figcaption>
    </figure>
  );
}
