'use client';
import { useEffect, useRef } from 'react';

interface ATSScoreRingProps {
  score: number;
  size?: number;
}

export default function ATSScoreRing({ score, size = 200 }: ATSScoreRingProps) {
  const circleRef = useRef<SVGCircleElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);

  const radius = (size - 20) / 2;
  const circumference = 2 * Math.PI * radius;

  useEffect(() => {
    const circle = circleRef.current;
    const counter = counterRef.current;
    if (!circle || !counter) return;

    const targetOffset = circumference - (score / 100) * circumference;
    circle.style.strokeDasharray = `${circumference}`;
    circle.style.strokeDashoffset = `${circumference}`;

    let current = 0;
    const step = score / 60;
    let raf: number;

    const tick = () => {
      current = Math.min(current + step, score);
      counter.textContent = `${Math.floor(current)}%`;
      const offset = circumference - (current / 100) * circumference;
      circle.style.strokeDashoffset = `${offset}`;
      if (current < score) raf = requestAnimationFrame(tick);
    };

    const timeout = setTimeout(() => { raf = requestAnimationFrame(tick); }, 400);
    return () => { clearTimeout(timeout); cancelAnimationFrame(raf); };
  }, [score, circumference]);

  const color = score >= 75 ? '#4AF626' : score >= 50 ? '#00F2FE' : '#FF007F';
  const glowColor = score >= 75 ? 'rgba(74,246,38,0.6)' : score >= 50 ? 'rgba(0,242,254,0.6)' : 'rgba(255,0,127,0.6)';
  const label = score >= 75 ? 'Great Match! 🔥' : score >= 50 ? 'Decent Match 📈' : 'Needs Work ⚠️';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        {/* Background ring */}
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="10"
        />
        {/* Animated score ring */}
        <circle
          ref={circleRef}
          cx={size / 2} cy={size / 2} r={radius}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          style={{
            filter: `drop-shadow(0 0 12px ${glowColor})`,
            transition: 'stroke-dashoffset 0.05s linear',
          }}
        />
      </svg>
      {/* Overlay counter */}
      <div style={{ marginTop: `-${size * 0.7}px`, textAlign: 'center', zIndex: 1 }}>
        <span
          ref={counterRef}
          style={{
            fontFamily: "var(--font-heading)",
            fontWeight: 800,
            fontSize: `${size * 0.2}px`,
            color,
            textShadow: `0 0 20px ${glowColor}`,
          }}
        >0%</span>
      </div>
      <p style={{ color: '#6B7280', fontSize: '0.9rem', marginTop: `${size * 0.4}px` }}>
        {label}
      </p>
    </div>
  );
}
