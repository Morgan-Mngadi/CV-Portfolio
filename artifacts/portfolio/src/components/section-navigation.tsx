import { useCallback, useEffect, useState } from "react";
import { useLocation } from "wouter";

type PageSection = {
  element: HTMLElement;
  label: string;
};

function getSectionLabel(section: HTMLElement, index: number) {
  const explicitLabel = section.dataset.sectionLabel?.trim();
  if (explicitLabel) return explicitLabel;

  const labelledBy = section.getAttribute("aria-labelledby");
  const labelledElement = labelledBy
    ? document.getElementById(labelledBy)
    : null;
  const headings = Array.from(
    section.querySelectorAll<HTMLElement>("h1, h2, h3"),
  );
  const numberedHeading = headings.find((heading) =>
    /^\s*\d{2}\s*\//.test(heading.textContent ?? ""),
  );
  const heading = labelledElement ?? numberedHeading ?? headings[0];

  return (
    heading?.textContent?.replace(/\s+/g, " ").trim() || `Section ${index + 1}`
  );
}

function findPageSections(): PageSection[] {
  const candidates = Array.from(
    document.querySelectorAll<HTMLElement>("section"),
  );
  const topLevelSections = candidates.filter(
    (section) =>
      !section.parentElement?.closest("section") &&
      section.offsetHeight > 80 &&
      Boolean(
        section.dataset.sectionLabel || section.querySelector("h1, h2, h3"),
      ),
  );

  return topLevelSections.map((element, index) => ({
    element,
    label: getSectionLabel(element, index).replace(/^\d{2}\s*\/\s*/, ""),
  }));
}

export function SectionNavigation() {
  const [location] = useLocation();
  const hasContents =
    location.startsWith("/projects/") || location.startsWith("/blog/");
  const [sections, setSections] = useState<PageSection[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  const updateActiveSection = useCallback(() => {
    if (sections.length === 0) return;

    const marker = window.scrollY + window.innerHeight * 0.42;
    let nextIndex = 0;

    sections.forEach(({ element }, index) => {
      const sectionTop = element.getBoundingClientRect().top + window.scrollY;
      if (sectionTop <= marker) nextIndex = index;
    });

    setActiveIndex(nextIndex);
  }, [sections]);

  useEffect(() => {
    if (hasContents) return;
    const frame = requestAnimationFrame(() => setSections(findPageSections()));
    return () => cancelAnimationFrame(frame);
  }, [location, hasContents]);

  useEffect(() => {
    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);

    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, [updateActiveSection]);

  if (hasContents || sections.length < 3) return null;

  const goToSection = (index: number) => {
    const section = sections[index]?.element;
    if (!section) return;

    const top = section.getBoundingClientRect().top + window.scrollY - 72;
    window.scrollTo({
      top: Math.max(0, top),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  };

  return (
    <nav
      aria-label="Page sections"
      className="fixed right-3 top-1/2 z-40 hidden -translate-y-1/2 xl:block [@media(max-height:480px)]:!hidden"
    >
      <ol>
        {sections.map(({ label }, index) => (
          <li key={label + index}>
            <button
              type="button"
              aria-label={label}
              aria-current={index === activeIndex ? "location" : undefined}
              onClick={() => goToSection(index)}
              className="group relative grid size-6 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-primary"
            >
              <span
                aria-hidden="true"
                className={
                  index === activeIndex
                    ? "size-2 rounded-full bg-primary"
                    : "size-1.5 rounded-full bg-muted-foreground/60 transition-colors group-hover:bg-primary group-focus-visible:bg-primary"
                }
              />
              <span
                aria-hidden="true"
                className="pointer-events-none invisible absolute right-full mr-1 w-max max-w-48 truncate rounded bg-card px-2 py-1 text-xs text-foreground shadow-sm group-hover:visible group-focus-visible:visible"
              >
                {label}
              </span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
