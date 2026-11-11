
import {
  ExternalLink,
  Award,
  GraduationCap,
  Laptop,
  Landmark,
  Globe,
  University,
  Bell,
  FileCheck,
  BookOpen,
  Monitor,
  Building2,
  ShieldCheck,
  BriefcaseBusiness,
} from "lucide-react";

const ESSENTIAL_LINKS = [
  // Existing portals
  {
    title: "NPTEL & SWAYAM",
    desc: "National online learning platforms for engineering courses and certifications.",
    category: "Academics",
    href: "https://swayam.gov.in",
    icon: Globe,
  },
  {
    title: "National Scholarship Portal (NSP)",
    desc: "Central government scholarship schemes for eligible students.",
    category: "Scholarship",
    href: "https://scholarships.gov.in",
    icon: Award,
  },
  {
    title: "Post Matric Scholarship (PMS) Bihar",
    desc: "Bihar post-matric scholarship portal for eligible BC, EBC and SC/ST students.",
    category: "State Welfare",
    href: "https://pmsonline.bih.nic.in",
    icon: Landmark,
  },
  {
    title: "Bihar Student Credit Card (BSCC)",
    desc: "Bihar government education loan scheme for eligible students.",
    category: "Financial Aid",
    href: "https://www.7nishchay-yuvaupmission.bihar.gov.in",
    icon: GraduationCap,
  },
  {
    title: "AICTE Internship Portal",
    desc: "Explore internship opportunities and technical skill development programmes.",
    category: "Careers",
    href: "https://internship.aicte-india.org",
    icon: Laptop,
  },

  // University portals
  {
    title: "Bihar Engineering University (BEU)",
    desc: "Official university website for academic information and announcements.",
    category: "University",
    href: "https://beu-bih.ac.in/",
    icon: University,
  },

  {
    title: "BEU Student ERP",
    desc: "University student examination and academic services portal.",
    category: "Student Services",
    href: "https://beu.intelliexams.com/beuexams/LoginScreens/frmStudentLoginPage.aspx",
    icon: Monitor,
  },

  // Institutional portals
  {
    title: "GEC Kishanganj",
    desc: "Official college website for notices, departments, admissions and campus information.",
    category: "College",
    href: "https://www.geckishanganj.org/",
    icon: Building2,
  },
  
  {
    title: "AICTE Official Portal",
    desc: "Technical education approvals, regulations, initiatives and academic resources.",
    category: "Technical Education",
    href: "https://www.aicte-india.org/",
    icon: ShieldCheck,
  },
  {
    title: "NPTEL Official Portal",
    desc: "Engineering courses, online learning and certification resources.",
    category: "Online Learning",
    href: "https://nptel.ac.in/",
    icon: GraduationCap,
  },
  {
    title: "Bihar Internship Portal",
    desc: "Explore internship and skill development opportunities in Bihar.",
    category: "Careers",
    href: "https://internship.bihar.gov.in/",
    icon: BriefcaseBusiness,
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
          Official university, academic, scholarship and student service portals.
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
