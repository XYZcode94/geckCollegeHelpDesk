"use client";

import { useConfirm } from "@/components/ui/ConfirmDialog";
import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  CircleAlert,
  FileText,
  Images,
  Loader2,
  Plus,
  Save,
  Shield,
  Sparkles,
  Trash2,
  Trophy,
  Upload,
  Users,
  X,
} from "lucide-react";
import type {
  HouseColor,
  SportsSocietyContent,
  SportsSocietyHistory,
  SportsSocietyHouse,
  SportsSocietyTeam,
} from "@/lib/sports-society";

const COLORS: Array<{ value: HouseColor; label: string; chip: string }> = [
  { value: "red", label: "Red", chip: "bg-red-500" },
  { value: "blue", label: "Blue", chip: "bg-blue-500" },
  { value: "green", label: "Green", chip: "bg-emerald-500" },
  { value: "yellow", label: "Yellow", chip: "bg-amber-400" },
];

const TABS = [
  { id: "page", label: "Page content", icon: Sparkles },
  { id: "houses", label: "Houses & results", icon: Shield },
  { id: "teams", label: "Sports & teams", icon: Users },
] as const;

type TabId = (typeof TABS)[number]["id"];

function Field({
  label,
  value,
  onChange,
  multiline = false,
  type = "text",
  required = true,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  type?: string;
  required?: boolean;
  hint?: string;
}) {
  const classes =
    "mt-1.5 w-full min-h-11 rounded-xl border border-border bg-background px-3.5 py-2.5 text-base sm:text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15";
  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    onChange(event.target.value);

  return (
    <label className="block min-w-0 text-xs font-semibold text-foreground">
      {label}
      {multiline ? (
        <textarea value={value} required={required} onChange={handleChange} rows={3} className={`${classes} resize-y`} />
      ) : (
        <input value={value} required={required} onChange={handleChange} type={type} className={classes} />
      )}
      {hint && <span className="mt-1 block text-[11px] font-normal text-muted-foreground">{hint}</span>}
    </label>
  );
}

