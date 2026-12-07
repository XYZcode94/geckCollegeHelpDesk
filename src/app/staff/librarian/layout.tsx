"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Library, HelpCircle } from "lucide-react";

export default function LibrarianLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const navLinks = [
    {
      name: "Circulation Overview",
      href: "/staff/librarian/dashboard",
      icon: Library,
    },
    {
      name: "Book Inventory & Issuance",
      href: "/staff/librarian/books",
      icon: BookOpen,
    },
    {
      name: "Inquiries & Help Desk",
      href: "/staff/librarian/complaints",
      icon: HelpCircle,
    },
  ];

  return (
    <div className="w-full bg-background text-foreground flex flex-col">
      {/* Sub-navigation bar */}
      <div className="border-b border-border bg-card/60 backdrop-blur-xs px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="max-w-7xl mx-auto flex items-center gap-2 overflow-x-auto text-xs">
          {navLinks.map((tab) => {
            const Icon = tab.icon;
            const isActive = pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`inline-flex min-h-11 sm:min-h-9 items-center gap-2 px-3.5 py-2 rounded-xl whitespace-nowrap font-bold transition-colors ${
                  isActive
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{tab.name}</span>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}