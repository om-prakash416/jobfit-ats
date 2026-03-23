'use client';
import { useEffect, useState } from 'react';

interface SkillGapTagsProps {
  missing: string[];
  matched: string[];
}

export default function SkillGapTags({ missing, matched }: SkillGapTagsProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 200);
    return () => clearTimeout(t);
  }, []);

  return (
    <div>
      {matched.length > 0 && (
        <div style={{ marginBottom: '1.25rem' }}>
          <p style={{ fontSize: '0.8rem', color: '#6B7280', marginBottom: '0.75rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            ✅ Matched Skills
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {matched.map((skill, i) => (
              <span
                key={skill}
                className="tag-green animate-fade-up"
                style={{
                  opacity: visible ? 1 : 0,
                  animationDelay: `${i * 0.05}s`,
                }}
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {missing.length > 0 && (
        <div>
          <p style={{ fontSize: '0.8rem', color: '#6B7280', marginBottom: '0.75rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            ❌ Missing Skills
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {missing.map((skill, i) => (
              <span
                key={skill}
                className="tag-pink animate-fade-up"
                style={{
                  opacity: visible ? 1 : 0,
                  animationDelay: `${(matched.length + i) * 0.05}s`,
                }}
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
