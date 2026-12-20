import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

type AnimatedMetricProps = {
  value: string;
  className?: string;
  duration?: number;
};

const NUMBER_PATTERN = /(\d[\d,]*)/;

export function AnimatedMetric({
  value,
  className,
  duration = 1100,
}: AnimatedMetricProps) {
  const elementRef = useRef<HTMLSpanElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const match = value.match(NUMBER_PATTERN);
  const hasNumber = Boolean(match);
  const target = match ? Number(match[1].replaceAll(",", "")) : 0;
  const prefix = match ? value.slice(0, match.index) : "";
  const suffix = match ? value.slice((match.index ?? 0) + match[1].length) : value;
  const usesGrouping = match?.[1].includes(",") ?? false;
  // Keep the final value in the initial HTML. This makes the metric truthful to
  // crawlers and no-JS renderers; the count-up remains a client-side effect.
  const [displayValue, setDisplayValue] = useState(target);

  useEffect(() => {
    const element = elementRef.current;
    if (!element || !hasNumber || prefersReducedMotion) {
      setDisplayValue(target);
      return;
    }

    // Start the visual count-up after the initial paint so the server-rendered
    // value is available before any animation can be observed or indexed.
    setDisplayValue(0);
    let animationFrame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;

        observer.disconnect();
        const startedAt = performance.now();

        const animate = (now: number) => {
          const progress = Math.min((now - startedAt) / duration, 1);
          const easedProgress = 1 - Math.pow(1 - progress, 4);
          setDisplayValue(Math.round(target * easedProgress));

          if (progress < 1) {
            animationFrame = requestAnimationFrame(animate);
          }
        };

        animationFrame = requestAnimationFrame(animate);
      },
      { threshold: 0.35 },
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(animationFrame);
    };
  }, [duration, hasNumber, prefersReducedMotion, target]);

  const formattedValue = usesGrouping
    ? displayValue.toLocaleString("en-US")
    : String(displayValue);

  return (
    <span ref={elementRef} className={className}>
      {/* Keep the canonical value as real HTML text for crawlers and assistive technology. */}
      <span className="sr-only">{value}</span>
      <span aria-hidden="true">
        {prefix}
        {formattedValue}
        {suffix}
      </span>
    </span>
  );
}
