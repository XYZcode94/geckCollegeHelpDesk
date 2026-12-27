"use client";

import { useConfirm } from "@/components/ui/ConfirmDialog";
import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Archive,
  CheckCircle2,
  Edit2,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  Plus,
  RotateCcw,
  Trash2,
  X,
  XCircle,
} from "lucide-react";

interface GalleryAlbum {
  id: string;
  title: string;
  category: string;
  coverUrl: string | null;
  folderId: string | null;
  date: string;
  description: string;
  isPublished: boolean;
  archivedAt: string | null;
  sortOrder: number;
}

interface GalleryResponse {
  success: boolean;
  message?: string;
  albums: GalleryAlbum[];
}

interface GalleryForm {
  title: string;
  category: string;
  coverUrl: string;
  folderId: string;
  date: string;
  description: string;
}

const EMPTY_FORM: GalleryForm = {
  title: "",
  category: "",
  coverUrl: "",
  folderId: "",
  date: "",
  description: "",
};

function toForm(album: GalleryAlbum): GalleryForm {
  return {
    title: album.title,
    category: album.category,
    coverUrl: album.coverUrl || "",
    folderId: album.folderId || "",
    date: album.date,
    description: album.description,
  };
}


export default function GalleryManager() {
  const confirm = useConfirm();
  const router = useRouter();
  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [loading, setLoading] = useState(true);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<GalleryAlbum | null>(null);
  const [form, setForm] = useState<GalleryForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAlbums = useCallback(async (signal?: AbortSignal) => {
    const response = await fetch("/api/staff/webmaster/gallery", { cache: "no-store", signal });
    const data = (await response.json()) as GalleryResponse;
    if (response.status === 401 || response.status === 403) {
      router.push("/staff/login?redirect=/staff/webmaster/gallery");
      throw new Error(data.message || "You are not authorized to manage gallery albums.");
    }
    if (!response.ok || !data.success || !Array.isArray(data.albums)) {
      throw new Error(data.message || "Unable to load gallery albums.");
    }
    return data.albums;
  }, [router]);

  const loadAlbums = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setAlbums(await fetchAlbums());
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load gallery albums.");
    } finally {
      setLoading(false);
    }
  }, [fetchAlbums]);

  useEffect(() => {
    const controller = new AbortController();
    fetchAlbums(controller.signal)
      .then(setAlbums)
      .catch((loadError: unknown) => {
        if (loadError instanceof Error && loadError.name === "AbortError") return;
        setError(loadError instanceof Error ? loadError.message : "Unable to load gallery albums.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [fetchAlbums]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setError(null);
    setEditorOpen(true);
  };

  const openEdit = (album: GalleryAlbum) => {
    setEditing(album);
    setForm(toForm(album));
    setError(null);
    setEditorOpen(true);
  };

  const updateForm = <K extends keyof GalleryForm>(key: K, value: GalleryForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const uploadCover = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("folder", "gallery");
      const response = await fetch("/api/upload", { method: "POST", body });
      const data = await response.json();
      if (!response.ok || !data.success || !data.url) {
        throw new Error(data.message || "Gallery cover upload failed.");
      }
      updateForm("coverUrl", data.url);
    } catch (uploadError: unknown) {
      setError(uploadError instanceof Error ? uploadError.message : "Gallery cover upload failed.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const saveAlbum = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        ...form,
        coverUrl: form.coverUrl.trim() || null,
        folderId: form.folderId.trim() || null,
      };
      const url = editing
        ? `/api/staff/webmaster/gallery?id=${encodeURIComponent(editing.id)}`
        : "/api/staff/webmaster/gallery";
      const response = await fetch(url, {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to save gallery album.");
      }
      setEditorOpen(false);
      await loadAlbums();
    } catch (saveError: unknown) {
      setError(saveError instanceof Error ? saveError.message : "Failed to save gallery album.");
    } finally {
      setSaving(false);
    }
  };

  const setState = async (album: GalleryAlbum, action: "publish" | "unpublish" | "archive" | "restore") => {
    setError(null);
    try {
      const response = await fetch(
        `/api/staff/webmaster/gallery?id=${encodeURIComponent(album.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action }),
        }
      );
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to update gallery album status.");
      }
      await loadAlbums();
    } catch (stateError: unknown) {
      setError(stateError instanceof Error ? stateError.message : "Failed to update gallery album status.");
    }
  };

  const deleteAlbum = async (album: GalleryAlbum) => {
    const ok = await confirm({
      title: "Delete gallery album?",
      description: `Delete "${album.title}"?`,
      confirmLabel: "Delete Album",
      variant: "danger",
    });
    if (!ok) return;
    setError(null);
    try {
      const response = await fetch(
        `/api/staff/webmaster/gallery?id=${encodeURIComponent(album.id)}`,
        { method: "DELETE" }
      );
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to delete gallery album.");
      }
      setAlbums((current) => current.filter(({ id }) => id !== album.id));
    } catch (deleteError: unknown) {
      setError(deleteError instanceof Error ? deleteError.message : "Failed to delete gallery album.");
    }
  };

  return (
    <main className="min-h-screen bg-background px-4 py-6 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
              <ImageIcon className="h-4 w-4" /> Webmaster / Campus
            </p>
            <h1 className="mt-2 font-serif text-2xl font-bold sm:text-3xl">Gallery Management</h1>
            <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
              Manage event details, Drive photo folders, cover images, publication, and archival. Existing album identifiers and photo folders are preserved.
            </p>
          </div>
          <button type="button" onClick={openCreate} className="w-full sm:w-auto min-h-11 sm:min-h-0 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground shadow-xs hover:bg-primary/90 shrink-0">
            <Plus className="h-4 w-4" /> Add album
          </button>
        </header>

        {error && <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">{error}</div>}

        <section className="rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Loading gallery albums</div>
          ) : albums.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border py-12 text-center">
              <ImageIcon className="mx-auto h-8 w-8 text-muted-foreground/50" />
              <p className="mt-2 font-semibold">No gallery albums</p>
              <p className="mt-1 text-sm text-muted-foreground">Add an album and connect its Google Drive photo folder.</p>
            </div>
          ) : (
            <>
              {/* Mobile Gallery Album Cards */}
              <div className="md:hidden space-y-3">
                {albums.map((album) => {
                  const archived = Boolean(album.archivedAt);
                  return (
                    <div key={album.id} className="rounded-xl border border-border bg-background p-4 space-y-3 text-sm">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-semibold break-words">{album.title}</div>
                          <div className="mt-0.5 text-xs text-muted-foreground">{album.category} · {album.date}</div>
                        </div>
                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold shrink-0 ${archived ? "bg-muted text-muted-foreground" : album.isPublished ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-amber-500/10 text-amber-700 dark:text-amber-400"}`}>
                          {archived ? <Archive className="h-3.5 w-3.5" /> : album.isPublished ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                          {archived ? "Archived" : album.isPublished ? "Published" : "Draft"}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2">{album.description}</p>
                      <div className="text-xs space-y-1">
                        <div className="font-mono break-all text-muted-foreground">{album.folderId || "No Drive folder"}</div>
                        {album.coverUrl && <a href={album.coverUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-primary hover:underline">Open cover <ExternalLink className="h-3 w-3" /></a>}
                        {!album.folderId && <div className="text-xs text-amber-700 dark:text-amber-400">Add the correct Drive folder to enable photos and publishing.</div>}
                      </div>
                      <div className="flex flex-wrap justify-end gap-1.5 pt-2 border-t border-border">
                        <button type="button" onClick={() => openEdit(album)} aria-label="Edit album" className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground"><Edit2 className="h-4 w-4" /></button>
                        {archived ? (
                          <button type="button" onClick={() => void setState(album, "restore")} aria-label="Restore album" className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground"><RotateCcw className="h-4 w-4" /></button>
                        ) : album.isPublished ? (
                          <>
                            <button type="button" onClick={() => void setState(album, "unpublish")} aria-label="Unpublish album" className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground"><XCircle className="h-4 w-4" /></button>
                            <button type="button" onClick={() => void setState(album, "archive")} aria-label="Archive album" className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground"><Archive className="h-4 w-4" /></button>
                          </>
                        ) : (
                          <>
                            <button type="button" onClick={() => void setState(album, "publish")} aria-label="Publish album" className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground"><CheckCircle2 className="h-4 w-4" /></button>
                            <button type="button" onClick={() => void setState(album, "archive")} aria-label="Archive album" className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground"><Archive className="h-4 w-4" /></button>
                          </>
                        )}
                        {!album.isPublished && <button type="button" onClick={() => void deleteAlbum(album)} aria-label="Delete album" className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-destructive/10 hover:text-destructive"><Trash2 className="h-4 w-4" /></button>}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Gallery Table */}
              <div className="hidden md:block overflow-x-auto rounded-xl border border-border">
              <table className="w-full min-w-[840px] text-left text-sm">
                <thead className="bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Album</th>
                    <th className="px-4 py-3">Photo source</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {albums.map((album) => {
                    const archived = Boolean(album.archivedAt);
                    return (
                      <tr key={album.id} className="hover:bg-muted/20">
                        <td className="px-4 py-3">
                          <div className="font-semibold">{album.title}</div>
                          <div className="mt-0.5 text-xs text-muted-foreground">{album.category} · {album.date}</div>
                          <div className="mt-0.5 max-w-lg truncate text-xs text-muted-foreground">{album.description}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-mono text-xs">{album.folderId || "No Drive folder"}</div>
                          {album.coverUrl && <a href={album.coverUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs text-primary hover:underline">Open cover <ExternalLink className="h-3 w-3" /></a>}
                          {!album.folderId && <div className="mt-1 text-xs text-amber-700 dark:text-amber-400">Add the correct Drive folder to enable photos and publishing.</div>}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${archived ? "bg-muted text-muted-foreground" : album.isPublished ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-amber-500/10 text-amber-700 dark:text-amber-400"}`}>
                            {archived ? <Archive className="h-3.5 w-3.5" /> : album.isPublished ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                            {archived ? "Archived" : album.isPublished ? "Published" : "Draft"}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-1">
                            <button type="button" onClick={() => openEdit(album)} aria-label="Edit album" className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"><Edit2 className="h-4 w-4" /></button>
                            {archived ? (
                              <button type="button" onClick={() => void setState(album, "restore")} aria-label="Restore album" className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"><RotateCcw className="h-4 w-4" /></button>
                            ) : album.isPublished ? (
                              <>
                                <button type="button" onClick={() => void setState(album, "unpublish")} aria-label="Unpublish album" className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"><XCircle className="h-4 w-4" /></button>
                                <button type="button" onClick={() => void setState(album, "archive")} aria-label="Archive album" className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"><Archive className="h-4 w-4" /></button>
                              </>
                            ) : (
                              <>
                                <button type="button" onClick={() => void setState(album, "publish")} aria-label="Publish album" className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"><CheckCircle2 className="h-4 w-4" /></button>
                                <button type="button" onClick={() => void setState(album, "archive")} aria-label="Archive album" className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"><Archive className="h-4 w-4" /></button>
                              </>
                            )}
                            {!album.isPublished && <button type="button" onClick={() => void deleteAlbum(album)} aria-label="Delete album" className="rounded-lg p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"><Trash2 className="h-4 w-4" /></button>}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            </>
          )}
        </section>
      </div>

      {editorOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4">
          <form onSubmit={(event) => void saveAlbum(event)} className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl border border-border bg-card shadow-2xl sm:rounded-2xl">
            <div className="flex items-center justify-between gap-3 border-b border-border px-4 sm:px-5 py-4 shrink-0">
              <div className="min-w-0">
                <h2 className="font-serif text-lg font-bold truncate">{editing ? "Edit gallery album" : "Add gallery album"}</h2>
                <p className="mt-0.5 text-xs text-muted-foreground">Editing an album unpublishes it until reviewed and republished.</p>
              </div>
              <button type="button" onClick={() => setEditorOpen(false)} aria-label="Close editor" className="h-10 w-10 sm:h-auto sm:w-auto sm:p-2 inline-flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted shrink-0"><X className="h-4 w-4" /></button>
            </div>
            <div className="grid gap-4 overflow-y-auto overscroll-contain p-4 sm:p-5 sm:grid-cols-2">
              <label className="space-y-1 text-sm font-medium">Title<input required maxLength={180} value={form.title} onChange={(event) => updateForm("title", event.target.value)} className="w-full min-h-11 rounded-lg border border-border bg-background px-3 py-2 text-base sm:text-sm" /></label>
              <label className="space-y-1 text-sm font-medium">Category<input required maxLength={80} value={form.category} onChange={(event) => updateForm("category", event.target.value)} placeholder="e.g. Freshers or Sports Meet" className="w-full min-h-11 rounded-lg border border-border bg-background px-3 py-2 text-base sm:text-sm" /></label>
              <label className="space-y-1 text-sm font-medium">Date label<input required maxLength={80} value={form.date} onChange={(event) => updateForm("date", event.target.value)} placeholder="e.g. March 2025" className="w-full min-h-11 rounded-lg border border-border bg-background px-3 py-2 text-base sm:text-sm" /></label>
              <label className="space-y-1 text-sm font-medium">Google Drive folder ID or URL<input value={form.folderId} onChange={(event) => updateForm("folderId", event.target.value)} placeholder="Required to publish an event photo album" className="w-full min-h-11 rounded-lg border border-border bg-background px-3 py-2 text-base sm:text-sm" /></label>
              <label className="space-y-1 text-sm font-medium sm:col-span-2">Description<textarea required maxLength={1000} rows={3} value={form.description} onChange={(event) => updateForm("description", event.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-base sm:text-sm" /></label>
              <section className="space-y-3 sm:col-span-2">
                <label className="block space-y-1 text-sm font-medium">Cover image file<input type="file" accept="image/*" onChange={(event) => void uploadCover(event)} disabled={uploading} className="block w-full rounded-lg border border-border bg-background px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-1.5" /></label>
                {uploading && <p className="text-xs text-muted-foreground">Uploading cover image…</p>}
                <label className="block space-y-1 text-sm font-medium">Or cover image URL<input value={form.coverUrl} onChange={(event) => updateForm("coverUrl", event.target.value)} placeholder="https://... or /images/..." className="w-full min-h-11 rounded-lg border border-border bg-background px-3 py-2 text-base sm:text-sm" /></label>
                {form.coverUrl && <p className="text-xs text-muted-foreground">A working cover image will be shown when available. The first accessible photo in the Drive album is used as a fallback.</p>}
              </section>
            </div>
            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 border-t border-border px-4 sm:px-5 py-4 shrink-0">
              <button type="button" onClick={() => setEditorOpen(false)} className="w-full sm:w-auto min-h-11 sm:min-h-0 rounded-lg border border-border px-4 py-2 text-sm font-semibold hover:bg-muted">Cancel</button>
              <button type="submit" disabled={saving || uploading} className="w-full sm:w-auto min-h-11 sm:min-h-0 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">{saving ? "Saving…" : "Save album"}</button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
