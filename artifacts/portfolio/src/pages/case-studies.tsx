import { studies } from "@/data/studies";
import { credential } from "@/data/credential";
import { Recognition } from "@/components/credential";
import { ArrowUpRight, CirclePause } from "lucide-react";
import { Link } from "wouter";
import { Seo } from "@/components/seo";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";

export default function CaseStudies() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Seo path="/projects" />
      <div className="fixed inset-0 pointer-events-none z-0" style={{ backgroundImage: "linear-gradient(hsl(var(--border) / 0.4) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--border) / 0.4) 1px, transparent 1px)", backgroundSize: "80px 80px" }} />
      <SiteNav />
      <main className="relative z-10 max-w-6xl mx-auto px-6 pt-12">
        <header className="border-b border-border py-16 lg:py-24 max-w-4xl">
          <p className="font-mono text-xs uppercase tracking-widest text-primary mb-6">Selected work</p>
          <h1 className="text-5xl md:text-7xl font-medium tracking-tight leading-[0.9] mb-8">Case <span className="text-primary">Studies</span></h1>
          <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl">My work in organic search growth, marketing analytics and marketing engineering spans technical SEO, digital products, reporting automation and AI-powered workflow design.</p>
        </header>
        <section className="py-16 lg:py-20 space-y-16">
          {studies.map((study) => (
            <article key={study.href} className={`w-full min-h-[280px] border border-border bg-card/40 ${study.featured ? "lg:grid lg:grid-cols-[1.05fr_0.95fr]" : ""}`}>
              {study.image && <div className="border-b lg:border-b-0 lg:border-r border-border p-5 lg:p-8 flex items-center"><img src={study.image} alt="CommuteZA website displayed on a MacBook Air" className="w-full object-contain" /></div>}
              <div className="p-8 lg:p-12 flex flex-col justify-center">
                <p className="font-mono text-xs uppercase tracking-widest text-primary mb-5">{study.eyebrow}</p>
                {study.href === "/projects/commuteza" && (
                  <div className="mb-6 inline-flex w-fit items-center gap-2 border border-amber-400/50 bg-amber-400/10 px-3 py-2 font-mono text-xs uppercase tracking-widest text-amber-300" role="status">
                    <CirclePause className="h-4 w-4" aria-hidden="true" />
                    Functionality currently paused
                  </div>
                )}
                <h2 className="text-3xl md:text-5xl font-medium tracking-tight mb-6">{study.title}</h2>
                <p className="text-muted-foreground leading-relaxed mb-8 max-w-xl">{study.description}</p>
                {study.href === credential.project && <Recognition compact />}
                <div className="flex flex-wrap gap-2 mb-8">{study.tags.map((tag) => <span key={tag} className="border border-primary/60 px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-primary">{tag}</span>)}</div>
                <Link href={study.href} className="inline-flex items-center gap-2 text-primary font-medium hover:underline w-fit">Read case study <ArrowUpRight className="w-4 h-4" /></Link>
              </div>
            </article>
          ))}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
