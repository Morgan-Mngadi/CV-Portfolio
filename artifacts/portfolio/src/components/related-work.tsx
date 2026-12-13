import { studies } from "@/data/studies";

const related = {
  "seo-optimization-agent": ["reporting-automation", "ai-url-mapping"],
  "reporting-automation": ["seo-optimization-agent", "seasonal-seo-strategy"],
  "ai-url-mapping": ["commuteza", "reporting-automation"],
  commuteza: ["seasonal-seo-strategy", "ai-url-mapping"],
  "seasonal-seo-strategy": ["commuteza", "reporting-automation"],
};

export function RelatedWork({ section }: { section: keyof typeof related }) {
  return (
    <section className="my-10 border-t border-border pt-6">
      <h2 className="mb-5 font-mono text-xs uppercase tracking-widest text-muted-foreground">
        Related Work
      </h2>
      <div className="grid gap-4 md:grid-cols-2">
        {related[section].map((slug) => {
          const study = studies.find(
            (item) => item.href === "/projects/" + slug,
          );
          if (!study) return null;
          return (
            <a
              key={slug}
              href={study.href}
              className="block border border-border bg-card p-5 hover:border-primary focus-visible:outline-primary"
            >
              <h3 className="font-medium text-primary">{study.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {study.description}
              </p>
            </a>
          );
        })}
      </div>
    </section>
  );
}
