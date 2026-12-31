"use client";

import React, { useRef, useState, useEffect } from "react";
import { Trash2, Camera, Loader2, AlertCircle, X, Sparkles } from "lucide-react";

interface ImageUploaderProps {
  currentImageUrl?: string | null;
  onImageChange: (imageUrl: string | null) => void;
  folder?: string;
  aspectRatio?: "square" | "circle" | "cover" | "wide";
  maxTargetKB?: number;
  label?: string;
  className?: string;
}

async function compressImage(file: File, targetKB: number): Promise<File> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onerror = () => reject(new Error("Unable to read file."));

    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onerror = () => reject(new Error("Invalid image format."));

      img.onload = () => {
        const MAX_DIMENSION = 1000;
        let { width, height } = img;

        if (width > height) {
          if (width > MAX_DIMENSION) {
            height = Math.round((height * MAX_DIMENSION) / width);
            width = MAX_DIMENSION;
          }
        } else {
          if (height > MAX_DIMENSION) {
            width = Math.round((width * MAX_DIMENSION) / height);
            height = MAX_DIMENSION;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (!ctx) return resolve(file);

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, width, height);

        const targetBytes = targetKB * 1024;
        let quality = 0.85;

        const tryCompress = (q: number) => {
          canvas.toBlob(
            (blob) => {
              if (!blob) return resolve(file);
              if (blob.size <= targetBytes || q <= 0.35) {
                const compressedFile = new File(
                  [blob],
                  `${file.name.replace(/\.[^/.]+$/, "")}.webp`,
                  { type: "image/webp" }
                );
                resolve(compressedFile);
              } else {
                tryCompress(Math.max(0.35, q - 0.15));
              }
            },
            "image/webp",
            q
          );
        };

        tryCompress(quality);
      };
    };
  });
}

