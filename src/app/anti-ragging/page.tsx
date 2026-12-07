import React from "react";
import prisma from "@/lib/prisma";
import { BackToHome } from "@/components/navigation/BackToHome";
import { resolveFacultyPhoto } from "@/lib/facultyPhotoResolver";
import { MemberAvatar } from "@/components/anti-ragging/MemberAvatar";
import { createPageMetadata } from "@/lib/seo";
import {
  Phone,
  Mail,
  Scale,
  Landmark,
  ExternalLink,
  Lock,
} from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = createPageMetadata({
  path: "/anti-ragging",
  title: "Internal Committee & Women Safety Cell",
  description:
    "Institutional Internal Committee and women-safety information, including published member and reporting details for Government Engineering College Kishanganj.",
});

export default async function AntiRaggingPage() {
  const [config, registeredStaffList] = await Promise.all([
    prisma.antiRaggingConfig.findUnique({
      where: { id: "default" },
      include: {
        members: {
          include: {
            faculty: {
              include: {
                department: true,
                staff: true,
              },
            },
          },
          orderBy: { order: "asc" },
        },
      },
    }),
    prisma.staff.findMany({
      where: { status: "ACTIVE" },
      select: {
        id: true,
        employeeId: true,
        email: true,
        avatarUrl: true,
      },
    }),
  ]);

  const staffByEmail = new Map<string, { id: string; employeeId: string; avatarUrl: string | null }>();
  for (const s of registeredStaffList) {
    if (s.email) {
      staffByEmail.set(s.email.toLowerCase().trim(), {
        id: s.id,
        employeeId: s.employeeId,
        avatarUrl: s.avatarUrl,
      });
    }
  }

  const rawMembers = config?.members || [];
  const headerTitle = config?.headerTitle || "Internal Committee (IC) & Women Safety Cell";
  const headerSubtitle =
    config?.headerSubtitle ||
    "Constituted under Sub-section (1) of Section 4 of the Sexual Harassment of Women at Workplace (Prevention, Prohibition and Redressal) Act, 2013 (Act No. 14 of 2013).";
  const sheBoxUrl = config?.sheBoxUrl || "https://shebox.wcd.gov.in/";
  const statutoryNotice =
    config?.statutoryNotice ||
    "Any aggrieved student, faculty member, or staff personnel can submit a written complaint directly to the Chairman / Nodal Officer or any designated committee member within 3 months of the date of incident. Inquiries are conducted in complete secrecy and strict adherence to natural justice principles.";

  const formattedMembers = rawMembers.map((item, idx) => {
    const fac = item.faculty;
    const cleanEmail = (item.email || fac?.email || "").toLowerCase().trim();
    const registeredUser = staffByEmail.get(cleanEmail);
    const facultyName = fac?.fullName || "Faculty Member";

    const stableId =
      fac?.facultyCode ||
      registeredUser?.employeeId ||
      fac?.id ||
      item.id ||
      (cleanEmail ? cleanEmail.split("@")[0] : `IC-FAC-${idx + 1}`);

    const { effectivePhotoUrl } = resolveFacultyPhoto({
      personalPhotoUrl: registeredUser?.avatarUrl || fac?.staff?.avatarUrl || null,
      defaultPhotoUrl: fac?.defaultPhotoUrl || null,
      stableId,
      email: cleanEmail,
      fullName: facultyName,
    });

    return {
      id: item.id,
      name: facultyName,
      role: item.role,
      department: fac?.department?.name || fac?.designation || "Engineering Faculty",
      isHead: Boolean(item.isHead),
      phone: item.phone || fac?.phone || "",
      email: cleanEmail,
      avatarUrl: effectivePhotoUrl,
    };
  });

  const headMember = formattedMembers.find((m) => m.isHead) || formattedMembers[0];
  const regularMembers = formattedMembers.filter((m) => m !== headMember);

  return (
    <div className="min-h-screen bg-background text-foreground pb-20 transition-colors duration-200">
      {/* ── 1. Editorial Header (Adaptive Neutral Contrast) ── */}
      <header className="pt-8 pb-10 border-b border-border">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-5">
          <BackToHome currentPage="Internal Committee (IC)" />

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pt-2">
            <div className="space-y-3 max-w-3xl">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-xs font-mono font-bold tracking-widest text-primary uppercase">
                  Government Engineering College, Kishanganj
                </span>
                <span className="text-muted-foreground hidden sm:inline">•</span>
                <span className="text-xs font-mono text-muted-foreground">Est. 2019</span>
              </div>

              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight text-foreground leading-tight">
                {headerTitle}
              </h1>

              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {headerSubtitle}
              </p>
            </div>

            {/* Statutory Confidentiality Seal */}
            <div className="shrink-0 border-l-2 border-border pl-4 py-1 space-y-1">
              <div className="flex items-center gap-1.5 text-foreground font-bold text-xs uppercase tracking-wider font-mono">
                <Lock className="h-3.5 w-3.5 text-primary" />
                <span>Protected Disclosure</span>
              </div>
              <p className="text-xs text-muted-foreground max-w-xs leading-normal">
                All communications and identities remain confidential under statutory legal immunity.
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* ── 2. Members Showcase (Card Design with Theme-Native Palettes) ── */}
      <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-10 space-y-12">
        {/* Nodal Officer / Presiding Lead Box */}
        {headMember && (
          <section className="space-y-3">
            <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground font-bold flex items-center gap-2">
              <Scale className="h-3.5 w-3.5 text-primary" />
              <span>Presiding Officer / Nodal Authority</span>
            </div>

            <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs">
              <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
                <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left min-w-0">
                  {/* Clean 96px Container with Neutral Ring */}
                  <MemberAvatar
                    avatarUrl={headMember.avatarUrl}
                    name={headMember.name}
                    className="h-24 w-24 rounded-2xl ring-1 ring-border shadow-xs"
                    textClassName="text-2xl"
                  />

                  <div className="space-y-1.5 min-w-0">
                    <span className="inline-block px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider bg-muted text-foreground border border-border">
                      {headMember.role}
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black text-foreground break-words">
                      {headMember.name}
                    </h2>
                    <p className="text-xs text-muted-foreground font-medium break-words">
                      {headMember.department}
                    </p>
                  </div>
                </div>

                {/* Theme-Adaptive Action Buttons */}
                <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-2.5 shrink-0 w-full lg:w-auto">
                  <a
                    href={`tel:${headMember.phone}`}
                    className="inline-flex min-h-11 items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-muted/50 hover:bg-foreground hover:text-background text-xs font-mono font-bold transition cursor-pointer text-foreground shadow-xs"
                  >
                    <Phone className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span>+91 {headMember.phone}</span>
                  </a>

                  <a
                    href={`mailto:${headMember.email}`}
                    className="inline-flex min-h-11 min-w-0 items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-muted/50 hover:bg-foreground hover:text-background text-xs font-mono font-bold transition cursor-pointer text-foreground shadow-xs"
                  >
                    <Mail className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span className="break-all sm:break-normal">{headMember.email}</span>
                  </a>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Regular Committee Members (3-Column Box Grid) */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-3 border-b border-border">
            <div>
              <h3 className="text-lg sm:text-xl font-black text-foreground">
                Internal Committee Members
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Students and staff can approach any member for guidance, assistance, or official redressal.
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-muted-foreground">
              {regularMembers.length} Appointed Members
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {regularMembers.map((member, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-border bg-card p-4 shadow-xs flex flex-col justify-between hover:border-foreground/30 transition-all gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  {/* Clean 80px Member Portrait */}
                  <MemberAvatar
                    avatarUrl={member.avatarUrl}
                    name={member.name}
                    className="h-20 w-20 rounded-xl ring-1 ring-border shadow-xs"
                    textClassName="text-xl"
                  />

                  <div className="min-w-0 flex-1 space-y-1">
                    <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider bg-muted text-muted-foreground border border-border">
                      {member.role}
                    </span>
                    <h4 className="text-sm sm:text-base font-bold text-foreground truncate">
                      {member.name}
                    </h4>
                    <p className="text-xs text-muted-foreground truncate">
                      {member.department}
                    </p>
                  </div>
                </div>

                {/* Uniform Contact Buttons */}
                <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-border font-mono">
                  <a
                    href={`tel:${member.phone}`}
                    className="flex min-h-11 sm:min-h-9 items-center justify-center gap-1.5 rounded-lg border border-border bg-muted/40 hover:bg-foreground hover:text-background py-2 px-2 text-[11px] font-bold transition-colors truncate text-foreground"
                  >
                    <Phone className="h-3 w-3 shrink-0" />
                    <span className="truncate">Call</span>
                  </a>

                  <a
                    href={`mailto:${member.email}`}
                    className="flex min-h-11 sm:min-h-9 items-center justify-center gap-1.5 rounded-lg border border-border bg-muted/40 hover:bg-foreground hover:text-background py-2 px-2 text-[11px] font-bold transition-colors truncate text-foreground"
                  >
                    <Mail className="h-3 w-3 shrink-0" />
                    <span className="truncate">Email</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── 3. 4-Step Standard Operating Procedure ── */}
        <section className="pt-8 border-t border-border space-y-5">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-widest text-primary font-bold mb-1">
              Standard Operating Procedure
            </div>
            <h3 className="text-lg sm:text-xl font-black text-foreground">
              Grievance Submission &amp; Inquiry Process
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
            <div className="rounded-xl border border-border bg-card p-4 space-y-1.5">
              <span className="text-[10px] font-mono font-black text-primary block">STEP 01</span>
              <h4 className="text-xs font-bold text-foreground">Submission</h4>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Submit a signed written complaint in a sealed envelope or email directly to the Presiding Officer within 90 days.
              </p>
            </div>

            <div className="rounded-xl border border-border bg-card p-4 space-y-1.5">
              <span className="text-[10px] font-mono font-black text-primary block">STEP 02</span>
              <h4 className="text-xs font-bold text-foreground">Initial Assessment</h4>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                The committee convenes within 7 working days to record statements and offer formal conciliation if requested.
              </p>
            </div>

            <div className="rounded-xl border border-border bg-card p-4 space-y-1.5">
              <span className="text-[10px] font-mono font-black text-primary block">STEP 03</span>
              <h4 className="text-xs font-bold text-foreground">Formal Inquiry</h4>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Proceedings are held under strict confidentiality with equal opportunities to produce evidence and cross-examine.
              </p>
            </div>

            <div className="rounded-xl border border-border bg-card p-4 space-y-1.5">
              <span className="text-[10px] font-mono font-black text-primary block">STEP 04</span>
              <h4 className="text-xs font-bold text-foreground">Report &amp; Action</h4>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                The inquiry report is submitted to the Principal within 10 days of completion for penal execution.
              </p>
            </div>
          </div>
        </section>

        {/* ── 4. Central SHe-Box Electronic Complaints Gateway ── */}
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground">
              <Landmark className="h-3.5 w-3.5 text-primary" />
              <span>Ministry of Women &amp; Child Development (Govt. of India)</span>
            </div>
            <h4 className="text-base sm:text-lg font-black text-foreground">
              Direct SHe-Box Electronic Complaints Gateway
            </h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Aggrieved individuals can also lodge complaints directly through the central government&apos;s SHe-Box portal, monitored by ministerial authorities.
            </p>
          </div>

          <a
            href={sheBoxUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-foreground text-background px-4 py-2.5 text-xs font-bold hover:opacity-90 transition shrink-0 cursor-pointer shadow-xs"
          >
            <span>Access SHe-Box Portal</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </section>

        {/* ── 5. Statutory Advisory ── */}
        <footer className="pt-6 border-t border-border space-y-2 text-xs text-muted-foreground">
          <div className="font-mono font-bold uppercase tracking-wider text-foreground">
            Statutory Grievance Redressal Mandate
          </div>
          <p className="leading-relaxed max-w-4xl text-[11px]">
            {statutoryNotice}
          </p>
          <div className="pt-2 text-[10px] font-mono text-muted-foreground uppercase">
            Government Engineering College, Kishanganj • Dept. of Science, Tech &amp; Tech Education, Govt. of Bihar
          </div>
        </footer>
      </main>
    </div>
  );
}