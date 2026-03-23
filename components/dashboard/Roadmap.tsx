'use client';
import { RoadmapItem } from '@/store/slices/analysisSlice';

const difficultyColor: Record<string, string> = {
  Beginner: '#4AF626',
  Intermediate: '#00F2FE',
  Advanced: '#FF007F',
};

export default function Roadmap({ items }: { items: RoadmapItem[] }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {items.map((item, i) => (
        <div
          key={i}
          className="animate-fade-up"
          style={{
            display: 'flex',
            gap: '1rem',
            animationDelay: `${i * 0.1}s`,
            opacity: 0,
            paddingBottom: i < items.length - 1 ? '1.25rem' : 0,
            borderBottom: i < items.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none',
          }}
        >
          {/* Step number */}
          <div style={{
            width: 36, height: 36, flexShrink: 0,
            borderRadius: '50%',
            border: `2px solid ${difficultyColor[item.difficulty] ?? '#00F2FE'}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: "'JetBrains Mono', monospace",
            fontWeight: 700,
            fontSize: '0.85rem',
            color: difficultyColor[item.difficulty] ?? '#00F2FE',
            boxShadow: `0 0 8px ${difficultyColor[item.difficulty] ?? '#00F2FE'}55`,
          }}>
            {i + 1}
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <h4 style={{ fontFamily: "var(--font-heading)", fontWeight: 600 }}>{item.topic}</h4>
              <span style={{
                fontSize: '0.7rem',
                padding: '0.15rem 0.5rem',
                borderRadius: '1rem',
                background: `${difficultyColor[item.difficulty] ?? '#00F2FE'}22`,
                color: difficultyColor[item.difficulty] ?? '#00F2FE',
                fontWeight: 600,
              }}>
                {item.difficulty}
              </span>
            </div>
            <a
              href={item.resource}
              target="_blank"
              rel="noreferrer"
              style={{ fontSize: '0.85rem', color: '#6B7280', textDecoration: 'underline', textDecorationColor: 'rgba(0,242,254,0.3)' }}
            >
              View Resource →
            </a>
          </div>
        </div>
      ))}
    </div>
  );
}