export default function ImageUploader({
  currentImageUrl = null,
  onImageChange,
  folder = "avatars",
  aspectRatio = "square",
  maxTargetKB = 150,
  label = "Upload Photo",
  className = "",
}: ImageUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(currentImageUrl);
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Track local object URLs to prevent browser memory leaks
  const objectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    setPreview(currentImageUrl);
  }, [currentImageUrl]);

  // Clean up object URLs on component unmount
  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setStatusMessage(null);

    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
    if (!allowedTypes.includes(file.type)) {
      setError("Use JPG, PNG, or WebP");
      if (fileInputRef.current) fileInputRef.current.value = "";
      setTimeout(() => setError(null), 4000);
      return;
    }

    setIsProcessing(true);

    try {
      const originalSizeKB = Math.round(file.size / 1024);
      const compressedFile = await compressImage(file, maxTargetKB);
      const newSizeKB = Math.round(compressedFile.size / 1024);

      if (originalSizeKB > newSizeKB) {
        setStatusMessage(`${originalSizeKB}KB → ${newSizeKB}KB`);
        setTimeout(() => setStatusMessage(null), 4000);
      }

      // Clear previous object URL if any exists
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }

      const localPreviewUrl = URL.createObjectURL(compressedFile);
      objectUrlRef.current = localPreviewUrl;
      setPreview(localPreviewUrl);

      const formData = new FormData();
      formData.append("file", compressedFile);
      formData.append("folder", folder);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      const resolvedUrl = data.url || data.fileUrl;

      if (!res.ok || !data.success || !resolvedUrl) {
        throw new Error(data.message || "Upload failed");
      }

      // Successfully uploaded to Cloudinary! Update preview with remote secure URL
      setPreview(resolvedUrl);
      onImageChange(resolvedUrl);
    } catch (err: unknown) {
      setPreview(currentImageUrl || null);
      setError(err instanceof Error ? err.message : "Upload failed");
      setTimeout(() => setError(null), 4000);
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setPreview(null);
    onImageChange(null);
    setStatusMessage(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const isCircle = aspectRatio === "circle";
  const shapeClasses = isCircle
    ? "w-20 h-20 sm:w-24 sm:h-24 rounded-full"
    : aspectRatio === "square"
      ? "w-24 h-24 sm:w-28 sm:h-28 rounded-2xl"
      : aspectRatio === "cover"
        ? "w-full h-44 rounded-2xl"
        : "w-full h-32 rounded-xl";

  return (
    <div className={`relative inline-flex flex-col items-center select-none shrink-0 ${className}`}>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        accept="image/png, image/jpeg, image/webp"
        className="hidden"
      />

      {/* Frame Container */}
      <div
        onClick={() => !isProcessing && fileInputRef.current?.click()}
        className={`group relative overflow-hidden bg-muted/40 border-2 border-border/80 hover:border-primary/70 cursor-pointer flex items-center justify-center transition-colors duration-150 shadow-sm ${shapeClasses}`}
      >
        {isProcessing ? (
          <div className="absolute inset-0 bg-background/90 flex flex-col items-center justify-center text-primary z-20">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
            <span className="mt-1 text-[8px] font-mono font-bold tracking-widest uppercase">
              Uploading
            </span>
          </div>
        ) : preview ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview}
              alt="Avatar Preview"
              className="h-full w-full object-cover object-center pointer-events-none"
            />

            {/* Action Strip: clean corner badge for circle avatars, hover overlay for others */}
            {isCircle ? (
              <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-1.5 transition-opacity duration-150 z-10">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                  aria-label="Change Photo"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/25 hover:bg-white/40 text-white transition-colors cursor-pointer"
                  title="Change Photo"
                >
                  <Camera className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleRemove}
                  aria-label="Remove Photo"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-destructive/85 hover:bg-destructive text-white transition-colors cursor-pointer"
                  title="Remove Photo"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="absolute inset-x-0 bottom-0 sm:inset-0 bg-gradient-to-t from-black/75 via-black/40 to-transparent sm:bg-black/50 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 flex items-center justify-center gap-2 py-1.5 sm:py-0 transition-opacity duration-150 z-10">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                  aria-label="Change Photo"
                  className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-white/25 hover:bg-white/40 text-white transition-colors cursor-pointer backdrop-blur-xs"
                  title="Change Photo"
                >
                  <Camera className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleRemove}
                  aria-label="Remove Photo"
                  className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-destructive/85 hover:bg-destructive text-white transition-colors cursor-pointer backdrop-blur-xs"
                  title="Remove Photo"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center p-2 text-center text-muted-foreground group-hover:text-primary transition-colors duration-150">
            <Camera className="h-6 w-6 mb-1 text-muted-foreground/80 group-hover:text-primary transition-colors" />
            <span className="text-[10px] font-bold uppercase tracking-wider leading-tight">
              {label}
            </span>
          </div>
        )}
      </div>

      {/* Corner camera FAB for circular avatars */}
      {isCircle && !isProcessing ? (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          aria-label="Update profile photo"
          className="absolute bottom-0 right-0 z-20 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground ring-2 ring-card shadow-sm hover:opacity-90 transition cursor-pointer"
        >
          <Camera className="h-3.5 w-3.5" />
        </button>
      ) : null}

      {/* Floating Status / Compression Tag */}
      {statusMessage && !error && (
        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 z-20 pointer-events-none whitespace-nowrap flex items-center gap-1 rounded-full bg-emerald-600 text-white px-2 py-0.5 text-[9px] font-mono font-bold shadow-sm">
          <Sparkles className="h-2.5 w-2.5" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Floating Error Badge */}
      {error && (
        <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 z-30 whitespace-nowrap flex items-center gap-1 rounded-full bg-destructive text-destructive-foreground px-2.5 py-0.5 text-[9px] font-bold shadow-md">
          <AlertCircle className="h-2.5 w-2.5 shrink-0" />
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="ml-0.5 hover:opacity-80 cursor-pointer"
          >
            <X className="h-2.5 w-2.5" />
          </button>
        </div>
      )}
    </div>
  );
}