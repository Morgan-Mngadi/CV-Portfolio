import { Button } from "@/components/ui/button";
import { aboutFaqs as FAQS } from "@/data/faqs";
import { motion } from "framer-motion";
import type { Variants } from "framer-motion";
import { ArrowUpRight, Mail, MapPin, Award, TrendingUp, Zap, Globe, BarChart3, CheckCircle2, CalendarDays } from "lucide-react";
import { Link } from "wouter";
import { Seo } from "@/components/seo";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { AnimatedMetric } from "@/components/animated-metric";
import { Lanyard } from "@/components/lanyard";

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 0 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
};

const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const EXPERIENCE = [
  {
    company: "Accenture Song",
    logo: "/company-logos/accenture.svg",
    role: "SEO Specialist",
    period: "Jan 2026 to Present",
    location: "Midrand, JHB",
    current: true,
    description:
      "At Accenture Song, I contribute to SEO strategy across enterprise projects, including telecommunications and a pre-launch B2C SaaS platform spanning five industries. I conduct keyword and opportunity research to inform site architecture and launch strategy, identifying opportunities representing 6M+ monthly searches.\n\nI’ve also developed Looker Studio dashboards for keyword intelligence, content performance and automated monthly reporting, allowing teams to focus more on insights and recommendations.\n\nI work cross-functionally with strategy, development and performance teams to embed SEO requirements into website implementation before launch.",
    tags: ["SEO Strategy", "Keyword Intelligence", "Looker Studio", "Site Architecture", "Pre-launch SEO"],
  },
  {
    company: "Flume Digital Marketing",
    logo: "/company-logos/flume.svg",
    role: "Junior SEO Specialist",
    period: "Nov 2023 to Dec 2025",
    location: "Bryanston, JHB",
    current: false,
    description:
      "Managed SEO implementation across finance, education, humanitarian, courier, hospitality and automotive verticals. Delivered technical audits, on-page optimisation, structured data deployment and CMS implementation across WordPress, Webflow, Umbraco, Pimcore and headless CMS setups. Contributed implementation work to campaigns recognised with two Assegai honours under senior strategic direction.",
    tags: ["Multi industry", "Structured Data", "WordPress", "Webflow", "Umbraco", "Pimcore", "Headless CMS"],
    award: "Contributed to 2× Assegai honours",
  },
  {
    company: "IMS Ad Agency",
    logo: "/company-logos/ims.svg",
    role: "SEO & Analytics Associate",
    period: "Mar 2023 to Sep 2023",
    location: "Lonehill, JHB",
    current: false,
    description:
      "Built a foundation in SEO and analytics across multiple client accounts, mainly working on WordPress and Webflow websites. Keyword research, on-page optimisation, technical audits and performance reporting using GSC, SEMrush and Looker Studio.",
    tags: ["SEO Foundations", "WordPress", "Webflow", "Analytics", "Reporting"],
  },
];

