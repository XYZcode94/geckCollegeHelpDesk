"use client";

import React, { useEffect, useState, useRef, use } from "react";
import Link from "next/link";
import { 
  ArrowLeft, 
  Sparkles, 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Loader2, 
  AlertCircle, 
  ZoomIn, 
  ZoomOut,
  ImageOff
} from "lucide-react";
import { galleryAlbums } from "@/data/galleryData";

const SkeletonCard = ({ height }: { height: number }) => (
  <div
    className="w-full rounded-2xl bg-gradient-to-r from-muted/50 via-muted to-muted/50 animate-pulse"
    style={{ height }}
  />
);

// 🌟 FOOLPROOF IMAGE LOADER 🌟
// Forces Google Drive to return a high-res image without blocking it
const getHighResImage = (photo: any) => {
  if (!photo) return "";
  if (photo.thumbnail) {
    // Safely replace whatever sizing parameter Google added with =s0 (original size)
    return photo.thumbnail.replace(/=s\d+.*/, "=s0");
  }
  // Ultimate fallback using Google's direct sizing endpoint
  return `https://drive.google.com/thumbnail?id=${photo.id}&sz=w1920-h1080`;
};

export default function DedicatedEventGalleryPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = use(params);
  
  const album = galleryAlbums.find((a) => a.id === eventId);
  const heading = album ? album.title : eventId.replace(/([A-Z])/g, " $1").replace(/^./, (str) => str.toUpperCase());

  const [photos, setPhotos] = useState<any[]>([]);
  const [columns, setColumns] = useState<any[][]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isZoomed, setIsZoomed] = useState(false);
  const [hasImageError, setHasImageError] = useState(false); 
  
  const loadMoreRef = useRef(null);

  const SkeletonMasonry = ({ columns = 5 }) => {
    const heights = [180, 260, 220, 300, 200, 240];

    return (
      <div className="flex gap-4">
        {Array.from({ length: columns }).map((_, col) => (
          <div key={col} className="flex-1 flex flex-col gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonCard
                key={i}
                height={heights[(i + col) % heights.length]}
              />
            ))}
          </div>
        ))}
      </div>
    );
  };

  const getColumnCount = () => {
    if (typeof window === "undefined") return 4;
    if (window.innerWidth >= 1024) return 4;
    if (window.innerWidth >= 640) return 3;
    return 2;
  };

  const distributeImages = (images: any[], count: number) => {
    const cols: any[][] = Array.from({ length: count }, () => []);
    images.forEach((img, i) => cols[i % count].push(img));
    return cols;
  };

  const fetchGallery = async () => {
    if (loading || !hasMore) return;

    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/gallery/${eventId}?page=${page}&limit=50`);
      if (!res.ok) throw new Error("Failed to fetch gallery images.");
      
      const data = await res.json();

      if (data.success) {
        const updated = [...photos, ...data.images];
        setPhotos(updated);
        setColumns(distributeImages(updated, getColumnCount()));
        setHasMore(data.hasMore);
        setPage((p) => p + 1);
      } else {
        throw new Error(data.message || "Invalid event");
      }
    } catch (e: any) {
      console.error("Gallery fetch failed", e);
      setError(e.message || "Failed to load album.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGallery();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!loadMoreRef.current || selectedIndex !== null) return;
    if (!hasMore || loading) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) fetchGallery();
      },
      { rootMargin: "300px" }
    );

    observer.observe(loadMoreRef.current);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasMore, loading, selectedIndex]);

  const goNext = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setIsZoomed(false);
    setHasImageError(false);
    if (selectedIndex !== null && selectedIndex < photos.length - 1) {
      setSelectedIndex(selectedIndex + 1);
    }
  };

  const goPrev = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setIsZoomed(false);
    setHasImageError(false);
    if (selectedIndex !== null && selectedIndex > 0) {
      setSelectedIndex(selectedIndex - 1);
    }
  };

  // Keyboard Navigation
  useEffect(() => {
    if (selectedIndex === null) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "Escape") {
        setSelectedIndex(null);
        setIsZoomed(false);
        setHasImageError(false);
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedIndex, photos]);

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 transition-colors duration-300">
      
      <section className="border-b border-border bg-card py-12 transition-colors">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/gallery"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-indigo-600 dark:hover:text-indigo-400 mb-6 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to All Albums
          </Link>

          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600/10 border border-indigo-600/20 px-3 py-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase">
              <Sparkles className="h-3 w-3" />
              Event Gallery
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            {heading}
          </h1>
          <p className="mt-3 max-w-3xl text-sm text-muted-foreground">
            {album?.description || `Showing high-resolution photos from ${heading}.`}
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        
        {error && (
          <div className="flex flex-col items-center justify-center py-20 text-red-500">
            <AlertCircle className="h-8 w-8 mb-4" />
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        {photos.length === 0 && loading ? (
          <SkeletonMasonry columns={getColumnCount()} />
        ) : (
          <div className="flex gap-4">
            {columns.map((col, ci) => (
              <div key={ci} className="flex-1 flex flex-col gap-4">
                {col.map((photo) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={photo.id}
                    src={photo.thumbnail || photo.full}
                    alt={photo.name}
                    loading="lazy"
                    className="rounded-2xl border border-border shadow-sm cursor-pointer hover:opacity-80 hover:scale-[1.02] hover:shadow-md transition-all duration-300"
                    onClick={() => {
                      setIsZoomed(false);
                      setHasImageError(false);
                      setSelectedIndex(photos.findIndex((p) => p.id === photo.id));
                    }}
                  />
                ))}
              </div>
            ))}
          </div>
        )}

        <div ref={loadMoreRef} className="h-20 w-full" />
        
        {loading && photos.length > 0 && (
          <div className="mt-6">
            <SkeletonMasonry columns={getColumnCount()} />
          </div>
        )}
      </main>

      {/* ================== CLEAN FULL-SCREEN LIGHTBOX ================== */}
      {selectedIndex !== null && (
        <div
          className="fixed inset-0 bg-black/95 z-[9999] flex items-center justify-center p-4 sm:p-10 select-none animate-in fade-in duration-200"
          onClick={() => {
            setSelectedIndex(null);
            setIsZoomed(false);
            setHasImageError(false);
          }}
        >
          {/* Top Control Bar */}
          <div className="absolute top-6 right-6 flex items-center gap-3 z-50">
            {!hasImageError && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsZoomed(!isZoomed);
                }}
                className="p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-all backdrop-blur-md"
                title={isZoomed ? "Zoom Out" : "Zoom In"}
              >
                {isZoomed ? <ZoomOut className="h-5 w-5" /> : <ZoomIn className="h-5 w-5" />}
              </button>
            )}

            <button
              onClick={() => {
                setSelectedIndex(null);
                setIsZoomed(false);
                setHasImageError(false);
              }}
              className="p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-all backdrop-blur-md"
              title="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Counter Badge */}
          <div className="absolute top-6 left-6 px-4 py-1.5 rounded-full bg-white/10 text-white text-xs font-semibold backdrop-blur-md z-50">
            {selectedIndex + 1} / {photos.length}
          </div>

          {/* Previous Button */}
          {selectedIndex > 0 && (
            <button
              onClick={goPrev}
              className="absolute left-4 sm:left-8 p-3 rounded-full bg-white/10 text-white hover:bg-white/20 hover:scale-110 transition-all backdrop-blur-md z-50"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
          )}

          {/* Next Button */}
          {selectedIndex < photos.length - 1 && (
            <button
              onClick={goNext}
              className="absolute right-4 sm:right-8 p-3 rounded-full bg-white/10 text-white hover:bg-white/20 hover:scale-110 transition-all backdrop-blur-md z-50"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          )}

          {/* Main Large Image Container */}
          <div 
            className="relative w-full h-full flex items-center justify-center overflow-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {hasImageError ? (
              // Fallback UI if the high-res image fails to load
              <div className="flex flex-col items-center justify-center text-white/60 p-8 text-center bg-white/5 rounded-3xl border border-white/10">
                <ImageOff className="h-16 w-16 mb-4 opacity-70" />
                <h3 className="text-xl font-bold text-white mb-2">Image Not Found</h3>
                <p className="text-sm max-w-sm">
                  The high-resolution version of this photo could not be loaded from Google Drive.
                </p>
              </div>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={getHighResImage(photos[selectedIndex])}
                alt={photos[selectedIndex].name}
                onError={() => setHasImageError(true)}
                className={`max-h-[90vh] max-w-[90vw] object-contain rounded-lg shadow-2xl transition-transform duration-300 ${
                  isZoomed ? "scale-150 cursor-zoom-out" : "scale-100 cursor-zoom-in"
                }`}
                onClick={() => setIsZoomed(!isZoomed)}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}