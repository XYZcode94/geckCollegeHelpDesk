"use client";

import React, { useState } from "react";
import { X, Building2, Loader2, AlertCircle } from "lucide-react";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onDepartmentCreated: () => void;
}

export function CreateDepartmentModal({ isOpen, onClose, onDepartmentCreated }: Props) {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/staff/webmaster/departments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          code: code.trim().toUpperCase(),
          description: description.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to create department.");
      }

      setName("");
      setCode("");
      setDescription("");
      onDepartmentCreated();
      onClose();
    } catch (err: any) {
      setError(err.message || "Error creating department.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-4 animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg max-h-[90dvh] flex flex-col overflow-hidden rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-2xl text-foreground space-y-5">
        <div className="flex items-center justify-between gap-3 border-b border-border pb-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent border border-primary/20 text-primary shrink-0">
              <Building2 className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-foreground truncate">Add New Department</h2>
              <p className="text-xs text-muted-foreground">Provision academic or administrative department</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs shrink-0">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs overflow-y-auto overscroll-contain">
          <div className="space-y-1.5">
            <label className="font-semibold text-foreground">
              Department Name <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Civil Engineering"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-11 sm:h-10 px-3 rounded-xl border border-input bg-background text-foreground text-base sm:text-xs focus:border-primary focus:ring-1 focus:ring-primary outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold text-foreground">
              Department Code <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. CE or CSE"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              className="w-full h-11 sm:h-10 px-3 rounded-xl border border-input bg-background font-mono font-bold text-foreground text-base sm:text-xs focus:border-primary focus:ring-1 focus:ring-primary outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold text-foreground">Description</label>
            <textarea
              rows={3}
              placeholder="Overview of the department, vision, or scope..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3 rounded-xl border border-input bg-background text-foreground text-base sm:text-xs focus:border-primary focus:ring-1 focus:ring-primary outline-none resize-none"
            />
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 pt-3 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto h-11 sm:h-9 px-4 rounded-xl border border-border text-xs font-semibold text-muted-foreground hover:bg-muted transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto h-11 sm:h-9 px-5 rounded-xl bg-primary text-primary-foreground text-xs font-bold uppercase tracking-wider hover:opacity-90 disabled:opacity-50 transition cursor-pointer flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Adding...</span>
                </>
              ) : (
                <span>Add Department</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}