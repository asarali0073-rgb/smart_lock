'use client';

import { useEffect, useRef, useState } from 'react';

type Stat = {
  label: string;
  target: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
};

const stats: Stat[] = [
  { label: 'Locks installed across the region', target: 12000, suffix: '+' },
  { label: 'Average owner rating', target: 4.9, decimals: 1, suffix: ' / 5' },
  { label: 'Year warranty on every lock', target: 2, suffix: ' yrs' },
  { label: 'Support available, every day', target: 7, suffix: '/7' },
];

function format(value: number, stat: Stat) {
  const fixed = value.toFixed(stat.decimals ?? 0);
  const withCommas = Number(fixed).toLocaleString('en-US', {
    minimumFractionDigits: stat.decimals ?? 0,
    maximumFractionDigits: stat.decimals ?? 0,
  });
  return `${stat.prefix ?? ''}${withCommas}${stat.suffix ?? ''}`;
}

export default function Stats() {
  const ref = useRef<HTMLDivElement>(null);
  const [values, setValues] = useState<number[]>(stats.map(() => 0));

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      setValues(stats.map((s) => s.target));
      return;
    }

    let raf = 0;
    let start = 0;
    const duration = 1600;

    const run = () => {
      raf = requestAnimationFrame((now) => {
        if (!start) start = now;
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3); // ease-out cubic
        setValues(stats.map((s) => s.target * eased));
        if (p < 1) run();
      });
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          run();
          observer.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(node);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className="section stats-section" aria-label="SecureLux by the numbers">
      <div className="stats-grid" ref={ref}>
        {stats.map((stat, i) => (
          <div className="stat-card" key={stat.label}>
            <strong>{format(values[i], stat)}</strong>
            <span>{stat.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
