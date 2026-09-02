"use client";

import React, { useState } from "react";
import Link from "next/link";
import { galleryAlbums, galleryCategories } from "@/data/galleryData";
import { ArrowLeft, Sparkles, Image as ImageIcon, Filter, Calendar } from "lucide-react";

// Helper to bypass Google's hotlinking block for cover images
const getCoverUrl = (url: string) => {
  if (!url) return "";
  // Extract the Drive file ID from standard share links or uc?export=view links
  const idMatch = url.match(/id=([^&]+)/) || url.match(/d\/([^/]+)/);
  if (idMatch && idMatch[1]) {
    // Request a fast-loading 800px thumbnail instead of the blocked uc link
    return `https://drive.google.com/thumbnail?id=${idMatch[1]}&sz=w800`;
  }
  return url;
};

export default function GalleryPage() {
  const [selectedCategory, setSelectedCategory] = useState("ALL");

  const filteredAlbums = galleryAlbums.filter((album) =>
    selectedCategory === "ALL" ? true : album.category === selectedCategory
  );

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 transition-colors duration-300">
      
      {/* Header Banner */}
      <section className="border-b border-border bg-card py-12 transition-colors">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-indigo-600 dark:hover:text-indigo-400 mb-6 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Homepage
          </Link>

          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600/10 border border-indigo-600/20 px-3 py-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase">
              <Sparkles className="h-3 w-3" />
              Campus Visual Archive
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            📸 Campus Events & Albums
          </h1>
          <p className="mt-3 max-w-3xl text-base text-muted-foreground">
            Browse through dedicated photo albums of our latest events, fests, and campus celebrations.
          </p>
        </div>
      </section>

      {/* Albums Grid */}
      <main className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8 space-y-8">
        
        {/* Category Filter Toolbar */}
        <div className="flex items-center gap-2 border-b border-border pb-4 overflow-x-auto">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mr-2 shrink-0">
            <Filter className="h-3.5 w-3.5" />
            <span>Category:</span>
          </div>
          {galleryCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors shrink-0 ${
                selectedCategory === cat
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-muted/40 text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              {cat === "ALL" ? "All Albums" : cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {filteredAlbums.map((album) => (
            <Link
              key={album.id}
              href={`/gallery/${album.id}`}
              className="group cursor-pointer rounded-2xl border border-border bg-card overflow-hidden shadow-sm hover:shadow-lg hover:border-indigo-600/50 transition-all flex flex-col"
            >
              <div className="h-56 bg-muted/50 relative overflow-hidden flex items-center justify-center border-b border-border">
                {/* Fallback icon while loading */}
                <ImageIcon className="absolute h-10 w-10 text-muted-foreground/20" />
                
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getCoverUrl(album.cover)}
                  alt={album.title}
                  className="w-full h-full object-cover relative z-10 group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
              </div>

              <div className="p-5 bg-card flex flex-col h-full justify-between space-y-2">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                      {album.category}
                    </span>
                    <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {album.date}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-foreground group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {album.title}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                    {album.description}
                  </p>
                </div>
                
                <div className="pt-3 mt-2 border-t border-border text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  Open Album →
                </div>
              </div>
            </Link>
          ))}
        </div>
      </main>

    </div>
  );
}