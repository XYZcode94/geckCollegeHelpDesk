"use client";

import React, { useRef, useState } from "react";
import { Upload, X, Trash2, Camera, Loader2, CheckCircle2 } from "lucide-react";

interface ImageUploaderProps {
  currentImageUrl?: string | null;
  onImageChange: (imageUrl: string | null) => void;
  aspectRatio?: "square" | "cover" | "wide";
  maxSizeMB?: number;
  label?: string;
  className?: string;
}

export default function ImageUploader({
  currentImageUrl = null,
  onImageChange,
  aspectRatio = "square",
  maxSizeMB = 4,
  label = "Upload Image",
  className = "",
}: ImageUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(currentImageUrl || null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);

    // Format Validation
    if (!["image/jpeg", "image/png", "image/webp", "image/jpg"].includes(file.type)) {
      setError("Please select a valid image (JPEG, PNG, WebP).");
      return;
    }

    // Size Validation
    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`Image size exceeds ${maxSizeMB}MB.`);
      return;
    }

    setIsProcessing(true);
    try {
      // Convert to Base64 / Data URI (Can also be swapped to direct Cloudinary/S3 API upload)
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setPreview(base64String);
        onImageChange(base64String);
        setIsProcessing(false);
      };
      reader.readAsDataURL(file);
    } catch {
      setError("Failed to process image file.");
      setIsProcessing(false);
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPreview(null);
    onImageChange(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const aspectClass =
    aspectRatio === "square"
      ? "w-28 h-28 sm:w-32 sm:h-32 rounded-full"
      : aspectRatio === "cover"
      ? "w-full h-44 rounded-2xl"
      : "w-full h-32 rounded-xl";

  return (
    <div className={`space-y-2 ${className}`}>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        accept="image/png, image/jpeg, image/webp"
        className="hidden"
      />

      <div
        onClick={() => fileInputRef.current?.click()}
        className={`group relative overflow-hidden border-2 border-dashed border-border hover:border-indigo-500/60 bg-muted/30 cursor-pointer flex flex-col items-center justify-center transition-all ${aspectClass}`}
      >
        {preview ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview}
              alt="Uploaded visual"
              className="w-full h-full object-cover"
            />
            {/* Hover overlay with action buttons */}
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2 transition-opacity">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                className="p-2 rounded-full bg-white/20 hover:bg-white/40 text-white backdrop-blur-sm"
                title="Change Photo"
              >
                <Camera className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleRemove}
                className="p-2 rounded-full bg-red-600/80 hover:bg-red-600 text-white backdrop-blur-sm"
                title="Remove Photo"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center p-3 text-center text-muted-foreground group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
            {isProcessing ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : (
              <>
                <Camera className="h-6 w-6 mb-1" />
                <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
              </>
            )}
          </div>
        )}
      </div>

      {error && <p className="text-[11px] text-destructive font-medium">{error}</p>}
    </div>
  );
}