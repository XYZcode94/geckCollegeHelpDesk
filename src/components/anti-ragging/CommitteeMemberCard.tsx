"use client";

import React from "react";
import { Phone, Mail } from "lucide-react";
import { FacultyGridAvatar } from "@/components/faculty/FacultyGridAvatar";

interface MemberProps {
  member: {
    id: string;
    name: string;
    role: string;
    department: string;
    isHead?: boolean;
    phone: string;
    email: string;
    avatarUrl: string | null;
  };
}

export function CommitteeMemberCard({ member }: MemberProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-xs hover:border-primary/50 transition-all flex flex-col justify-between gap-4">
      <div className="flex items-start gap-4">
        {/* Identical Avatar Component used on Department Pages */}
        <FacultyGridAvatar
          avatarUrl={member.avatarUrl}
          name={member.name}
        />

        {/* Details & Roles */}
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span
              className={`px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider ${
                member.isHead
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "bg-muted border border-border text-muted-foreground"
              }`}
            >
              {member.role}
            </span>
          </div>

          <h3 className="text-base sm:text-lg font-bold text-foreground truncate">
            {member.name}
          </h3>

          <p className="text-xs text-primary font-semibold truncate">
            {member.department}
          </p>
        </div>
      </div>

      {/* Direct Contact Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-2 border-t border-border/70">
        <a
          href={`tel:${member.phone}`}
          className="flex min-h-11 sm:min-h-9 items-center justify-center gap-2 rounded-xl border border-border bg-muted/20 py-2 px-3 font-mono text-xs font-semibold hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors min-w-0 cursor-pointer"
        >
          <Phone className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">+91 {member.phone}</span>
        </a>

        <a
          href={`mailto:${member.email}`}
          className="flex min-h-11 sm:min-h-9 items-center justify-center gap-2 rounded-xl border border-border bg-muted/20 py-2 px-3 font-mono text-xs font-semibold hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors min-w-0 cursor-pointer"
        >
          <Mail className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{member.email}</span>
        </a>
      </div>
    </div>
  );
}