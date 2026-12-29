"use client";

import {
  Check,
  FileText,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  Trash2,
  UploadCloud,
} from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";

import {
  formatFileSize,
  validateAssetFile,
  type StagedAsset,
} from "@/lib/orders/brief";
import { cn } from "@/lib/utils/cn";

const ACCEPT =
  "image/png,image/jpeg,image/webp,image/svg+xml,application/pdf,.png,.jpg,.jpeg,.webp,.svg,.pdf";

const MAX_FILES = 8;

type AssetDropzoneProps = {
  assets: StagedAsset[];
  onChange: (next: StagedAsset[]) => void;
};

function createAssetId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `asset-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function makePreviewUrl(file: File) {
  if (file.type.startsWith("image/") && file.type !== "image/svg+xml") {
    return URL.createObjectURL(file);
  }
  return undefined;
}

export function AssetDropzone({ assets, onChange }: AssetDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const timersRef = useRef<number[]>([]);
  const assetsRef = useRef<StagedAsset[]>(assets);
  const [dragging, setDragging] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [replaceTargetId, setReplaceTargetId] = useState<string | null>(null);

  useEffect(() => {
    assetsRef.current = assets;
  }, [assets]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const timer of timers) {
        window.clearTimeout(timer);
      }
      for (const asset of assetsRef.current) {
        if (asset.previewUrl) URL.revokeObjectURL(asset.previewUrl);
      }
    };
  }, []);

  function updateAsset(id: string, patch: Partial<StagedAsset>) {
    const next = assetsRef.current.map((asset) =>
      asset.id === id ? { ...asset, ...patch } : asset,
    );
    assetsRef.current = next;
    onChange(next);
  }

  function queueUpload(asset: StagedAsset) {
    const timer = window.setTimeout(() => {
      updateAsset(asset.id, { status: "uploaded" });
    }, 650);
    timersRef.current.push(timer);
  }

  function addFiles(fileList: FileList | File[]) {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    const nextErrors: string[] = [];
    const accepted: File[] = [];

    for (const file of files) {
      const validationError = validateAssetFile(file);
      if (validationError) {
        nextErrors.push(validationError);
      } else {
        accepted.push(file);
      }
    }

    const existing = assetsRef.current;
    const targetId = replaceTargetId;
    const capacity = targetId
      ? MAX_FILES
      : Math.max(0, MAX_FILES - existing.length);
    const acceptedWithinLimit = targetId
      ? accepted.slice(0, 1)
      : accepted.slice(0, capacity);

    if (accepted.length > acceptedWithinLimit.length) {
      nextErrors.push(`You can stage up to ${MAX_FILES} files at a time.`);
    }

    let next = [...existing];

    if (targetId && acceptedWithinLimit.length > 0) {
      const oldAsset = next.find((asset) => asset.id === targetId);
      if (oldAsset?.previewUrl) URL.revokeObjectURL(oldAsset.previewUrl);
      next = next.filter((asset) => asset.id !== targetId);
    }

    const newAssets = acceptedWithinLimit.map<StagedAsset>((file) => ({
      id: createAssetId(),
      name: file.name,
      size: file.size,
      type: file.type,
      status: "uploading",
      previewUrl: makePreviewUrl(file),
    }));

    next = [...next, ...newAssets];
    assetsRef.current = next;
    onChange(next);
    for (const asset of newAssets) queueUpload(asset);
    setErrors(nextErrors);
    setReplaceTargetId(null);
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    if (event.target.files) addFiles(event.target.files);
    event.target.value = "";
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    if (event.dataTransfer.files) addFiles(event.dataTransfer.files);
  }

  function removeAsset(id: string) {
    const asset = assetsRef.current.find((item) => item.id === id);
    if (asset?.previewUrl) URL.revokeObjectURL(asset.previewUrl);
    const next = assetsRef.current.filter((item) => item.id !== id);
    assetsRef.current = next;
    onChange(next);
  }

  function startReplace(id: string) {
    setReplaceTargetId(id);
    inputRef.current?.click();
  }

  return (
    <div className="min-w-0">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[13px] font-bold text-[#111827]">
          Logos, photos &amp; references
        </p>
        <span className="text-[11px] font-medium text-neutral-500">
          {assets.length}/{MAX_FILES} files
        </span>
      </div>
      <p className="mt-1 text-xs leading-relaxed text-neutral-600">
        Logos/marks: PNG, SVG, PDF · Photos: JPG, PNG, WebP · Optional
        screenshots. Up to 10 MB each.
      </p>

      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={(event) => {
          if (event.currentTarget.contains(event.relatedTarget as Node)) return;
          setDragging(false);
        }}
        onDrop={handleDrop}
        className={cn(
          "mt-2.5 rounded-2xl border border-dashed p-4 transition-[border-color,background-color,box-shadow] duration-200",
          dragging
            ? "border-[#C49A1A] bg-[#FAF8F3] shadow-[0_0_0_3px_rgba(196,154,26,0.14)]"
            : "border-[#D1D5DB] bg-white hover:border-[#C49A1A]/75 hover:bg-[#FAF8F3]/60",
        )}
      >
        <div className="flex flex-col items-center gap-2 text-center sm:flex-row sm:text-left">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FAF8F3] text-[#C49A1A] ring-1 ring-[#E5E7EB]"
          >
            <UploadCloud className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-[#111827]">
              Drag &amp; drop files here, or choose from your device
            </p>
            <p className="mt-0.5 text-[11px] text-neutral-500">
              Previews appear instantly. Filenames are added to your brief.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setReplaceTargetId(null);
              inputRef.current?.click();
            }}
            className="mt-1 inline-flex min-h-9 shrink-0 items-center justify-center rounded-full border border-[#111827] bg-white px-4 py-1.5 text-xs font-bold text-[#111827] transition-colors hover:bg-[#111827] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A1A] focus-visible:ring-offset-2 sm:mt-0"
          >
            Choose files
          </button>
        </div>
        <input
          ref={inputRef}
          id="brief-assets"
          type="file"
          multiple
          accept={ACCEPT}
          onChange={handleInputChange}
          className="sr-only"
          tabIndex={-1}
        />
      </div>

      {errors.length > 0 ? (
        <ul
          role="alert"
          className="mt-2 space-y-1 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
        >
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      ) : null}

      {assets.length > 0 ? (
        <ul className="mt-3 space-y-2" aria-label="Staged files">
          {assets.map((asset) => (
            <li
              key={asset.id}
              className="field-reveal flex min-w-0 items-center gap-3 rounded-2xl border border-[#E5E7EB] bg-white p-2.5"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#FAF8F3]">
                {asset.previewUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={asset.previewUrl}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : asset.type === "application/pdf" ||
                  asset.name.toLowerCase().endsWith(".pdf") ? (
                  <FileText
                    className="h-4 w-4 text-[#C49A1A]"
                    aria-hidden="true"
                  />
                ) : (
                  <ImageIcon
                    className="h-4 w-4 text-[#C49A1A]"
                    aria-hidden="true"
                  />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-[#111827]">
                  {asset.name}
                </p>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-neutral-500">
                  <span>{formatFileSize(asset.size)}</span>
                  {asset.status === "uploading" ? (
                    <span className="inline-flex items-center gap-1 font-medium text-[#7a6112]">
                      <Loader2
                        className="h-3 w-3 animate-spin"
                        aria-hidden="true"
                      />
                      Uploading…
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                      <Check className="h-3 w-3" aria-hidden="true" />
                      Uploaded
                    </span>
                  )}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => startReplace(asset.id)}
                  aria-label={`Replace ${asset.name}`}
                  title="Replace file"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-[#FAF8F3] hover:text-[#111827] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A1A]"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => removeAsset(asset.id)}
                  aria-label={`Remove ${asset.name}`}
                  title="Remove file"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
