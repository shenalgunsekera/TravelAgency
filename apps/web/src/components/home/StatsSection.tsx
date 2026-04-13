'use client';
import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { useSiteContent } from '@/contexts/SiteContentContext';

function CountUp({ target, suffix }: { target: number; suffix: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    const steps = 60;
    const increment = target / steps;
    let current = 0;
    const timer = setInterval(() => {
      current = Math.min(current + increment, target);
      setCount(Math.floor(current));
      if (current >= target) clearInterval(timer);
    }, 2000 / steps);
    return () => clearInterval(timer);
  }, [inView, target]);

  return (
    <span ref={ref} className="font-serif font-semibold text-forest-600 dark:text-forest-400"
      style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', lineHeight: 1 }}>
      {count.toLocaleString()}{suffix}
    </span>
  );
}

export function StatsSection() {
  const { stats } = useSiteContent();

  return (
    <section className="py-20 bg-page-2 dark:bg-surface">
      <div className="container-wide">
        <div className="divider mb-14" />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-16">
          {stats.items.map((stat, i) => (
            <div
              key={stat.label}
              className="text-center animate-fade-up fill-mode-both"
              style={{ animationDelay: `${i * 120}ms` }}
            >
              <CountUp target={stat.value} suffix={stat.suffix} />
              <p className="font-semibold text-base-content mt-2 mb-0.5">{stat.label}</p>
              <p className="text-sm text-muted-content">{stat.description}</p>
            </div>
          ))}
        </div>

        <div className="divider mt-14" />
      </div>
    </section>
  );
}
