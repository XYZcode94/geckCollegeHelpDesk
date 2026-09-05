"use client";

import React, { useEffect, useState, useMemo } from "react";
import { BackToHome } from "@/components/navigation/BackToHome";
import { 
  Calendar, 
  Tag, 
  AlertTriangle, 
  Search, 
  Filter, 
  RefreshCw, 
  FileText, 
  ExternalLink,
  Paperclip,
  Download
} from "lucide-react";

interface Notice {
  id: string;
  title: string;
  description: string;
  date: string;
  category: string;
  isImportant: boolean;
  fileUrl?: string | null;
  fileType?: string | null;
}

function isImageFile(fileUrl?: string | null, fileType?: string | null): boolean {
  if (!fileUrl) return false;
  const type = (fileType || "").toLowerCase();
  if (type.includes("pdf") || type.includes("doc") || type.includes("docx") || type.includes("txt")) {
    return false;
  }
  if (type.includes("image") || type.includes("png") || type.includes("jpg") || type.includes("jpeg") || type.includes("webp")) {
    return true;
  }
  const urlLower = fileUrl.toLowerCase();
  return (
    urlLower.endsWith(".png") ||
    urlLower.endsWith(".jpg") ||
    urlLower.endsWith(".jpeg") ||
    urlLower.endsWith(".webp") ||
    urlLower.endsWith(".gif")
  );
}

export default function NoticesPage() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");

  const fetchNotices = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/notices");
      const data = await res.json();
      if (data.success) {
        setNotices(data.data);
      }
    } catch (err) {
      console.error("Failed to fetch notices:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  const filteredNotices = useMemo(() => {
    return notices.filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === "ALL" || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [notices, searchQuery, selectedCategory]);

  return (
    <div className="min-h-screen bg-background text-foreground pb-20 transition-colors duration-300">
      
      {/* Header */}
      <div className="border-b border-border bg-card/60 backdrop-blur-md py-10 transition-colors">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <BackToHome currentPage="Notices & Circulars" />

          <div className="max-w-3xl">
            <span className="inline-flex items-center rounded-full bg-primary/10 border border-primary/20 px-3 py-1 text-xs font-semibold text-primary">
              Official Circulars
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Campus Notices & Announcements
            </h1>
            <p className="mt-3 text-base text-muted-foreground">
              Official examination schedules, departmental circulars, career postings, and advisories with document downloads.
            </p>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8 space-y-8">
        
        {/* Search and Category Filters */}
        <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-xs flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search circulars, keywords..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-border bg-background pl-10 pr-4 py-2 text-sm outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
            />
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary w-full md:w-auto cursor-pointer"
            >
              <option value="ALL">All Categories</option>
              <option value="Academics">Academics</option>
              <option value="Examinations">Examinations</option>
              <option value="Events">Events & Workshops</option>
              <option value="Placement">Placements & Careers</option>
              <option value="Administrative">Administrative</option>
            </select>
          </div>
        </div>

        {/* Notices Feed */}
        <div className="space-y-6">
          {loading ? (
            <div className="rounded-2xl border border-border bg-card p-12 text-center text-muted-foreground">
              <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2" />
              Loading notices feed...
            </div>
          ) : filteredNotices.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-12 text-center text-muted-foreground">
              No notices found matching your criteria.
            </div>
          ) : (
            filteredNotices.map((notice) => {
              const showImageBanner = isImageFile(notice.fileUrl, notice.fileType);
              const isPdf =
                (notice.fileType || "").toLowerCase().includes("pdf") ||
                (notice.fileUrl || "").toLowerCase().endsWith(".pdf");

              return (
                <article
                  key={notice.id}
                  className={`rounded-2xl border bg-card p-6 shadow-xs transition-all overflow-hidden ${
                    notice.isImportant ? "border-amber-500/30 bg-amber-500/[0.02]" : "border-border"
                  }`}
                >
                  {/* Image banner rendered strictly for verified image files */}
                  {notice.fileUrl && showImageBanner && (
                    <div className="mb-4 -mx-6 -mt-6 max-h-72 overflow-hidden border-b border-border">
                      <img
                        src={notice.fileUrl}
                        alt={notice.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    {notice.isImportant && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
                        <AlertTriangle className="h-3 w-3" />
                        Priority Advisory
                      </span>
                    )}

                    <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                      <Tag className="h-3 w-3" />
                      {notice.category}
                    </span>

                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {new Date(notice.date).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  <h2 className="text-xl font-bold text-foreground">{notice.title}</h2>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                    {notice.description}
                  </p>

                  {notice.fileUrl && (
                    <div className="mt-5 pt-4 border-t border-border flex items-center justify-between">
                      <a
                        href={notice.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border border-primary/20 bg-primary/5 text-primary hover:bg-primary/10 transition-colors"
                      >
                        {isPdf ? (
                          <>
                            <FileText className="h-4 w-4 text-rose-500 shrink-0" />
                            <span>Download Official Circular (PDF)</span>
                            <Download className="h-3.5 w-3.5 ml-0.5 opacity-75 shrink-0" />
                          </>
                        ) : showImageBanner ? (
                          <>
                            <ExternalLink className="h-4 w-4 shrink-0" />
                            <span>View Full Size Image</span>
                          </>
                        ) : (
                          <>
                            <Paperclip className="h-4 w-4 shrink-0" />
                            <span>Download Attachment ({notice.fileType || "FILE"})</span>
                            <Download className="h-3.5 w-3.5 ml-0.5 opacity-75 shrink-0" />
                          </>
                        )}
                      </a>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>

      </div>
    </div>
  );
}