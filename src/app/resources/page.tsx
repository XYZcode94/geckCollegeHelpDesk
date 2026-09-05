import React from "react";
import Link from "next/link";
import { BackToHome } from "@/components/navigation/BackToHome";
import { 
  BookOpen, Bell, CalendarDays, Users2, FileSpreadsheet, 
  GraduationCap, Clock, Briefcase, HeartHandshake, Stethoscope, 
  Trophy, Award, ArrowRight 
} from "lucide-react";

interface ResourceCard {
  id: string;
  title: string;
  category: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  badge: string;
  actionText: string;
  isExternal?: boolean;
  externalUrl?: string;
}

const studentResources: ResourceCard[] = [
  { 
    id: "library", 
    title: "Central Library Services", 
    category: "Academic Support", 
    description: "Access 85,000+ print volumes, IEEE/ACM digital repositories, and quiet study carrels.", 
    icon: BookOpen, 
    badge: "Open 24/7", 
    actionText: "Access Digital Library" 
  },
  { 
    id: "notices", 
    title: "Official Notice Board", 
    category: "Announcements", 
    description: "Real-time updates regarding circulars, registration deadlines, and administrative orders.", 
    icon: Bell, 
    badge: "Updated Daily", 
    actionText: "View All Circulars" 
  },
  { 
    id: "calendar", 
    title: "Academic Calendar 2026-27", 
    category: "Schedules", 
    description: "Comprehensive semester milestones, instructional days, mid-terms, and official holidays.", 
    icon: CalendarDays, 
    badge: "Official Schedule", 
    actionText: "Open Calendar Details" 
  },
  { 
    id: "exams", 
    title: "Exam Schedule & Seating", 
    category: "Examinations", 
    description: "Find semester exam datesheets, hall ticket downloads, and room allocation matrices.", 
    icon: FileSpreadsheet, 
    badge: "Academic Session", 
    actionText: "Check Datesheets" 
  },
  { 
    id: "curriculum", 
    title: "Syllabus & Curriculum", 
    category: "Academics", 
    description: "Full credit structures, electives catalogs, and course objectives for all engineering branches.", 
    icon: GraduationCap, 
    badge: "AICTE Aligned", 
    actionText: "Browse Syllabi" 
  },
  { 
    id: "timetable", 
    title: "Class & Lab Timetable", 
    category: "Schedules", 
    description: "Weekly lecture schedules, tutorial groups, and practical laboratory batch allotments.", 
    icon: Clock, 
    badge: "Semester I-VIII", 
    actionText: "View Timetable" 
  },
  { 
    id: "career", 
    title: "Career & Placement Cell", 
    category: "Training", 
    description: "Internship postings, campus placement preparation kits, mock interviews, and resume reviews.", 
    icon: Briefcase, 
    badge: "Active Placement Cell", 
    actionText: "Explore Opportunities" 
  },
  { 
    id: "alumni", 
    title: "Alumni Network Portal", 
    category: "Networking", 
    description: "Connect with graduates working across public sector units, tech enterprises, and research institutes.", 
    icon: Users2, 
    badge: "Active Network", 
    actionText: "Connect with Alumni" 
  },
  { 
    id: "sports-facilities", 
    title: "Sports & Athletic Facilities", 
    category: "Campus Life", 
    description: "Multi-sport outdoor grounds, badminton courts, gymnasium, and inter-branch championship schedules.", 
    icon: Trophy, 
    badge: "Campus Grounds", 
    actionText: "View Facilities" 
  },
  { 
    id: "counseling", 
    title: "Counseling & Student Wellness", 
    category: "Support", 
    description: "Confidential one-on-one academic mentoring, stress management, and psychological support.", 
    icon: HeartHandshake, 
    badge: "100% Confidential", 
    actionText: "Book a Session" 
  },
  { 
    id: "health", 
    title: "Campus Health Services", 
    category: "Medical", 
    description: "24/7 on-campus infirmary, licensed medical officer, first aid, and ambulance dispatch.", 
    icon: Stethoscope, 
    badge: "24/7 Emergency", 
    actionText: "Dispensary Details" 
  },
  { 
    id: "campus/hostel", 
    title: "Residential & Hostel Desk", 
    category: "Accommodation", 
    description: "Hostel wardens, room allotments, curfew guidelines, mess schedules, and residential inquiries.", 
    icon: Award, 
    badge: "Hostel Wing", 
    actionText: "Open Residential Hub",
    isExternal: false
  },
];

export default function ResourcesPage() {
  return (
    <div className="min-h-screen bg-background text-foreground pb-20 transition-colors duration-300">
      
      {/* Header Banner */}
      <div className="border-b border-border bg-card/60 backdrop-blur-md py-10 transition-colors">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          {/* Standardized Breadcrumb Back Navigation */}
          <BackToHome currentPage="Academic Resources" />

          <div className="max-w-3xl">
            <span className="inline-flex items-center rounded-full bg-primary/10 border border-primary/20 px-3 py-1 text-xs font-semibold text-primary">
              Student Information Hub
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Student Resources & Academic Portals
            </h1>
            <p className="mt-3 text-base text-muted-foreground">
              Select any dedicated portal below for detailed schedules, downloadable guidelines, curriculum syllabi, and administrative desk contacts.
            </p>
          </div>
        </div>
      </div>

      {/* Balanced 12-Card Grid (Exact 3x4 Layout) */}
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {studentResources.map((resource) => {
            const IconComponent = resource.icon;
            
            // Route 'notices' straight to the active circular board
            const targetHref = resource.id === "notices"
              ? "/notices"
              : resource.id.startsWith("campus/")
              ? `/${resource.id}`
              : `/resources/${resource.id}`;

            return (
              <div
                key={resource.id}
                className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-xs transition-all hover:-translate-y-1 hover:border-primary/50 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                      <IconComponent className="h-6 w-6" />
                    </div>
                    <span className="rounded-full bg-muted border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground">
                      {resource.badge}
                    </span>
                  </div>

                  <div className="mt-5">
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      {resource.category}
                    </span>
                    <h2 className="mt-1 text-lg font-bold text-foreground group-hover:text-primary transition-colors">
                      {resource.title}
                    </h2>
                    <p className="mt-2 text-sm text-muted-foreground line-clamp-3">
                      {resource.description}
                    </p>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-border">
                  <Link
                    href={targetHref}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-semibold text-foreground transition-all group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground"
                  >
                    <span>{resource.actionText}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}