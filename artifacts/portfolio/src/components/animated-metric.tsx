type AnimatedMetricProps = {
  value: string;
  className?: string;
  duration?: number;
};

const NUMBER_PATTERN = /(\d[\d,]*)/;

export function AnimatedMetric({
  value,
  className,
  duration: _duration = 1100,
}: AnimatedMetricProps) {
  const match = value.match(NUMBER_PATTERN);
  const prefix = match ? value.slice(0, match.index) : "";
  const suffix = match ? value.slice((match.index ?? 0) + match[1].length) : value;

  return (
    <span className={className}>
      {prefix}
      {match ? match[1] : value}
      {suffix}
    </span>
  );
}
