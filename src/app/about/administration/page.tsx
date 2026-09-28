import type { Metadata } from "next";
import { Mail, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "College Administration | GEC Kishanganj",
  description: "Official administrative leadership and statutory authorities of GEC Kishanganj.",
};

interface AdminOfficer {
  name: string;
  designation: string;
  email?: string;
}

const AUTHORITIES: AdminOfficer[] = [
  { name: "Dr. Bhagwan Shree Ram", designation: "Principal, GEC Kishanganj", email: "geckishanganj@gmail.com" },
  { name: "Dr. Neeraj Kumar", designation: "Dean, Research & Development Cell" },
  { name: "Prof. Vikash Kumar", designation: "Acting Registrar", email: "vikash07332@gmail.com" },
  { name: "Prof. Vikash Chandra Dinkar", designation: "Examination Controller", email: "vikashdinkarnitrkl@gmail.com" },
  { name: "Prof. Abhishek Kumar Ravi", designation: "Dean Academic, GECK" },
  { name: "Dr. Sandeep Agrawal", designation: "Training & Placement Officer (TPO)", email: "sandeepxag@yahoo.co.in" },
  { name: "Prof. Vikash Kumar", designation: "HOD, Department of Mechanical Engineering", email: "vikash07332@gmail.com" },
  { name: "Prof. Abhishek Kumar Ravi", designation: "HOD, Department of Civil Engineering" },
  { name: "Dr. Sandeep Agrawal", designation: "TPO Co-ordinator", email: "sandeepxag@yahoo.co.in" },
  { name: "Prof. Md Nisar Ahmed", designation: "Assistant Professor", email: "nisarzhcet@gmail.com" },
  { name: "Prof. Mukesh Kumar", designation: "Assistant Professor", email: "mukesh26nitp@gmail.com" },
  { name: "Prof. Niraj Kumar Nirala", designation: "Assistant Professor", email: "niralaniraj94@gmail.com" },
  { name: "Prof. Rajeev Ranjan", designation: "Assistant Professor", email: "rajeevr.ph21.ce@nitp.ac.in" },
];

export default function AdministrationPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h1 className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          College Administration
        </h1>
        <p className="mt-1 text-xs font-medium uppercase tracking-widest text-primary">
          Governing Officials & Statutory Authorities
        </p>
      </div>

      <p className="text-sm leading-relaxed text-muted-foreground">
        Government Engineering College, Kishanganj is led by a group of senior and experienced administrators headed by the Principal of the college. The administration is stewarded by the following key authorities:
      </p>

      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="border-b border-border bg-muted/40 font-serif text-[11px] uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="py-3 px-4 sm:px-6">Sl.</th>
              <th className="py-3 px-4 sm:px-6">Official Name</th>
              <th className="py-3 px-4 sm:px-6">Designation / Role</th>
              <th className="py-3 px-4 text-right sm:px-6">Official Contact</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {AUTHORITIES.map((admin, idx) => (
              <tr key={idx} className="transition-colors hover:bg-muted/30">
                <td className="py-3.5 px-4 font-mono font-bold text-muted-foreground sm:px-6">
                  {idx + 1}
                </td>
                <td className="py-3.5 px-4 font-semibold text-foreground sm:px-6">
                  {admin.name}
                </td>
                <td className="py-3.5 px-4 text-muted-foreground sm:px-6">
                  {admin.designation}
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
                  ) : (
                    <span className="text-xs text-muted-foreground font-mono">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
