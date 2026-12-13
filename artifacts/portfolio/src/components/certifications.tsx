import { CredentialDetails } from "@/components/credential";
import { credential } from "@/data/credential";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

const certificates = [
  {
    name: "Google Analytics 4",
    issuer: "Google",
    desc: "Certified in GA4 measurement, event tracking, reporting and audience configuration.",
    badge: "GA4",
  },
  {
    name: "Google Business Profile",
    issuer: "Google",
    desc: "Certified in managing and optimising Google Business Profiles for local search visibility.",
    badge: "GBP",
  },
  {
    name: "Semrush Certification",
    issuer: "Semrush",
    desc: "Certified in using Semrush for SEO research, analysis and performance optimisation.",
    badge: "SEO",
  },
  {
    name: "HTML, CSS and JavaScript",
    issuer: "IBM",
    desc: "Certified in the core web technologies used to build responsive, interactive websites.",
    badge: "WEB",
  },
];

export function Certifications() {
  return (
    <>
      <article
        id="marketing-engineering-credential"
        className="scroll-mt-24 border border-primary/40 bg-card p-6 md:p-8"
      >
        <p className="font-mono text-xs uppercase tracking-widest text-primary">
          Featured certification
        </p>
        <h3 className="mt-4 text-2xl font-medium tracking-tight md:text-3xl">
          {credential.name}
        </h3>
        <p className="mt-1 font-mono text-sm text-muted-foreground">
          {credential.issuer}
        </p>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Systems thinking, problem prioritisation and AI-powered workflow
          design for practical marketing challenges.
        </p>
        <div className="mt-6 border-t border-border pt-4">
          <CredentialDetails />
        </div>
      </article>
      <Carousel
        aria-label="Other certifications"
        opts={{ align: "start" }}
        className="mt-8"
      >
        <div className="mb-4 flex items-center gap-2">
          <h3 className="mr-auto font-mono text-xs uppercase tracking-widest text-muted-foreground">
            Other certifications
          </h3>
          <CarouselPrevious className="static size-10 translate-y-0 rounded-none" />
          <CarouselNext className="static size-10 translate-y-0 rounded-none" />
        </div>
        <CarouselContent>
          {certificates.map((cert, i) => (
            <CarouselItem
              key={cert.name}
              aria-label={`${i + 1} of ${certificates.length}`}
              className="sm:basis-1/2"
            >
              <article className="h-full border border-border bg-card p-6 transition-colors hover:border-primary">
                <div className="mb-4 flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded border border-primary/30 bg-primary/5 font-mono text-xs text-primary">
                    {cert.badge}
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {cert.issuer}
                  </span>
                </div>
                <h4 className="mb-2 font-medium">{cert.name}</h4>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {cert.desc}
                </p>
              </article>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </>
  );
}
