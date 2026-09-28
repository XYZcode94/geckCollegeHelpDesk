import type { Metadata } from "next";
import { Mail, Phone, MapPin, Building } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact Us | About GEC Kishanganj",
  description: "Official contact directory for Government Engineering College Kishanganj.",
};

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
        <div className="rounded-xl border border-border bg-card p-5 space-y-3">
          <div className="flex items-center gap-2 text-foreground font-bold text-sm">
            <Building className="h-4 w-4 text-primary" />
            <span>Principal's Secretariat</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Prof. (Dr.) Bhagwan Shree Ram<br />
            Principal, GEC Kishanganj
          </p>
          <div className="pt-2 text-xs space-y-1.5">
            <p className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 text-primary" />
              <a href="tel:9884223981" className="hover:underline font-mono text-foreground">+91-9884223981</a>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-3.5 w-3.5 text-primary" />
              <a href="mailto:geckishanganj@gmail.com" className="hover:underline font-mono text-foreground">geckishanganj@gmail.com</a>
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 space-y-3">
          <div className="flex items-center gap-2 text-foreground font-bold text-sm">
            <MapPin className="h-4 w-4 text-primary" />
            <span>College Campus</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Mahesh Bathana, Kishanganj,<br />
            Bihar — 855107, India
          </p>
          <p className="text-xs text-muted-foreground pt-1">
            General Inquiries:{" "}
            <a href="tel:9570872406" className="font-mono font-semibold text-foreground hover:underline">
              +91 95708 72406
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
