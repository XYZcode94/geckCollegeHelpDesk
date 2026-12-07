"use client";

import React, { useEffect, useState, useRef, use } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  X,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  ZoomIn,
  ZoomOut,
  ImageOff,
  Camera,
  Maximize2,
  Sparkles,
} from "lucide-react";
import { galleryAlbums } from "@/data/galleryData";

const SkeletonCard = ({ height }: { height: number }) => (
  <div
    className="w-full rounded-2xl bg-muted/60 animate-pulse border border-border"
    style={{ height }}
  />
);

export default function DedicatedEventGalleryPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = use(params);

  const [albumMeta, setAlbumMeta] = useState<{ title: string; description: string } | null>(null);
  const [photos, setPhotos] = useState<any[]>([]);
  const [columns, setColumns] = useState<any[][]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isZoomed, setIsZoomed] = useState(false);
  const [hasImageError, setHasImageError] = useState(false);

  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  // Fetch Album Metadata (DB via public API or fallback)
  useEffect(() => {
    let isMounted = true;
    async function loadMeta() {
      try {
        const res = await fetch(`/api/public/gallery/${eventId}`);
        if (res.ok) {
          const data = await res.json();
          if (data.album && isMounted) {
            setAlbumMeta({ title: data.album.title, description: data.album.description });
            return;
          }
        }
      } catch {
        // Fallback to static mock album
      }

      const staticAlbum = galleryAlbums.find((a) => a.id === eventId);
      if (staticAlbum && isMounted) {
        setAlbumMeta({ title: staticAlbum.title, description: staticAlbum.description });
      } else if (isMounted) {
        setAlbumMeta({
          title: eventId.replace(/([A-Z])/g, " $1").replace(/^./, (str) => str.toUpperCase()),
          description: "Documented institutional events, campus milestones, and student assemblies.",
        });
      }
    }

    loadMeta();
    return () => {
      isMounted = false;
    };
  }, [eventId]);

  const heading = albumMeta?.title || "Collegiate Gallery";

  const getColumnCount = () => {
    if (typeof window === "undefined") return 4;
    if (window.innerWidth >= 1280) return 4;
    if (window.innerWidth >= 840) return 3;
    if (window.innerWidth >= 540) return 2;
    return 1;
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
      const res = await fetch(`/api/gallery/${eventId}?page=${page}&limit=40`);
      if (res.status === 404) {
        setHasMore(false);
        return;
      }
      if (!res.ok) throw new Error("Failed to fetch gallery images.");

      const data = await res.json();

      if (data.success) {
        const updated = [...photos, ...data.images];
        setPhotos(updated);
        setColumns(distributeImages(updated, getColumnCount()));
        setHasMore(data.hasMore);
        setPage((p) => p + 1);
      } else {
        throw new Error(data.message || "Invalid event requested");
      }
    } catch (e: any) {
      console.error("Gallery fetch error:", e);
      setError(e.message || "Could not retrieve photographic records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGallery();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (photos.length > 0) {
        setColumns(distributeImages(photos, getColumnCount()));
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [photos]);

  useEffect(() => {
    if (!loadMoreRef.current || selectedIndex !== null) return;
    if (!hasMore || loading) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) fetchGallery();
      },
      { rootMargin: "350px" }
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
      {/* ── 1. Clean Responsive Header ── */}
      <section className="relative border-b border-border bg-card/60 backdrop-blur-md py-10 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12 relative z-10">
          <Link
            href="/gallery"
            className="inline-flex min-h-11 sm:min-h-9 items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary hover:underline transition-colors mb-4 sm:mb-6 group"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            <span>Return to All Collections</span>
          </Link>

          <div className="flex items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 border border-primary/20 px-3 py-0.5 text-[11px] sm:text-xs font-bold text-primary tracking-wide uppercase">
              <Sparkles className="h-3 w-3 shrink-0" />
              <span>COLLEGIATE ARCHIVE &amp; VISUAL RECORD</span>
            </span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground leading-tight break-words">
            {heading}
          </h1>

          <p className="mt-4 max-w-3xl text-sm sm:text-base leading-relaxed text-muted-foreground">
            {albumMeta?.description ||
              "Documented institutional events, campus milestones, student assemblies, and academic commemorations at GEC Kishanganj."}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3 text-xs font-mono uppercase tracking-wider text-muted-foreground border-t border-border pt-4">
            <span className="flex items-center gap-1.5 font-semibold text-foreground">
              <Camera className="h-4 w-4 text-primary" />
              {loading
                ? "Loading Archive…"
                : photos.length > 0
                  ? `${photos.length} Photographs Documented`
                  : "No photos available"}
            </span>
            <span>·</span>
            <span>Mahesh Bathana Campus</span>
          </div>
        </div>
      </section>

      {/* ── 2. Gallery Masonry Grid ── */}
      <main className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12 pt-8 sm:pt-10">
        {error && (
          <div className="mx-auto my-12 max-w-md rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-center text-destructive">
            <AlertCircle className="h-8 w-8 mx-auto mb-3" />
            <h3 className="font-bold text-base mb-1">Archival Load Issue</h3>
            <p className="text-xs text-muted-foreground">{error}</p>
          </div>
        )}

        {photos.length === 0 && loading ? (
          <div className="grid grid-cols-1 min-[540px]:grid-cols-2 min-[840px]:grid-cols-3 xl:grid-cols-4 gap-5">
            {[240, 320, 260, 280].map((h, i) => (
              <div key={i} className="flex flex-col gap-5">
                <SkeletonCard height={h} />
                <SkeletonCard height={h === 320 ? 240 : 300} />
              </div>
            ))}
          </div>
        ) : photos.length === 0 && !error ? (
          <div className="mx-auto my-12 max-w-lg rounded-2xl border border-dashed border-border bg-card/60 p-8 text-center">
            <ImageOff className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
            <h2 className="font-semibold">No accessible photos in this album yet</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              The album’s Google Drive folder may be missing or empty. A Webmaster can update its folder or cover image.
            </p>
          </div>
        ) : (
          <div className="flex gap-5">
            {columns.map((col, ci) => (
              <div key={ci} className="flex-1 flex flex-col gap-5">
                {col.map((photo) => {
                  const thumb = photo.thumbnail ||
                    `/api/gallery/photo/${encodeURIComponent(photo.id)}?variant=thumbnail`;

                  return (
                    <article
                      key={photo.id}
                      onClick={() => {
                        setIsZoomed(false);
                        setHasImageError(false);
                        setSelectedIndex(photos.findIndex((p) => p.id === photo.id));
                      }}
                      className="group relative overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-primary hover:shadow-lg cursor-pointer"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={thumb}
                        alt={photo.name || "Campus archive photograph"}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-105"
                      />

                      {/* Hover overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 flex flex-col justify-end p-4">
                        <div className="flex items-center justify-between text-white">
                          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-400">
                            View Frame
                          </span>
                          <div className="h-7 w-7 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center">
                            <Maximize2 className="h-3.5 w-3.5" />
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ))}
          </div>
        )}

        <div ref={loadMoreRef} className="h-20 w-full" />
      </main>

      {/* ── 3. Lightbox ── */}
      {selectedIndex !== null && (
        <div
          className="fixed inset-0 bg-black/95 z-[9999] flex items-center justify-center p-4 sm:p-8 select-none animate-in fade-in duration-200"
          onClick={() => {
            setSelectedIndex(null);
            setIsZoomed(false);
            setHasImageError(false);
          }}
        >
          {/* Top Controls */}
          <div className="absolute top-4 inset-x-4 sm:top-5 sm:inset-x-5 flex items-center justify-between z-50 pointer-events-none">
            <div className="pointer-events-auto px-3.5 py-2 rounded-full bg-white/10 text-white text-xs font-mono font-bold backdrop-blur-md border border-white/15">
              FRAME {selectedIndex + 1} / {photos.length}
            </div>

            <div className="pointer-events-auto flex items-center gap-2">
              {!hasImageError && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsZoomed(!isZoomed);
                  }}
                  aria-label={isZoomed ? "Zoom Out" : "Zoom In"}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition backdrop-blur-md border border-white/15 cursor-pointer"
                  title={isZoomed ? "Zoom Out" : "Zoom In"}
                >
                  {isZoomed ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setSelectedIndex(null);
                  setIsZoomed(false);
                  setHasImageError(false);
                }}
                aria-label="Close Lightbox"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition backdrop-blur-md border border-white/15 cursor-pointer"
                title="Close Lightbox (Esc)"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Navigation Arrows */}
          {selectedIndex > 0 && (
            <button
              type="button"
              onClick={goPrev}
              className="absolute bottom-16 left-4 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 sm:left-8 flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-white/15 sm:bg-white/10 text-white hover:bg-white/20 hover:scale-105 transition backdrop-blur-md border border-white/15 z-50 cursor-pointer"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
          )}

          {selectedIndex < photos.length - 1 && (
            <button
              type="button"
              onClick={goNext}
              className="absolute bottom-16 right-4 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 sm:right-8 flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-white/15 sm:bg-white/10 text-white hover:bg-white/20 hover:scale-105 transition backdrop-blur-md border border-white/15 z-50 cursor-pointer"
              aria-label="Next image"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          )}

          {/* High-Res Image with Full Size Resolution */}
          <div
            className="relative w-full h-full flex items-center justify-center overflow-auto py-12"
            onClick={(e) => e.stopPropagation()}
          >
            {hasImageError ? (
              <div className="flex flex-col items-center justify-center text-slate-300 p-8 text-center bg-white/5 rounded-3xl border border-white/10 max-w-sm">
                <ImageOff className="h-12 w-12 mb-3 text-amber-400" />
                <h3 className="text-lg font-bold text-white mb-1 font-serif">Image Unavailable</h3>
                <p className="text-xs text-slate-400">
                  The original resolution record could not be fetched from the institutional storage.
                </p>
              </div>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photos[selectedIndex]?.full ||
                  `/api/gallery/photo/${encodeURIComponent(photos[selectedIndex]?.id || "")}?variant=full`}
                alt={photos[selectedIndex]?.name || "Institutional record"}
                onError={() => setHasImageError(true)}
                className={`max-h-[82vh] max-w-[88vw] object-contain rounded-xl shadow-2xl transition-transform duration-300 ${
                  isZoomed ? "scale-150 cursor-zoom-out" : "scale-100 cursor-zoom-in"
                }`}
                onClick={() => setIsZoomed(!isZoomed)}
              />
            )}
          </div>

          <div className="absolute bottom-5 inset-x-5 flex justify-center z-50 pointer-events-none">
            <div className="pointer-events-auto max-w-xl text-center px-4 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[11px] text-slate-300">
              <span className="text-amber-400 font-bold mr-2">{heading}</span>
              <span>· Tap outside or press Esc to close</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}