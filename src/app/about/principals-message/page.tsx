import type { Metadata } from "next";
import Image from "next/image";
import { Quote, Mail, Phone, Building2 } from "lucide-react";
import prisma, { isDatabaseConfigured } from "@/lib/prisma";
import { createPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = createPageMetadata({
  path: "/about/principals-message",
  title: "Principal's Message",
  description:
    "Welcome and academic perspective from the Principal of Government Engineering College Kishanganj.",
});

const FALLBACK_PRINCIPAL_PHOTO =
  "https://res.cloudinary.com/ds57pb4fv/image/upload/v1798357509/college-portal/faculty-avatars/1798357509303_Screenshot_2026-06-30-01-40-26-60_40deb401b9ffe8e1df2f1cc5ba480b12-768x766.jpg";

async function getPrincipalProfile() {
  if (!isDatabaseConfigured()) {
    return {
      fullName: "Prof. (Dr.) Bhagwan Shree Ram",
      email: "geckishanganj@gmail.com",
      phone: "+91-9884223981",
      photoUrl: FALLBACK_PRINCIPAL_PHOTO,
    };
  }

  try {
    const staff = await prisma.staff.findFirst({
      where: {
        status: "ACTIVE",
        OR: [
          { employeeId: "EMP-EE-HOD" },
          { designation: { contains: "Principal", mode: "insensitive" } },
        ],
      },
      select: {
        fullName: true,
        email: true,
        phone: true,
        avatarUrl: true,
      },
    });

    const livePhoto = staff?.avatarUrl || FALLBACK_PRINCIPAL_PHOTO;

    return {
      fullName: staff?.fullName || "Prof. (Dr.) Bhagwan Shree Ram",
      email: "geckishanganj@gmail.com",
      phone: staff?.phone ? `+91-${staff.phone.replace(/^\+?91-?/, "")}` : "+91-9884223981",
      photoUrl: livePhoto,
    };
  } catch {
    return {
      fullName: "Prof. (Dr.) Bhagwan Shree Ram",
      email: "geckishanganj@gmail.com",
      phone: "+91-9884223981",
      photoUrl: FALLBACK_PRINCIPAL_PHOTO,
    };
  }
}

export default async function PrincipalsMessagePage() {
  const principal = await getPrincipalProfile();

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h1 className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Principal&apos;s Message
        </h1>
        <p className="mt-1 text-xs font-medium uppercase tracking-widest text-primary">
          Leadership &amp; Academic Vision
        </p>
      </div>

      {/* Principal Portrait & Identity Header */}
      <div className="flex flex-col items-center gap-5 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:p-6 shadow-xs">
        <div className="relative h-36 w-36 shrink-0 overflow-hidden rounded-2xl border-2 border-primary/40 bg-muted shadow-sm sm:h-40 sm:w-40">
          <Image
            src={principal.photoUrl}
            alt={principal.fullName}
            fill
            sizes="160px"
            priority
            className="object-cover object-top"
          />
        </div>

        <div className="min-w-0 flex-1 text-center sm:text-left space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-primary">
            <Building2 className="h-3 w-3" />
            Principal&apos;s Office
          </span>
          <h2 className="font-serif text-xl font-bold text-foreground sm:text-2xl">
            {principal.fullName}
          </h2>
          <p className="text-xs font-medium text-muted-foreground sm:text-sm">
            Principal, Government Engineering College Kishanganj
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-1 sm:justify-start text-xs text-muted-foreground">
            <a
              href={`tel:${principal.phone.replace(/[^+\d]/g, "")}`}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 hover:text-primary transition-colors"
            >
              <Phone className="h-3.5 w-3.5 text-primary shrink-0" />
              <span>{principal.phone}</span>
            </a>
            <a
              href={`mailto:${principal.email}`}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 hover:text-primary transition-colors max-w-full"
            >
              <Mail className="h-3.5 w-3.5 text-primary shrink-0" />
              <span className="break-all">{principal.email}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Message Card */}
      <div className="rounded-2xl border border-border bg-muted/10 p-5 sm:p-6">
        <Quote className="h-8 w-8 text-primary/30" />
        <div className="mt-2 space-y-4 text-sm leading-relaxed text-muted-foreground">
          <p>
            Government Engineering College Kishanganj is located in a gorgeous setting in the foothills of the Himalayas, in the district of Kishanganj which is the only district in the state of Bihar that is adjacent to four nations and two states, all of which have people of different ethnicity, religion, language, and cuisines.
          </p>
          <p>
            This not only offers our students with a superior education, but also gives them a taste of entirely new worlds and the opportunity to engage with and comprehend many cultures. As a result, our students are more qualified to work in Indian as well as multinational institutions. The College’s establishment has brought quality technical education closer to home for underprivileged students at affordable cost.
          </p>
          <p>
            With the adoption of Science and Technology, as well as the holistic growth and character building of students, we are devoted to making people’s lives better and more environmentally sustainable. Our primary goal is to make engineering a fun experience for students by Institute-Industry collaboration, Institute-Research collaboration, combining theory and practice in pedagogy, nurturing and fostering critical thinking and problem-solving among students.
          </p>
          <p>
            Furthermore, we hope to become a hub for technical talent, instilling in our students a love for creativity, lifelong learning, and driving them toward start-up ideas, in order to serve as a catalyst and seed for industrial growth in the region and throughout the country. We will also work with numerous educational institutions in the local area to attract fresh talent to technical education.
          </p>
          <p className="font-medium text-foreground">
            I wish all of my students the best of luck in their future endeavors.
          </p>
        </div>

        <div className="mt-6 border-t border-border pt-4">
          <h3 className="font-serif text-base font-bold text-foreground">
            {principal.fullName}
          </h3>
          <p className="text-xs font-medium text-muted-foreground">
            Principal, Government Engineering College Kishanganj
          </p>
        </div>
      </div>
    </div>
  );
}