function Panel({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
      <header className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h2 className="font-serif text-base font-bold">{title}</h2>
          {description && <p className="mt-1 text-xs text-muted-foreground">{description}</p>}
        </div>
        {action}
      </header>
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

function emptyHouse(index: number): SportsSocietyHouse {
  return {
    id: `new-house-${Date.now()}-${index}`,
    name: "",
    color: COLORS[index % COLORS.length].value,
    motto: "",
    rosterPdfUrl: null,
    galleryRedirectUrl: "",
    championshipHistory: [],
  };
}

function emptyTeam(index: number): SportsSocietyTeam {
  return {
    id: `new-team-${Date.now()}-${index}`,
    sport: "",
    captain: "",
    coach: "",
    achievements: "",
  };
}


export default function SportsSocietyManager() {
  const confirm = useConfirm();
  const router = useRouter();
  const [content, setContent] = useState<SportsSocietyContent | null>(null);
  const [savedContent, setSavedContent] = useState<SportsSocietyContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [activeTab, setActiveTab] = useState<TabId>("page");
  const [selectedHouseId, setSelectedHouseId] = useState("");
  const [galleryAlbums, setGalleryAlbums] = useState<Array<{ id: string; title: string; category: string }>>([]);
  const [uploadingRosterId, setUploadingRosterId] = useState<string | null>(null);

  useEffect(() => {
    if (!message) return;
    const id = setTimeout(() => setMessage(""), 3000);
    return () => clearTimeout(id);
  }, [message]);

  const isDirty = useMemo(
    () => Boolean(content && savedContent && JSON.stringify(content) !== JSON.stringify(savedContent)),
    [content, savedContent]
  );
  const selectedHouse = content?.houses.find(({ id }) => id === selectedHouseId) || content?.houses[0] || null;

  useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/staff/webmaster/sports-society", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        const data = await response.json();
        if (response.status === 401 || response.status === 403) {
          router.push("/staff/login?redirect=/staff/webmaster/sports-society");
          throw new Error(data.message || "You are not authorized to manage this page.");
        }
        if (!response.ok || !data.success || !data.content) {
          throw new Error(data.message || "Unable to load the sports society page.");
        }
        const loaded = data.content as SportsSocietyContent;
        setContent(loaded);
        setSavedContent(loaded);
        setSelectedHouseId(loaded.houses[0]?.id || "");
      })
      .catch((loadError: unknown) => {
        if (loadError instanceof Error && loadError.name === "AbortError") return;
        setError(loadError instanceof Error ? loadError.message : "Unable to load the sports society page.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [router]);

  useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/gallery", { cache: "no-store", signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.success && Array.isArray(data.albums)) {
          setGalleryAlbums(
            data.albums.map((a: { id: string; title: string; category: string }) => ({
              id: a.id,
              title: a.title,
              category: a.category,
            }))
          );
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const handleRosterPdfUpload = async (houseId: string, file: File | null) => {
    if (!file) return;
    if (file.type !== "application/pdf" || !file.name.toLowerCase().endsWith(".pdf")) {
      setError("Please select a valid PDF file for the house roster.");
      return;
    }
    setUploadingRosterId(houseId);
    setError("");
    setMessage("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "sports-rosters");
      const response = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await response.json();
      if (!response.ok || !data.success || !data.url) {
        throw new Error(data.message || "Could not upload roster PDF.");
      }
      updateHouse(houseId, (house) => ({ ...house, rosterPdfUrl: data.url }));
      setMessage("Roster PDF uploaded. Remember to click Save changes.");
    } catch (uploadErr: unknown) {
      setError(uploadErr instanceof Error ? uploadErr.message : "Could not upload roster PDF.");
    } finally {
      setUploadingRosterId(null);
    }
  };

  const updateContent = <K extends keyof SportsSocietyContent>(key: K, value: SportsSocietyContent[K]) => {
    setContent((current) => current ? { ...current, [key]: value } : current);
    setMessage("");
  };

  const updateHouse = (houseId: string, update: (house: SportsSocietyHouse) => SportsSocietyHouse) => {
    setContent((current) => current && ({
      ...current,
      houses: current.houses.map((house) => house.id === houseId ? update(house) : house),
    }));
    setMessage("");
  };

  const updateHistory = (
    houseId: string,
    index: number,
    update: (history: SportsSocietyHistory) => SportsSocietyHistory
  ) => updateHouse(houseId, (house) => ({
    ...house,
    championshipHistory: house.championshipHistory.map((record, row) => row === index ? update(record) : record),
  }));

  const updateTeam = (teamId: string, update: (team: SportsSocietyTeam) => SportsSocietyTeam) => {
    setContent((current) => current && ({
      ...current,
      varsityTeams: current.varsityTeams.map((team) => team.id === teamId ? update(team) : team),
    }));
    setMessage("");
  };

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!content) return;
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/staff/webmaster/sports-society", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      });
      const data = await response.json();
      if (!response.ok || !data.success || !data.content) {
        throw new Error(data.message || "Unable to save sports society content.");
      }
      const saved = data.content as SportsSocietyContent;
      setContent(saved);
      setSavedContent(saved);
      setMessage("Changes saved successfully.");
    } catch (saveError: unknown) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save sports society content.");
    } finally {
      setSaving(false);
    }
  };

  const discardChanges = async () => {
    if (!savedContent || !isDirty) return;
    const ok = await confirm({
      title: "Discard unsaved changes?",
      description: "Your unsaved edits will be lost.",
      confirmLabel: "Discard",
      variant: "danger",
    });
    if (!ok) return;
    setContent(savedContent);
    setSelectedHouseId(savedContent.houses[0]?.id || "");
    setError("");
    setMessage("");
  };

  const addHouse = () => {
    const house = emptyHouse(content?.houses.length || 0);
    updateContent("houses", [...(content?.houses || []), house]);
    setSelectedHouseId(house.id);
  };

  if (loading) {
    return (
      <main className="flex min-h-[50vh] items-center justify-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading sports society content
      </main>
    );
  }
  if (!content || !savedContent) {
    return (
      <main className="mx-auto max-w-3xl p-6">
        <p role="alert" className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
          {error || "Sports society content could not be loaded."}
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <form onSubmit={(event) => void save(event)} className="mx-auto max-w-7xl px-4 pb-32 pt-6 sm:px-6 lg:px-8">
        <header className="mb-6 flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
              <Trophy className="h-4 w-4" /> Campus content
            </p>
            <h1 className="mt-2 font-serif text-2xl font-bold sm:text-3xl">Sports Society</h1>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
              Edit what students see on the public Sports Society page. Changes stay private until you save.
            </p>
          </div>
          <a
            href="/campus/sports-society"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-border bg-card px-3.5 py-2.5 text-xs font-semibold hover:bg-muted sm:self-auto"
          >
            View public page <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </header>

        {(error || message) && (
          <p
            role={error ? "alert" : "status"}
            className={`mb-5 flex items-start gap-2 rounded-xl border px-4 py-3 text-sm ${
              error
                ? "border-destructive/30 bg-destructive/5 text-destructive"
                : "border-emerald-500/30 bg-emerald-500/5 text-emerald-700 dark:text-emerald-300"
            }`}
          >
            {error ? <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" /> : <Check className="mt-0.5 h-4 w-4 shrink-0" />}
            {error || message}
          </p>
        )}

        <nav aria-label="Sports Society editor sections" className="mb-6 flex overflow-x-auto sm:grid sm:grid-cols-3 gap-1 rounded-2xl border border-border bg-muted/40 p-1.5 no-scrollbar">
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            const suffix = id === "houses"
              ? content.houses.length
              : id === "teams"
                ? `${content.availableSports.length} / ${content.varsityTeams.length}`
                : null;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(id)}
                className={`flex min-h-11 sm:min-h-12 shrink-0 sm:shrink items-center justify-center gap-2 rounded-xl px-3 sm:px-2 py-2 text-xs font-semibold transition sm:text-sm ${
                  active ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:bg-background/70 hover:text-foreground"
                }`}
              >
                <Icon className={`hidden h-4 w-4 sm:block ${active ? "text-primary" : ""}`} />
                <span>{label}</span>
                {suffix !== null && <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${active ? "bg-primary/10 text-primary" : "bg-background text-muted-foreground"}`}>{suffix}</span>}
              </button>
            );
          })}
        </nav>

        {activeTab === "page" && (
          <div role="tabpanel" className="space-y-5">
            <Panel title="Page introduction" description="The title, supporting copy, and cup label shown at the top of the public page.">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Eyebrow" value={content.eyebrow} onChange={(value) => updateContent("eyebrow", value)} />
                <Field label="Page title" value={content.title} onChange={(value) => updateContent("title", value)} />
                <div className="sm:col-span-2">
                  <Field label="Page description" multiline value={content.description} onChange={(value) => updateContent("description", value)} />
                </div>
                <Field label="Championship cup label" value={content.championshipCupLabel} onChange={(value) => updateContent("championshipCupLabel", value)} />
              </div>
            </Panel>
            <Panel title="Section labels" description="Change section headings and small labels without modifying the section data.">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="House section title" value={content.houseSectionTitle} onChange={(value) => updateContent("houseSectionTitle", value)} />
                <Field label="House count label" value={content.houseCountLabel} onChange={(value) => updateContent("houseCountLabel", value)} />
                <Field label="Championship history title" value={content.historyTitle} onChange={(value) => updateContent("historyTitle", value)} />
                <Field label="Sports section title" value={content.sportsSectionTitle} onChange={(value) => updateContent("sportsSectionTitle", value)} />
                <Field label="Varsity section title" value={content.varsitySectionTitle} onChange={(value) => updateContent("varsitySectionTitle", value)} />
                <Field label="Varsity roster label" value={content.varsityRosterLabel} onChange={(value) => updateContent("varsityRosterLabel", value)} />
                <Field label="Varsity description" multiline value={content.varsityDescription} onChange={(value) => updateContent("varsityDescription", value)} />
                <Field label="Team badge label" value={content.varsityTeamBadgeLabel} onChange={(value) => updateContent("varsityTeamBadgeLabel", value)} />
              </div>
            </Panel>
            <div className="rounded-2xl border border-primary/15 bg-primary/5 p-4 text-xs leading-relaxed text-muted-foreground">
              <span className="font-semibold text-foreground">Preview:</span> {content.title} — {content.description}
            </div>
          </div>
        )}

        {activeTab === "houses" && (
          <div role="tabpanel" className="space-y-5">
            <Panel
              title="House roster"
              description="Choose a house to edit its public name, color, links, motto, and verified results."
              action={
                <button type="button" onClick={addHouse} className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-xs font-bold text-primary-foreground hover:opacity-90">
                  <Plus className="h-3.5 w-3.5" /> Add house
                </button>
              }
            >
              <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                {content.houses.map((house, index) => {
                  const color = COLORS.find(({ value }) => value === house.color) || COLORS[0];
                  const selected = house.id === selectedHouse?.id;
                  return (
                    <button
                      type="button"
                      key={house.id}
                      onClick={() => setSelectedHouseId(house.id)}
                      className={`flex min-w-0 items-center gap-3 rounded-xl border p-3 text-left transition ${
                        selected ? "border-primary bg-primary/5 ring-2 ring-primary/15" : "border-border bg-background hover:bg-muted/50"
                      }`}
                    >
                      <span className={`h-3.5 w-3.5 shrink-0 rounded-full ${color.chip}`} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-bold">{house.name || `New house ${index + 1}`}</span>
                        <span className="mt-0.5 block text-[10px] text-muted-foreground">
                          {house.championshipHistory.length} year{house.championshipHistory.length === 1 ? "" : "s"} · {color.label}
                        </span>
                      </span>
                      {selected && <Check className="h-4 w-4 shrink-0 text-primary" />}
                    </button>
                  );
                })}
              </div>
            </Panel>

            {selectedHouse && (
              <Panel
                title={selectedHouse.name || "New house"}
                description="House profile and records shown in its detail pop-up."
                action={
                  <button
                    type="button"
                    onClick={() => {
                      if (content.houses.length <= 1) return;
                      const remaining = content.houses.filter(({ id }) => id !== selectedHouse.id);
                      updateContent("houses", remaining);
                      setSelectedHouseId(remaining[0]?.id || "");
                    }}
                    disabled={content.houses.length <= 1}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-40"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove house
                  </button>
                }
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="House name" value={selectedHouse.name} onChange={(value) => updateHouse(selectedHouse.id, (house) => ({ ...house, name: value }))} />
                  <label className="block text-xs font-semibold">
                    House color
                    <span className="mt-1.5 grid grid-cols-2 min-[380px]:grid-cols-4 gap-2">
                      {COLORS.map((color) => (
                        <button
                          key={color.value}
                          type="button"
                          aria-pressed={selectedHouse.color === color.value}
                          onClick={() => updateHouse(selectedHouse.id, (house) => ({ ...house, color: color.value }))}
                          className={`min-h-11 inline-flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-xs sm:text-[11px] transition ${
                            selectedHouse.color === color.value ? "border-primary bg-primary/5 text-foreground" : "border-border text-muted-foreground hover:bg-muted"
                          }`}
                        >
                          <span className={`h-2.5 w-2.5 rounded-full ${color.chip}`} />{color.label}
                        </button>
                      ))}
                    </span>
                  </label>
                  <Field label="Motto" value={selectedHouse.motto} onChange={(value) => updateHouse(selectedHouse.id, (house) => ({ ...house, motto: value }))} />

                  {/* Roster PDF Uploader (replaces raw URL box) */}
                  <div className="block min-w-0 text-xs font-semibold text-foreground">
                    <span>House Roster PDF <span className="font-normal text-muted-foreground">(Optional)</span></span>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 rounded-xl border border-border bg-background p-2.5 min-h-11">
                      {selectedHouse.rosterPdfUrl ? (
                        <>
                          <FileText className="h-4 w-4 shrink-0 text-primary" />
                          <a
                            href={selectedHouse.rosterPdfUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="min-w-0 flex-1 truncate text-xs font-medium text-primary hover:underline"
                          >
                            {selectedHouse.rosterPdfUrl.split("/").pop()?.replace(/^\d+_/, "") || "Roster.pdf"}
                          </a>
                          <button
                            type="button"
                            onClick={() => updateHouse(selectedHouse.id, (house) => ({ ...house, rosterPdfUrl: null }))}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                            aria-label="Remove roster PDF"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </>
                      ) : (
                        <span className="flex-1 text-xs font-normal text-muted-foreground">No PDF uploaded</span>
                      )}
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-muted/40 px-3 py-1.5 text-[11px] font-semibold text-foreground transition hover:bg-muted">
                        {uploadingRosterId === selectedHouse.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Upload className="h-3.5 w-3.5" />
                        )}
                        {selectedHouse.rosterPdfUrl ? "Replace PDF" : "Upload PDF"}
                        <input
                          type="file"
                          accept="application/pdf,.pdf"
                          className="sr-only"
                          disabled={uploadingRosterId === selectedHouse.id}
                          onChange={(e) => {
                            const f = e.target.files?.[0] || null;
                            e.target.value = "";
                            void handleRosterPdfUpload(selectedHouse.id, f);
                          }}
                        />
                      </label>
                    </div>
                  </div>

                  {/* Celebration Gallery Album Picker (replaces raw URL box) */}
                  <div className="sm:col-span-2 block min-w-0 text-xs font-semibold text-foreground">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span>Celebration Gallery Album <span className="font-normal text-muted-foreground">(Optional)</span></span>
                      <Link
                        href="/staff/webmaster/gallery"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
                      >
                        <Images className="h-3 w-3" /> Manage albums
                      </Link>
                    </div>
                    <div className="mt-1.5 relative">
                      <select
                        value={selectedHouse.galleryRedirectUrl || ""}
                        onChange={(e) =>
                          updateHouse(selectedHouse.id, (house) => ({
                            ...house,
                            galleryRedirectUrl: e.target.value,
                          }))
                        }
                        className="w-full min-h-11 rounded-xl border border-border bg-background px-3.5 py-2.5 text-base sm:text-sm font-medium text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15 appearance-none cursor-pointer"
                      >
                        <option value="">No gallery album linked</option>
                        <option value="/gallery">All Campus Gallery Photos</option>
                        {Array.from(new Set(galleryAlbums.map((a) => a.category.trim()).filter(Boolean))).map((cat) => (
                          <option key={`cat-${cat}`} value={`/gallery?category=${encodeURIComponent(cat)}`}>
                            Category: {cat}
                          </option>
                        ))}
                        {galleryAlbums.map((album) => (
                          <option key={album.id} value={`/gallery?category=${encodeURIComponent(album.category)}`}>
                            Album: {album.title} ({album.category})
                          </option>
                        ))}
                        {selectedHouse.galleryRedirectUrl &&
                          selectedHouse.galleryRedirectUrl !== "/gallery" &&
                          !galleryAlbums.some(
                            (a) => `/gallery?category=${encodeURIComponent(a.category)}` === selectedHouse.galleryRedirectUrl
                          ) && (
                            <option value={selectedHouse.galleryRedirectUrl}>
                              Current link: {selectedHouse.galleryRedirectUrl}
                            </option>
                          )}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    </div>
                    <span className="mt-1 block text-[11px] font-normal text-muted-foreground">
                      Pick an existing Photo Gallery album instead of typing a link.
                    </span>
                  </div>
                </div>

                <div className="mt-7 border-t border-border pt-5">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold">Championship history</h3>
                      <p className="mt-0.5 text-xs text-muted-foreground">Add only confirmed results. Titles are entered one per line.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => updateHouse(selectedHouse.id, (house) => ({
                        ...house,
                        championshipHistory: [...house.championshipHistory, { year: "", titles: [], points: 0 }],
                      }))}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold hover:bg-muted"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add result year
                    </button>
                  </div>
                  {selectedHouse.championshipHistory.length > 0 ? (
                    <div className="space-y-3">
                      {selectedHouse.championshipHistory.map((record, index) => (
                        <details key={`${selectedHouse.id}-history-${index}`} open={index === 0} className="group rounded-xl border border-border bg-muted/10">
                          <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3">
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary"><Trophy className="h-4 w-4" /></span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-xs font-bold">{record.year || "New result year"}</span>
                              <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                                {record.titles.length ? `${record.titles.length} title${record.titles.length === 1 ? "" : "s"} · ` : ""}{record.points} points
                              </span>
                            </span>
                            <ChevronDown className="h-4 w-4 text-muted-foreground transition group-open:rotate-180" />
                          </summary>
                          <div className="grid gap-4 border-t border-border p-4 sm:grid-cols-[1fr_150px_2fr_auto]">
                            <Field label="Year / session" value={record.year} onChange={(value) => updateHistory(selectedHouse.id, index, (current) => ({ ...current, year: value }))} />
                            <Field label="Points" type="number" value={String(record.points)} onChange={(value) => updateHistory(selectedHouse.id, index, (current) => ({ ...current, points: value === "" ? 0 : Number(value) }))} />
                            <Field label="Titles (one per line)" multiline value={record.titles.join("\n")} onChange={(value) => updateHistory(selectedHouse.id, index, (current) => ({ ...current, titles: value.split("\n").map((title) => title.trim()).filter(Boolean) }))} required={false} />
                            <button
                              type="button"
                              onClick={() => updateHouse(selectedHouse.id, (house) => ({
                                ...house,
                                championshipHistory: house.championshipHistory.filter((_, row) => row !== index),
                              }))}
                              aria-label={`Remove ${record.year || "result"} record`}
                              className="self-end rounded-lg border border-border p-2.5 text-muted-foreground hover:border-destructive/30 hover:bg-destructive/10 hover:text-destructive"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        </details>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-border px-4 py-8 text-center">
                      <Trophy className="mx-auto h-6 w-6 text-muted-foreground/50" />
                      <p className="mt-2 text-xs font-semibold">No history added</p>
                      <p className="mt-1 text-xs text-muted-foreground">Add confirmed results to show them in this house’s details.</p>
                    </div>
                  )}
                </div>

                <aside className="mt-5 flex items-start gap-2 rounded-xl border border-border bg-muted/30 p-3 text-[11px] leading-relaxed text-muted-foreground">
                  <FileText className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  House names, colors, motto, roster link, gallery link, and history appear together when a visitor opens this house.
                </aside>
              </Panel>
            )}
          </div>
        )}

        {activeTab === "teams" && (
          <div role="tabpanel" className="space-y-5">
            <Panel
              title="Available sports"
              description="These disciplines appear as tags on the public page. Enter one per line."
            >
              <Field
                label="Sports disciplines"
                multiline
                required={false}
                value={content.availableSports.join("\n")}
                onChange={(value) => updateContent("availableSports", value.split("\n").map((sport) => sport.trim()).filter(Boolean))}
              />
            </Panel>
            <Panel
              title="Varsity teams"
              description="Manage the published roster details and achievements for each college team."
              action={
                <button type="button" onClick={() => updateContent("varsityTeams", [...content.varsityTeams, emptyTeam(content.varsityTeams.length)])} className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-xs font-bold text-primary-foreground hover:opacity-90">
                  <Plus className="h-3.5 w-3.5" /> Add team
                </button>
              }
            >
              {content.varsityTeams.length ? (
                <div className="grid gap-3 lg:grid-cols-2">
                  {content.varsityTeams.map((team, index) => (
                    <article key={team.id} className="rounded-xl border border-border bg-background p-4">
                      <header className="mb-4 flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Users className="h-4 w-4" /></span>
                          <span className="truncate text-xs font-bold">{team.sport || `Team ${index + 1}`}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => updateContent("varsityTeams", content.varsityTeams.filter(({ id }) => id !== team.id))}
                          aria-label={`Remove ${team.sport || `team ${index + 1}`}`}
                          className="rounded-lg p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </header>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Field label="Team / sport" value={team.sport} onChange={(value) => updateTeam(team.id, (current) => ({ ...current, sport: value }))} />
                        <Field label="Captain" value={team.captain} onChange={(value) => updateTeam(team.id, (current) => ({ ...current, captain: value }))} />
                        <Field label="Coach / advisor" value={team.coach} onChange={(value) => updateTeam(team.id, (current) => ({ ...current, coach: value }))} />
                        <Field label="Achievements" value={team.achievements} onChange={(value) => updateTeam(team.id, (current) => ({ ...current, achievements: value }))} />
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-border px-4 py-8 text-center">
                  <Users className="mx-auto h-6 w-6 text-muted-foreground/50" />
                  <p className="mt-2 text-xs font-semibold">No varsity teams added</p>
                  <p className="mt-1 text-xs text-muted-foreground">Add a team to publish its roster information.</p>
                </div>
              )}
            </Panel>
          </div>
        )}

        <footer className="fixed inset-x-0 md:left-56 lg:left-64 bottom-0 z-30 border-t border-border bg-background/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(0,0,0,0.06)] backdrop-blur-md sm:px-6">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
            <p className={`min-w-0 truncate text-xs ${isDirty ? "font-semibold text-amber-700 dark:text-amber-300" : "text-muted-foreground"}`}>
              {isDirty ? "Unsaved changes" : "All changes saved"}
            </p>
            <div className="flex shrink-0 items-center gap-2 ml-auto">
              {isDirty && (
                <button type="button" onClick={discardChanges} disabled={saving} className="min-h-11 rounded-xl border border-border bg-card px-3.5 py-2.5 text-xs font-semibold hover:bg-muted disabled:opacity-50">
                  Discard
                </button>
              )}
              <button type="submit" disabled={saving || !isDirty} className="min-h-11 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground shadow-xs hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                {saving ? "Saving…" : "Save changes"}
              </button>
            </div>
          </div>
        </footer>
      </form>
    </main>
  );
}