const PILLARS_EXPANDED = [
  {
    number: "01",
    icon: <TrendingUp className="w-5 h-5" />,
    title: "Organic Search Growth Strategy",
    summary: "Intent mapping, content systems, YouTube integration, SERP optimisation, AI Overview structuring.",
    detail: [
      "Keyword and intent mapping aligned to business goals and conversion stages",
      "Content systems designed for topical authority and scalable production",
      "YouTube integration as a search surface with titles, descriptions, chapters, and entity alignment",
      "SERP feature optimisation: featured snippets, People Also Ask, and knowledge panels",
      "AI Overview structuring with content architecture and entity clarity for LLM visible results",
    ],
  },
  {
    number: "02",
    icon: <Zap className="w-5 h-5" />,
    title: "Technical Search Infrastructure",
    summary: "Crawl optimisation, canonicalisation, duplication resolution, schema, indexation control, HTML/CSS/JS collaboration.",
    detail: [
      "Crawl budget management via robots.txt, XML sitemaps, and internal link architecture",
      "Canonical strategy and duplication resolution across parameterised and paginated URLs",
      "Structured data JSON LD implementation: Article, Product, FAQ, LocalBusiness, BreadcrumbList",
      "Indexation control using noindex, hreflang, and coverage report triage in Search Console",
      "Cross functional HTML/CSS/JS collaboration with dev teams for implementation accuracy",
    ],
  },
  {
    number: "03",
    icon: <Globe className="w-5 h-5" />,
    title: "Local & Authority Systems",
    summary: "Google Business Profile, Bing Places, entity signals, local schema, brand visibility.",
    detail: [
      "Google Business Profile setup, verification, category optimisation and review strategy",
      "Bing Places listing management and cross-platform NAP consistency",
      "Entity and knowledge graph signals through Wikipedia alignment, brand mentions, and structured references",
      "LocalBusiness and GeoCoordinates schema implementation for local SERP features",
      "Brand visibility campaigns combining organic, GBP, and off site authority building",
    ],
  },
  {
    number: "04",
    icon: <BarChart3 className="w-5 h-5" />,
    title: "Analytics & Revenue Attribution",
    summary: "GA4 custom events, GTM configuration, organic conversion tracking, ecommerce revenue reporting.",
    detail: [
      "GA4 custom event configuration for micro and macro conversion tracking",
      "GTM container management with trigger setup, variable configuration, and tag auditing",
      "Organic channel attribution segmentation in GA4 and Looker Studio",
      "Ecommerce revenue reporting tied to organic search performance and keyword level ROI",
      "Monthly performance dashboards tracking impressions, clicks, conversions, and revenue",
    ],
  },
  {
    number: "05",
    icon: <Zap className="w-5 h-5" />,
    title: "Marketing Engineering & Automation",
    summary: "Applying systems thinking, AI and automation to make marketing operations more consistent, effective and scalable.",
    detail: [
      "Identify and prioritise marketing problems before choosing tools.",
      "Break complex processes into repeatable workflows.",
      "Design reusable AI agents and structured instructions.",
      "Automate repetitive reporting, research and optimisation tasks.",
      "Keep specialists responsible for review, quality assurance and final decisions.",
      "Measure workflow performance and refine each step.",
    ],
  },
];

const CLIENT_LOGOS = [
  { name: "Regent Business School", src: "/client-logos/regent-business-school.png" },
  { name: "PSG", src: "/client-logos/psg.png" },
  { name: "Lenmed", src: "/client-logos/lenmed.png" },
  { name: "Doctors Without Borders", src: "/client-logos/doctors-without-borders.png" },
  { name: "Automark", src: "/client-logos/automark.png" },
  { name: "Lexus Pre-Owned", src: "/client-logos/lexus-pre-owned.png" },
  { name: "Computer Mania", src: "/client-logos/computer-mania.png" },
  { name: "The Capital", src: "/client-logos/the-capital.png" },
  { name: "Seabourne Logistics", src: "/client-logos/seabourne-logistics.png" },
  { name: "The Courier Guy", src: "/client-logos/the-courier-guy.png" },
  { name: "Yaskawa", src: "/client-logos/yaskawa.png" },
  { name: "SPAR2U", src: "/client-logos/spar2u.png" },
];

const PROFILE_FOCUS = [
  {
    label: "SEO",
    title: "Technical Search Systems",
    detail: "Search infrastructure, structured data, CMS implementation, indexation, rendering, and technical QA.",
  },
  {
    label: "Analytics",
    title: "GA4, GTM & Reporting",
    detail: "Event tracking, organic attribution, lead measurement, ecommerce reporting, and Looker Studio dashboards.",
  },
  {
    label: "Product",
    title: "CommuteZA & Digital Products",
    detail: "Product-led SEO experiments across information architecture, metadata, redirects, schema, and measurement.",
  },
  {
    label: "Growth",
    title: "Organic Search Growth Strategy",
    detail: "Connecting search visibility, user intent, technical execution, content systems, and business outcomes.",
  },
  {
    label: "Engineering",
    title: "Marketing Engineering & AI Systems",
    detail: "Problem identification, systems thinking, AI-powered agents, workflow automation and scalable marketing operations.",
    href: "/areas-of-expertise#marketing-engineering",
  },
];

