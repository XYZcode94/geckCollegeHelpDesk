import type { Metadata } from "next";
import { Mail } from "lucide-react";
import prisma from "@/lib/prisma";
import { createPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = createPageMetadata({
  path: "/about/administration",
  title: "College Administration",
  description:
    "Published administrative leadership and statutory authorities of Government Engineering College Kishanganj.",
});

interface AdminOfficer {
  name: string;
  designation: string;
  department?: string;
  email?: string;
}

export default async function AdministrationPage() {
  const authorities: AdminOfficer[] = [];

  try {
    const staffRows = await prisma.staff.findMany({
      where: {
        status: "ACTIVE",
        role: { in: ["REGISTRAR", "DEAN", "HOD", "FACULTY", "ADMIN"] },
      },
      select: {
        fullName: true,
        role: true,
        designation: true,
        department: true,
        email: true,
      },
      orderBy: [{ role: "desc" }, { fullName: "asc" }],
    });

    for (const s of staffRows) {
      const isStatutory =
        ["REGISTRAR", "DEAN", "HOD"].includes(s.role) ||
        /(hod|head|dean|registrar|principal|controller|tpo|coordinator)/i.test(s.designation || "");
      if (!isStatutory) continue;
      authorities.push({
        name: s.fullName,
        designation: s.designation || s.role,
        department: s.department || undefined,
        email: s.email || undefined,
      });
    }
  } catch (err) {
    console.error("Failed to load DB administration officers:", err);
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h1 className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          College Administration
        </h1>
        <p className="mt-1 text-xs font-medium uppercase tracking-widest text-primary">
          Governing Officials &amp; Departmental Heads
        </p>
      </div>

      <p className="text-sm leading-relaxed text-muted-foreground">
        Academic governance and departmental leadership at Government Engineering College, Kishanganj is coordinated by active Heads of Departments and institutional office holders.
      </p>

      {authorities.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card p-6 text-center text-xs text-muted-foreground">
          No administrative officers are currently published in the active registry.
        </div>
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {authorities.map((admin, idx) => (
              <article
                key={`${admin.email || admin.name}-${idx}`}
                className="rounded-xl border border-border bg-card p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold text-foreground leading-snug">
                      {admin.name}
                    </h2>
                    <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed">
                      {admin.designation}
                      {admin.department ? ` · ${admin.department}` : ""}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-md bg-muted px-2 py-0.5 font-mono text-[11px] font-bold text-muted-foreground">
                    #{idx + 1}
                  </span>
                </div>
                {admin.email && (
                  <a
                    href={`mailto:${admin.email}`}
                    className="flex min-h-11 items-center gap-2 rounded-lg border border-border/80 bg-muted/20 px-3 py-2 font-mono text-xs text-primary hover:bg-muted/50 transition-colors break-all"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0" />
                    <span className="min-w-0 break-all">{admin.email}</span>
                  </a>
                )}
              </article>
            ))}
          </div>

          <div className="hidden md:block overflow-x-auto overscroll-y-auto rounded-xl border border-border bg-card">
            <table className="w-full min-w-[600px] text-left text-xs sm:text-sm">
              <thead className="border-b border-border bg-muted/40 font-serif text-[11px] uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="py-3 px-4 sm:px-6">Sl.</th>
                  <th className="py-3 px-4 sm:px-6">Official Name</th>
                  <th className="py-3 px-4 sm:px-6">Designation / Department</th>
                  <th className="py-3 px-4 text-right sm:px-6">Official Contact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {authorities.map((admin, idx) => (
                  <tr key={`${admin.email || admin.name}-${idx}`} className="transition-colors hover:bg-muted/30">
                    <td className="py-3.5 px-4 font-mono font-bold text-muted-foreground sm:px-6">
                      {idx + 1}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-foreground sm:px-6">
                      {admin.name}
                    </td>
                    <td className="py-3.5 px-4 text-muted-foreground sm:px-6">
                      {admin.designation}
                      {admin.department ? ` · ${admin.department}` : ""}
                    </td>
                    <td className="py-3.5 px-4 text-right sm:px-6">
                      {admin.email ? (
                        <a
                          href={`mailto:${admin.email}`}
                          className="inline-flex items-center gap-1 font-mono text-xs text-primary hover:underline"
                        >
                          <Mail className="h-3.5 w-3.5 shrink-0" />
                          <span>{admin.email}</span>
                        </a>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
