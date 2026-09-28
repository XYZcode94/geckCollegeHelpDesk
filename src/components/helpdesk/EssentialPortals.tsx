import { ExternalLink, Award, GraduationCap, Laptop, Landmark, Globe } from "lucide-react";

const ESSENTIAL_LINKS = [
  {
    title: "NPTEL & SWAYAM",
    desc: "National MOOC portal for BEU mandatory credit-transfer online courses and certifications.",
    category: "Academics",
    href: "https://swayam.gov.in",
    icon: Globe,
  },
  {
    title: "National Scholarship Portal (NSP)",
    desc: "Central sector post-matric scholarship schemes for minority, SC/ST, and OBC students.",
    category: "Scholarship",
    href: "https://scholarships.gov.in",
    icon: Award,
  },
  {
    title: "Post Matric Scholarship (PMS) Bihar",
    desc: "Dedicated state portal for BC/EBC & SC/ST post-matric financial grants for engineering students.",
    category: "State Welfare",
    href: "https://pmsonline.bih.nic.in",
    icon: Landmark,
  },
  {
    title: "Bihar Student Credit Card (BSCC)",
    desc: "MNSSBY zero/low-interest education loans up to ₹4 Lakhs for tuition and living stipends.",
    category: "Financial Aid",
    href: "https://www.7nishchay-yuvaupmission.bihar.gov.in",
    icon: GraduationCap,
  },
  {
    title: "AICTE Internship Enterprise Portal",
    desc: "Verified government and corporate internship openings mandatory for pre-final year credits.",
    category: "Careers",
    href: "https://internship.aicte-india.org",
    icon: Laptop,
  },
];

export const EssentialPortals = () => {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="font-serif text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          Welfare Portals & Direct Links
        </h2>
        <p className="text-xs text-muted-foreground sm:text-sm">
          Official statutory portals for tuition assistance, scholarship verification, and internships.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ESSENTIAL_LINKS.map((link, idx) => {
          const Icon = link.icon;
          return (
            <a
              key={idx}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative flex flex-col justify-between rounded-xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-4 w-4" />
                  </div>
                  <ExternalLink className="h-4 w-4 text-muted-foreground opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary group-hover:opacity-100" />
                </div>
                <div className="mt-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                    {link.category}
                  </span>
                  <h3 className="mt-1 font-serif text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                    {link.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    {link.desc}
                  </p>
                </div>
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
};