const MARKETING_ENGINEER_CASE_STUDIES = [
  {
    number: "01",
    label: "Reporting automation",
    title: "Looker Studio reporting systems",
    detail: "Automated reporting workflows that turn Search Console, GA4, and performance data into clearer monthly decisions.",
    href: "/projects/reporting-automation",
    cta: "Explore reporting automation",
    icon: <BarChart3 className="size-5 text-primary" aria-hidden="true" />,
  },
  {
    number: "02",
    label: "AI automations",
    title: "AI URL mapping",
    detail: "Practical AI-assisted workflows for turning large sets of URLs, intent signals, and content decisions into a repeatable system.",
    href: "/projects/ai-url-mapping",
    cta: "Explore the AI workflow",
    icon: <Zap className="size-5 text-primary" aria-hidden="true" />,
  },
  {
    number: "03",
    label: "Agents for optimisation",
    title: "SEO optimisation agent",
    detail: "An agent-led approach to finding optimisation opportunities and helping teams move from analysis to useful next actions.",
    href: "/projects/seo-optimization-agent",
    cta: "Explore the optimisation agent",
    icon: <TrendingUp className="size-5 text-primary" aria-hidden="true" />,
  },
];

export default function About() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Seo path="/about" />
      {/* Grid background */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          backgroundImage:
            "linear-gradient(hsl(var(--border) / 0.4) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--border) / 0.4) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
        }}
      />

      <SiteNav />

      <div className="relative z-10 max-w-6xl mx-auto px-6 pt-12">

        {/* ─── HERO ─── */}
        <motion.section
          data-section-label="About Me"
          initial="hidden"
          animate="visible"
          variants={stagger}
          className="relative border-b border-border overflow-hidden"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_76%_22%,hsl(var(--primary)/0.14),transparent_32%),linear-gradient(135deg,transparent_0_62%,hsl(var(--primary)/0.07)_62%_78%,transparent_78%)]" />
          <div className="relative grid grid-cols-1 lg:grid-cols-[minmax(0,0.95fr)_minmax(360px,0.72fr)] gap-8 lg:gap-14 items-center py-14 md:py-20 lg:py-24">
            <div className="flex flex-col justify-center">
              <motion.div variants={fadeUp} className="flex items-center gap-3 mb-6 font-mono text-xs text-primary uppercase tracking-widest">
                <span className="w-6 h-px bg-primary" />
                About
              </motion.div>
              <motion.h1 variants={fadeUp} className="text-5xl md:text-7xl lg:text-8xl font-medium tracking-tight leading-[0.92] mb-8 max-w-3xl">
                Hi, I'm<br />
                <span className="text-primary">Morgan Mngadi.</span>
              </motion.h1>
              <motion.p variants={fadeUp} className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-2xl mb-8">
                I specialise in organic search growth, combining search strategy, marketing analytics and marketing engineering to build scalable systems that drive measurable business outcomes.
              </motion.p>
              <motion.div variants={fadeUp} className="flex flex-wrap gap-3">
                {["Technical SEO", "Search Strategy", "GA4 & GTM", "Local Authority", "Marketing Engineering"].map((item) => (
                  <span key={item} className="border border-border bg-background/70 px-3 py-2 font-mono text-xs uppercase tracking-widest text-muted-foreground backdrop-blur">
                    {item}
                  </span>
                ))}
              </motion.div>
            </div>

            <motion.div
              variants={fadeUp}
              className="relative mx-auto hidden h-[360px] w-full max-w-[420px] items-end justify-center overflow-hidden md:h-[430px] lg:flex lg:h-[560px] lg:max-w-none"
            >
              <div className="absolute inset-0 bg-[linear-gradient(135deg,transparent_0_44%,hsl(var(--primary)/0.08)_44%_67%,transparent_67%),radial-gradient(circle_at_50%_18%,hsl(var(--primary)/0.10),transparent_42%)]" />
              <div className="absolute inset-x-8 bottom-0 h-px bg-primary/30" />
              <div className="hidden h-full w-full lg:block">
                <Lanyard
                  frontImage="/morgan-portrait.png"
                  backImage="/become-undeniable.png"
                  strapImage="/morgan-logo.webp"
                  cardColor="#050505"
                  anchor="center"
                  strapLength={0.55}
                  strapColor="#050505"
                  damping={0.45}
                />
              </div>
              <div className="pointer-events-none absolute bottom-4 left-0 right-0 z-20 flex items-center justify-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
                <span className="h-1 w-1 rounded-full border border-primary" />
                Drag to explore <span className="text-primary/60">·</span> Click to flip
              </div>
              <img
                src="/morgan-author.png"
                alt="Morgan Mngadi"
                className="relative z-10 hidden w-[min(92vw,390px)] translate-y-5 object-contain object-bottom md:w-[410px] lg:w-[min(36vw,500px)]"
                style={{ filter: "grayscale(12%) brightness(0.96)" }}
              />
            </motion.div>
          </div>

          <motion.div variants={stagger} className="relative z-20 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 border-t border-border bg-background/90 backdrop-blur">
            {[
              { value: "3.5+", label: "Years experience" },
              { value: "15+", label: "Clients worked with" },
              { value: "R700k+", label: "Monthly organic ecommerce revenue" },
              { value: "200k+", label: "Organic clicks in 72 hrs" },
              { value: "14+", label: "Industries served" },
              { value: "2x", label: "Award contributions" },
            ].map((s) => (
              <motion.div key={s.label} variants={fadeUp} className="min-h-[108px] border-r border-b border-border p-5 last:border-r-0 lg:border-b-0">
                <AnimatedMetric value={s.value} className="text-3xl font-medium text-primary tabular-nums" />
                <span className="font-mono text-xs text-muted-foreground uppercase tracking-widest mt-2 block leading-tight">{s.label}</span>
              </motion.div>
            ))}
          </motion.div>
        </motion.section>

        {/* ─── EXPERIENCE ─── */}
        <motion.section
          id="experience"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={stagger}
          className="border-b border-border py-16"
        >
          <motion.h2 variants={fadeUp} className="font-mono text-xs uppercase tracking-widest text-muted-foreground mb-12">
            01 / Experience
          </motion.h2>

          <div className="flex flex-col divide-y divide-border">
            {EXPERIENCE.map((exp) => (
              <motion.div
                key={exp.company}
                variants={fadeUp}
                className="relative overflow-hidden py-10 grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6 lg:gap-12 group"
              >
                <img
                  src={exp.logo}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 top-1/2 hidden h-14 w-auto max-w-[150px] -translate-y-1/2 object-contain opacity-65 grayscale contrast-125 transition-opacity group-hover:opacity-90 md:block lg:right-4"
                />

                <div className="relative z-10 flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    {exp.current && (
                      <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                    )}
                    <h3 className="text-lg font-medium">{exp.company}</h3>
                  </div>
                  <p className="text-primary font-mono text-sm">{exp.role}</p>
                  <p className="font-mono text-xs text-muted-foreground">{exp.period}</p>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground font-mono">
                    <MapPin className="w-3 h-3" />
                    {exp.location}
                  </div>
                  {exp.award && (
                    <div className="inline-flex items-center gap-1.5 mt-2 text-xs font-mono text-primary border border-primary/30 bg-primary/5 px-2.5 py-1 self-start">
                      <Award className="w-3 h-3" />
                      {exp.award}
                    </div>
                  )}
                </div>

                <div className="relative z-10 md:pr-44">
                  <p className="whitespace-pre-line text-muted-foreground leading-relaxed mb-5">{exp.description}</p>
                  <div className="flex flex-wrap gap-2">
                    {exp.tags.map((tag) => (
                      <span key={tag} className="text-xs font-mono px-2.5 py-1 bg-card border border-border text-muted-foreground">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* ─── MARKETING ENGINEER ─── */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={stagger}
          className="border-b border-border py-20 md:py-28"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[200px_1fr] lg:gap-16">
            <motion.h2 variants={fadeUp} className="pt-1 font-mono text-xs uppercase tracking-widest text-muted-foreground">
              02 / Marketing Engineering
            </motion.h2>
            <div>
              <motion.h3 variants={fadeUp} className="max-w-4xl text-4xl font-medium leading-[0.95] tracking-tight md:text-6xl">
                Building the systems behind better marketing.
              </motion.h3>
              <motion.p variants={fadeUp} className="mt-6 max-w-3xl text-lg leading-relaxed text-muted-foreground">
                Marketing engineering brings together strategy, analytics, automation, AI and technical implementation. I identify where work slows down, break the process into manageable steps and design repeatable workflows. My <a className="text-primary underline underline-offset-4" href="/#marketing-engineering-credential">Marketing Engineering certification from Profound University</a> supports this approach. The projects below show how I apply it in reporting and SEO.
              </motion.p>
            </div>
          </div>

          <motion.div variants={stagger} className="mt-12 grid grid-cols-1 gap-px border border-border bg-border md:grid-cols-3">
            {MARKETING_ENGINEER_CASE_STUDIES.map((study) => (
              <Link key={study.number} href={study.href} className="group block h-full cursor-target">
                <motion.div variants={fadeUp} className="relative flex min-h-[320px] h-full flex-col overflow-hidden bg-card p-7 transition-colors hover:bg-primary/[0.06] md:p-8">
                  <div className="pointer-events-none absolute left-0 top-0 h-0.5 w-0 bg-primary transition-all duration-300 group-hover:w-full" />
                  <div className="mb-12 flex items-center justify-between gap-4 font-mono text-xs uppercase tracking-widest text-muted-foreground">
                    <span>{study.number} / {study.label}</span>
                    <span className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1">{study.icon}</span>
                  </div>
                  <h4 className="text-2xl font-medium tracking-tight transition-colors duration-300 group-hover:text-primary">{study.title}</h4>
                  <p className="mt-4 leading-relaxed text-muted-foreground">{study.detail}</p>
                  <span className="mt-auto inline-flex self-start items-center gap-2 pt-10 font-mono text-xs uppercase tracking-widest text-primary">
                    {study.cta} <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" aria-hidden="true" />
                  </span>
                </motion.div>
              </Link>
            ))}
          </motion.div>
        </motion.section>

        {/* ─── PROOF OF WORK ─── */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={stagger}
          className="border-b border-border py-20 md:py-28 lg:py-36"
        >
          <motion.h2 variants={fadeUp} className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            03 / Proof of Work
          </motion.h2>

          <div className="py-16 md:py-24 lg:py-28">
            <motion.h3
              variants={fadeUp}
              className="max-w-5xl text-5xl font-medium uppercase leading-[0.88] tracking-[-0.055em] sm:text-7xl md:text-8xl lg:text-[8rem]"
            >
              Become <span className="text-primary">Undeniable.</span>
            </motion.h3>

            <motion.blockquote
              variants={fadeUp}
              className="mt-12 max-w-3xl border-l-2 border-primary pl-6 text-xl font-medium leading-relaxed md:mt-16 md:text-2xl"
            >
              Don&apos;t just say what you can do. Build the evidence.
            </motion.blockquote>

            <motion.div variants={stagger} className="mt-12 max-w-3xl space-y-6 text-base leading-relaxed text-muted-foreground md:mt-16 md:text-lg">
              <motion.p variants={fadeUp}>
                I believe the best way to demonstrate capability is through the work itself. Curiosity means more to me when it leads to something tangible: something built, tested, measured and improved.
              </motion.p>
              <motion.p variants={fadeUp}>
                That&apos;s why I create outside the boundaries of my day-to-day role. Each project gives me a sandbox to explore new ideas, solve unfamiliar problems and compound what I know across <strong className="font-medium text-foreground">SEO, data and development</strong>.
              </motion.p>
              <motion.p variants={fadeUp}>
                My goal is simple: keep learning, keep building, and create a body of work that speaks for itself.
              </motion.p>
            </motion.div>

            <motion.p variants={fadeUp} className="mt-12 font-mono text-sm uppercase tracking-widest text-primary md:mt-16">
              Learn it. Build it. Measure it. Explain it.
            </motion.p>
          </div>

          <motion.div variants={stagger} className="grid grid-cols-1 gap-px border border-border bg-border md:grid-cols-2">
            <Link href="/blog/looker-studio-dashboards-for-reporting" aria-label="Looker Studio Reporting" className="group block h-full cursor-target focus-visible:outline-2 focus-visible:outline-primary">
              <motion.article variants={fadeUp} className="relative flex h-full min-h-[360px] flex-col overflow-hidden bg-card p-7 transition-colors group-hover:bg-primary/[0.06] group-focus-visible:bg-primary/[0.06] md:p-10">
                <div className="absolute left-0 top-0 h-0.5 w-0 bg-primary transition-all duration-300 group-hover:w-full group-focus-visible:w-full" />
                <div className="mb-12 flex items-center justify-between gap-4 font-mono text-xs uppercase tracking-widest text-muted-foreground">
                  <span>Featured Proof 01</span>
                  <BarChart3 className="size-5 text-primary transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" aria-hidden="true" />
                </div>
                <h3 className="text-2xl font-medium tracking-tight transition-colors group-hover:text-primary group-focus-visible:text-primary md:text-3xl">Looker Studio Reporting</h3>
                <p className="mt-4 text-lg font-medium text-primary">Turning data into decisions.</p>
                <p className="mt-5 leading-relaxed text-muted-foreground">
                  I built a reporting system designed to reduce repetitive manual work and shift more time toward what actually matters: understanding performance, communicating the “so what,” and connecting search activity to business outcomes.
                </p>
                <span className="mt-auto inline-flex self-start items-center gap-2 pt-10 font-mono text-xs uppercase tracking-widest text-primary">
                  Explore the reporting article <ArrowUpRight className="size-4" aria-hidden="true" />
                </span>
              </motion.article>
            </Link>

            <Link href="/projects/commuteza" aria-label="CommuteZA" className="group block h-full cursor-target focus-visible:outline-2 focus-visible:outline-primary">
              <motion.article variants={fadeUp} className="relative flex h-full min-h-[360px] flex-col overflow-hidden bg-card p-7 transition-colors group-hover:bg-primary/[0.06] group-focus-visible:bg-primary/[0.06] md:p-10">
                <div className="absolute left-0 top-0 h-0.5 w-0 bg-primary transition-all duration-300 group-hover:w-full group-focus-visible:w-full" />
                <div className="mb-12 flex items-center justify-between gap-4 font-mono text-xs uppercase tracking-widest text-muted-foreground">
                  <span>Featured Proof 02</span>
                  <Globe className="size-5 text-primary transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" aria-hidden="true" />
                </div>
                <h3 className="text-2xl font-medium tracking-tight transition-colors group-hover:text-primary group-focus-visible:text-primary md:text-3xl">CommuteZA</h3>
                <p className="mt-4 text-lg font-medium text-primary">Turning search demand into a product.</p>
                <p className="mt-5 leading-relaxed text-muted-foreground">
                  I identified a problem I experienced personally, validated the demand through search data, and built a live multimodal transport platform around it. CommuteZA has become my sandbox for combining SEO strategy, analytics, development and product thinking with real users.
                </p>
                <span className="mt-auto inline-flex self-start items-center gap-2 pt-10 font-mono text-xs uppercase tracking-widest text-primary">
                  Explore the CommuteZA case study <ArrowUpRight className="size-4" aria-hidden="true" />
                </span>
              </motion.article>
            </Link>
          </motion.div>
        </motion.section>

        {/* ─── 5-PILLAR EXPANDED ─── */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={stagger}
          className="border-b border-border py-16"
        >
          <div className="grid grid-cols-1 lg:grid-cols-[200px_1fr] gap-8 lg:gap-16 mb-12">
            <motion.h2 variants={fadeUp} className="font-mono text-xs uppercase tracking-widest text-muted-foreground pt-1">
              04 / Methodology
            </motion.h2>
            <div>
              <motion.h2 variants={fadeUp} className="text-2xl md:text-3xl font-medium leading-tight mb-3">
                How I Drive Organic Search Growth
              </motion.h2>
              <motion.p variants={fadeUp} className="text-muted-foreground text-sm leading-relaxed max-w-xl">
                Five interconnected pillars guide how I plan, implement and measure organic search growth.
              </motion.p>
            </div>
          </div>

          <motion.div variants={stagger} className="flex flex-col divide-y divide-border border border-border">
            {PILLARS_EXPANDED.map((pillar) => (
              <motion.div
                key={pillar.number}
                variants={fadeUp}
                className="group p-8 md:p-10 hover:bg-primary/[0.02] transition-colors"
              >
                <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6 lg:gap-12">
                  <div>
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-9 h-9 border border-primary/30 bg-primary/5 flex items-center justify-center shrink-0 text-primary">
                        {pillar.icon}
                      </div>
                      <span className="font-mono text-xs text-muted-foreground">{pillar.number}</span>
                    </div>
                    <h3 className="font-medium text-lg mb-2">{pillar.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{pillar.summary}</p>
                  </div>
                  <ul className="flex flex-col gap-2.5 pt-1">
                    {pillar.detail.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                        <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                {pillar.number === "05" && (
                  <div className="mt-5 flex flex-wrap gap-3">
                    {[
                      { href: "/projects/seo-optimization-agent", label: "SEO optimisation agent" },
                      { href: "/projects/reporting-automation", label: "Reporting automation workflow" },
                    ].map(({ href, label }) => (
                      <Button key={href} asChild variant="outline" className="min-h-11 w-full sm:w-auto justify-between whitespace-normal rounded-none border-primary/60 px-3 text-primary hover:bg-primary/10">
                        <Link href={href}>
                          {label} <ArrowUpRight aria-hidden="true" />
                        </Link>
                      </Button>
                    ))}
                  </div>
                )}
              </motion.div>
            ))}
          </motion.div>
        </motion.section>

        {/* ─── SELECTED CLIENTS ─── */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={stagger}
          className="border-b border-border py-16 grid grid-cols-1 lg:grid-cols-[200px_1fr] gap-8 lg:gap-16"
        >
          <motion.h2 variants={fadeUp} className="font-mono text-xs uppercase tracking-widest text-muted-foreground pt-1">
            05 / Clients
          </motion.h2>
          <div>
            <motion.h2 variants={fadeUp} className="text-2xl md:text-3xl font-medium leading-tight mb-4 max-w-2xl">
              Examples of clients I've worked with:
            </motion.h2>
            <motion.p variants={fadeUp} className="text-sm text-muted-foreground font-mono mb-10">
              This is a sample of client work from agency-led SEO projects.
            </motion.p>
            <motion.div variants={stagger} className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-px bg-border border border-border">
              {CLIENT_LOGOS.map((client) => (
                <motion.div
                  key={client.name}
                  variants={fadeUp}
                  className="bg-card flex items-center justify-center px-6 py-8 min-h-[120px] group hover:bg-primary/5 transition-colors"
                >
                  <img
                    src={client.src}
                    alt={`${client.name} logo`}
                    title={client.name}
                    className="max-h-14 w-full max-w-[180px] object-contain opacity-80 transition-opacity group-hover:opacity-100"
                    loading="lazy"
                  />
                </motion.div>
              ))}
            </motion.div>
          </div>
        </motion.section>

        {/* ─── PROFESSIONAL FOCUS ─── */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={stagger}
          className="border-b border-border py-16 grid grid-cols-1 lg:grid-cols-[200px_1fr] gap-8 lg:gap-16"
        >
          <motion.h2 variants={fadeUp} className="font-mono text-xs uppercase tracking-widest text-muted-foreground pt-1">
            06 / Focus
          </motion.h2>
          <div>
            <motion.h2 variants={fadeUp} className="text-2xl md:text-3xl font-medium leading-tight mb-4">
              Professional Focus
            </motion.h2>
            <motion.p variants={fadeUp} className="text-muted-foreground text-sm leading-relaxed max-w-xl mb-10">
              My work in organic search growth combines technical SEO, marketing analytics, product thinking and marketing engineering.
            </motion.p>
            <motion.div variants={stagger} className="grid grid-cols-1 gap-px border border-border bg-border">
              {PROFILE_FOCUS.map((item) => (
                <motion.div
                  key={item.title}
                  variants={fadeUp}
                  className="relative grid items-center gap-2 bg-card p-5 sm:grid-cols-[2fr_3fr] sm:gap-6 sm:p-6"
                >
                  <div>
                    <span className="font-mono text-[11px] uppercase tracking-widest text-primary">{item.label}</span>
                    <h3 className="mt-2 font-medium text-base">
                      {item.href ? (
                        <a href={item.href} className="after:absolute after:inset-0 hover:text-primary focus-visible:text-primary focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-primary">
                          {item.title} <ArrowUpRight className="inline size-4 text-primary" aria-hidden="true" />
                        </a>
                      ) : item.title}
                    </h3>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">{item.detail}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </motion.section>

        {/* ─── FAQ ─── */}
        <motion.section id="faq"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={stagger}
          className="border-b border-border py-16 grid grid-cols-1 lg:grid-cols-[200px_1fr] gap-8 lg:gap-16"
        >
          <motion.h2 variants={fadeUp} className="font-mono text-xs uppercase tracking-widest text-muted-foreground pt-1">
            07 / FAQ
          </motion.h2>
          <motion.div variants={stagger} className="flex flex-col divide-y divide-border border border-border">
            {FAQS.map((faq) => (
              <motion.section key={faq.question} variants={fadeUp} className="bg-card p-6">
                <h3 className="font-medium mb-3">{faq.question}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{faq.answer}</p>
                {faq.credential && (
                  <div className="mt-5 flex flex-wrap gap-3">
                    {[
                      { href: "/projects/seo-optimization-agent", label: "Explore the SEO agent pilot" },
                      { href: "/#marketing-engineering-credential", label: "View credential and verification details" },
                    ].map(({ href, label }) => (
                      <Button key={href} asChild variant="outline" className="min-h-11 w-full sm:w-auto justify-between whitespace-normal rounded-none border-primary/60 px-3 text-primary hover:bg-primary/10">
                        <a href={href}>
                          {label} <ArrowUpRight aria-hidden="true" />
                        </a>
                      </Button>
                    ))}
                  </div>
                )}
              </motion.section>
            ))}
          </motion.div>
        </motion.section>

        {/* ─── CONTACT ─── */}
        <motion.section
          id="contact"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={stagger}
          className="py-20"
        >
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-12 items-center">
            <div>
              <motion.h2 variants={fadeUp} className="font-mono text-xs uppercase tracking-widest text-muted-foreground mb-4">
                08 / Contact
              </motion.h2>
              <motion.h2 variants={fadeUp} className="text-4xl md:text-5xl font-medium tracking-tight mb-4">
                Let’s Connect Around Search,<br />Analytics, and Product Thinking.
              </motion.h2>
              <motion.p variants={fadeUp} className="text-muted-foreground">
                I’m always interested in thoughtful conversations around SEO, technical implementation, analytics, GTM, GA4, organic search growth, and digital products.
              </motion.p>
            </div>
            <motion.div variants={stagger} className="flex flex-col sm:flex-row lg:flex-col gap-3">
              <motion.a
                variants={fadeUp}
                id="book-intro-call-about"
                href="https://cal.com/morgan-mngadi-18ixti/intro-call"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 px-6 py-4 bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-medium"
              >
                <CalendarDays className="w-4 h-4 shrink-0" />
                Book a Call
              </motion.a>
              <motion.a
                variants={fadeUp}
                id="about-contact-email"
                href="mailto:morganmngadi@gmail.com"
                className="flex items-center gap-3 px-6 py-4 border border-border text-foreground hover:border-primary hover:text-primary transition-colors font-medium"
              >
                <Mail className="w-4 h-4 shrink-0" />
                Get in Touch
              </motion.a>
              <motion.a
                variants={fadeUp}
                href="https://www.linkedin.com/in/morgan-mngadi/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 px-6 py-4 border border-border text-foreground hover:border-primary hover:text-primary transition-colors font-medium"
              >
                <ArrowUpRight className="w-4 h-4 shrink-0" />
                LinkedIn
              </motion.a>
            </motion.div>
          </div>
        </motion.section>

      </div>
      <SiteFooter />
    </div>
  );
}
