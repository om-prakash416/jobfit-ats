'use client';
import { useEffect, useRef } from 'react';

interface CounterTextProps {
  target: number;
  suffix?: string;
  duration?: number;
  className?: string;
}

export default function CounterText({
  target,
  suffix = '',
  duration = 1500,
  className = '',
}: CounterTextProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let start = 0;
    const step = target / (duration / 16);
    let raf: number;

    const tick = () => {
      start = Math.min(start + step, target);
      el.textContent = Math.floor(start) + suffix;
      if (start < target) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, suffix, duration]);

  return <span ref={ref} className={className}>0{suffix}</span>;
}
