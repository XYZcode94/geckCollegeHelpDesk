import type { Metadata } from "next";
import { Mail, Phone, MapPin, Building } from "lucide-react";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  path: "/about/contact-us",
  title: "Institutional Contact Directory",
  description: "Published contact details for the Principal's Secretariat and public inquiry offices at Government Engineering College Kishanganj.",
});

export default function ContactUsPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h1 className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Contact Us
        </h1>
        <p className="mt-1 text-xs font-medium uppercase tracking-widest text-primary">
          Communications & Public Inquiries Desk
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-4 sm:p-5 space-y-3 min-w-0">
          <div className="flex items-center gap-2 text-foreground font-bold text-sm">
            <Building className="h-4 w-4 text-primary shrink-0" />
            <span>Principal's Secretariat</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Prof. (Dr.) Bhagwan Shree Ram<br />
            Principal, GEC Kishanganj
          </p>
          <div className="pt-2 text-xs space-y-1.5">
            <a
              href="tel:9884223981"
              className="flex min-h-11 items-center gap-2 rounded-lg border border-border/70 bg-muted/20 px-3 py-2 hover:bg-muted/50 font-mono text-foreground transition-colors"
            >
              <Phone className="h-3.5 w-3.5 text-primary shrink-0" />
              <span>+91-9884223981</span>
            </a>
            <a
              href="mailto:geckishanganj@gmail.com"
              className="flex min-h-11 items-center gap-2 rounded-lg border border-border/70 bg-muted/20 px-3 py-2 hover:bg-muted/50 font-mono text-foreground transition-colors min-w-0"
            >
              <Mail className="h-3.5 w-3.5 text-primary shrink-0" />
              <span className="break-all">geckishanganj@gmail.com</span>
            </a>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-4 sm:p-5 space-y-3 min-w-0">
          <div className="flex items-center gap-2 text-foreground font-bold text-sm">
            <MapPin className="h-4 w-4 text-primary shrink-0" />
            <span>College Campus</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Mahesh Bathana, Kishanganj,<br />
            Bihar — 855107, India
          </p>
          <div className="pt-1">
            <span className="text-[11px] font-semibold text-muted-foreground block mb-1.5">
              General Inquiries:
            </span>
            <a
              href="tel:9570872406"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border/70 bg-muted/20 px-3 py-2 font-mono text-xs font-semibold text-foreground hover:bg-muted/50 transition-colors"
            >
              <Phone className="h-3.5 w-3.5 text-primary shrink-0" />
              <span>+91 95708 72406</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
