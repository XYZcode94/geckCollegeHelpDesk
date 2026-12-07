"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Sparkles, Image as ImageIcon, ImageOff, Filter, Calendar, ArrowRight } from "lucide-react";
import { getOptimizedDriveUrl } from "@/lib/driveImage";

export interface AlbumItem {
  id: string;
  title: string;
  category: string;
  coverUrl: string;
  date: string;
  description: string;
}

interface Props {
  initialAlbums: AlbumItem[];
  categories: string[];
}

export function GalleryIndexClientView({ initialAlbums, categories }: Props) {
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [driveCovers, setDriveCovers] = useState<Record<string, string>>({});
  const [failedCovers, setFailedCovers] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const controller = new AbortController();
    Promise.all(initialAlbums.map(async (album): Promise<[string, string] | null> => {
      try {
        const response = await fetch(`/api/gallery/${encodeURIComponent(album.id)}?page=1&limit=1`, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) return null;
        const data = await response.json();
        const firstPhoto = data.success && Array.isArray(data.images) ? data.images[0] : null;
        return firstPhoto?.id
          ? [album.id, `/api/gallery/photo/${encodeURIComponent(firstPhoto.id)}?variant=thumbnail`]
          : null;
      } catch (error) {
        if (error instanceof Error && error.name !== "AbortError") {
          console.error(`Unable to load gallery cover for ${album.id}:`, error);
        }
        return null;
      }
    })).then((entries) => {
      if (controller.signal.aborted) return;
      const availableCovers = entries.filter((entry): entry is [string, string] => entry !== null);
      const availableIds = new Set(availableCovers.map(([id]) => id));
      setDriveCovers(Object.fromEntries(availableCovers));
      setFailedCovers((current) => ({
        ...current,
        ...Object.fromEntries(
          initialAlbums
            .filter((album) => !album.coverUrl && !availableIds.has(album.id))
            .map(({ id }) => [id, true])
        ),
      }));
    });

    return () => controller.abort();
  }, [initialAlbums]);

  const filteredAlbums = useMemo(() => {
    return initialAlbums.filter((album) =>
      selectedCategory === "ALL" ? true : album.category.toLowerCase() === selectedCategory.toLowerCase()
    );
  }, [initialAlbums, selectedCategory]);

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 transition-colors duration-300">
      {/* ── 1. Editorial Header Banner ── */}
      <section className="relative border-b border-border bg-card/60 backdrop-blur-md py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12 relative z-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary hover:underline transition-colors mb-6 group"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            <span>Return to Homepage</span>
          </Link>

          <div className="flex items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 border border-primary/20 px-3 py-0.5 text-xs font-bold text-primary tracking-wide uppercase">
              <Sparkles className="h-3 w-3" />
              <span>CAMPUS VISUAL ARCHIVE</span>
            </span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground leading-tight">
            Campus Events &amp; Gallery
          </h1>
          <p className="mt-4 max-w-3xl text-sm sm:text-base leading-relaxed text-muted-foreground">
            Explore dedicated photographic records, annual fest chronicles, sports meets, and student life moments documented at GEC Kishanganj.
          </p>
        </div>
      </section>

      {/* ── 2. Albums Grid ── */}
      <main className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12 pt-8 sm:pt-10 space-y-8">
        {/* Category Filter Toolbar */}
        <div className="flex items-center gap-2 border-b border-border pb-4 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground mr-2 shrink-0">
            <Filter className="h-3.5 w-3.5 text-primary" />
            <span>Filter:</span>
          </div>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-11 sm:min-h-9 px-4 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shrink-0 cursor-pointer ${
                selectedCategory.toUpperCase() === cat.toUpperCase()
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "bg-muted/50 text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              {cat === "ALL" ? "All Collections" : cat}
            </button>
          ))}
        </div>

        {/* Albums Masonry / Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {filteredAlbums.map((album) => {
            const coverImage = driveCovers[album.id] ||
              getOptimizedDriveUrl(album.coverUrl, { width: 800, height: 600, crop: true });

            return (
              <Link
                key={album.id}
                href={`/gallery/${album.id}`}
                className="group cursor-pointer rounded-3xl border border-border bg-card overflow-hidden shadow-xs hover:shadow-xl hover:border-primary/60 transition-all flex flex-col hover:-translate-y-1"
              >
                {/* Cover Photo Container */}
                <div className="h-56 bg-muted/40 relative overflow-hidden flex items-center justify-center border-b border-border">
                  {coverImage && !failedCovers[album.id] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={coverImage}
                      alt={album.title}
                      className="relative z-10 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      loading="lazy"
                      decoding="async"
                      onError={() => setFailedCovers((current) => ({ ...current, [album.id]: true }))}
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-muted via-muted/70 to-primary/10 text-muted-foreground">
                      {failedCovers[album.id] ? <ImageOff className="h-10 w-10 opacity-40" /> : <ImageIcon className="h-10 w-10 opacity-30" />}
                      <span className="text-xs font-semibold">{failedCovers[album.id] ? "Cover image unavailable" : "Loading event photos…"}</span>
                    </div>
                  )}

                  {/* Top Subtle Scrim */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10" />
                </div>

                {/* Album Metadata */}
                <div className="p-6 bg-card flex flex-col flex-1 justify-between space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-2.5">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-primary bg-primary/10 px-2.5 py-0.5 rounded-full border border-primary/20">
                        {album.category}
                      </span>
                      <span className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-primary" />
                        {album.date}
                      </span>
                    </div>

                    <h3 className="font-serif text-xl font-bold text-foreground group-hover:text-primary transition-colors leading-snug">
                      {album.title}
                    </h3>

                    <p className="text-xs leading-relaxed text-muted-foreground mt-2 line-clamp-2">
                      {album.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-border flex items-center justify-between text-xs font-bold uppercase tracking-wider text-primary">
                    <span>Explore Album</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-rotate-45" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </main>
    </div>
  );
}