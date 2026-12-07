import type { Metadata } from "next";
import { Quote, Mail, Phone, UserCheck } from "lucide-react";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  path: "/about/principals-message",
  title: "Principal's Message",
  description: "Welcome and academic perspective from the Principal of Government Engineering College Kishanganj.",
});

export default function PrincipalsMessagePage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h1 className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Principal's Message
        </h1>
        <p className="mt-1 text-xs font-medium uppercase tracking-widest text-primary">
          Leadership & Academic Vision
        </p>
      </div>

      <div className="rounded-xl border border-border bg-muted/10 p-5 sm:p-6">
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

        <div className="mt-6 border-t border-border pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h3 className="font-serif text-base font-bold text-foreground">
              Prof. (Dr.) Bhagwan Shree Ram
            </h3>
            <p className="text-xs font-medium text-muted-foreground">
              Principal, Government Engineering College Kishanganj
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-2 text-xs text-muted-foreground min-w-0">
            <a
              href="tel:9884223981"
              className="inline-flex min-h-11 sm:min-h-9 items-center gap-1.5 rounded-lg border border-border/70 bg-background px-3 py-2 sm:py-1.5 hover:text-primary transition-colors"
            >
              <Phone className="h-3.5 w-3.5 text-primary shrink-0" />
              <span>+91-9884223981</span>
            </a>
            <a
              href="mailto:geckishanganj@gmail.com"
              className="inline-flex min-h-11 sm:min-h-9 items-center gap-1.5 rounded-lg border border-border/70 bg-background px-3 py-2 sm:py-1.5 hover:text-primary transition-colors max-w-full"
            >
              <Mail className="h-3.5 w-3.5 text-primary shrink-0" />
              <span className="break-all">geckishanganj@gmail.com</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
