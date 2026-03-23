'use client';
import { useSelector } from '@/store/hooks';
import { useRouter } from 'next/navigation';
import ATSScoreRing from '@/components/dashboard/ATSScoreRing';
import SkillGapTags from '@/components/dashboard/SkillGapTags';
import Roadmap from '@/components/dashboard/Roadmap';

export default function DashboardPage() {
  const router = useRouter();
  const { score, missingSkills, matchedSkills, roadmap, suggestions, status } = useSelector(
    (s) => s.analysis
  );
  const { resumeFileName } = useSelector((s) => s.upload);

  if (status !== 'success') {
    return (
      <main className="container flex-center" style={{ minHeight: '100vh', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ fontSize: '3rem' }}>🔍</div>
        <h2 style={{ fontFamily: "var(--font-heading)" }}>No Analysis Yet</h2>
        <p style={{ color: 'var(--text-muted)' }}>Upload a resume and JD first to see your results.</p>
        <button className="btn-neon btn-neon-cyan" onClick={() => router.push('/')}>
          Go to Upload
        </button>
      </main>
    );
  }

  return (
    <main className="container" style={{ paddingTop: '6rem', paddingBottom: '8rem' }}>
      {/* Header row */}
      <div className="flex-between animate-fade-up" style={{ marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.25rem' }}>
            Analyzing: <span style={{ color: 'var(--accent-cyan)' }}>{resumeFileName}</span>
          </p>
          <h1 style={{ fontSize: 'clamp(1.5rem, 4vw, 2.5rem)' }}>
            Your <span className="gradient-cyan">Analysis Results</span>
          </h1>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn-neon btn-neon-cyan" onClick={() => router.push('/jobs')}>
            View Matched Jobs
          </button>
          <button className="btn-neon btn-neon-solid">
            Download Report
          </button>
        </div>
      </div>

      {/* Top row: Score + Skills */}
      <div className="grid-2 animate-fade-up stagger-2" style={{ marginBottom: '2rem' }}>
        {/* ATS Score card */}
        <div className="glass-card flex-center flex-col" style={{ gap: '0.5rem' }}>
          <h3 style={{ color: 'var(--text-muted)', fontWeight: 500, marginBottom: '1rem' }}>
            ATS Match Score
          </h3>
          <ATSScoreRing score={score} size={200} />
        </div>

        {/* Skills card */}
        <div className="glass-card" style={{ overflow: 'hidden' }}>
          <h3 style={{ marginBottom: '1.5rem', fontFamily: "var(--font-heading)" }}>Skill Analysis</h3>
          <SkillGapTags missing={missingSkills} matched={matchedSkills} />
        </div>
      </div>

      {/* Bottom row: Roadmap + Tips */}
      <div className="grid-2 animate-fade-up stagger-3">
        <div className="glass-card">
          <h3 style={{ marginBottom: '1.5rem', fontFamily: "var(--font-heading)" }}>
            🚀 Learning Roadmap
          </h3>
          <Roadmap items={roadmap} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Tips */}
          <div className="glass-card" style={{ background: 'linear-gradient(135deg, rgba(0,242,254,0.06) 0%, rgba(26,29,41,0.7) 100%)' }}>
            <h3 style={{ marginBottom: '1.25rem', fontFamily: "var(--font-heading)" }}>💡 Optimization Tips</h3>
            <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem', paddingLeft: '0' }}>
              {suggestions.map((tip: string, i: number) => (
                <li key={i} className="animate-fade-up" style={{
                  display: 'flex', gap: '0.75rem',
                  fontSize: '0.9rem', color: 'var(--text-muted)',
                  animationDelay: `${i * 0.1}s`, opacity: 0, listStyle: 'none',
                }}>
                  <span style={{ color: 'var(--accent-cyan)', flexShrink: 0 }}>→</span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>

          {/* Quick actions */}
          <div className="glass-card">
            <h3 style={{ marginBottom: '1.25rem', fontFamily: "var(--font-heading)" }}>⚡ Quick Actions</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <button className="btn-neon btn-neon-solid" style={{ width: '100%' }}>
                Generate Optimized Resume
              </button>
              <button className="btn-neon btn-neon-cyan" style={{ width: '100%' }}>
                Take Skills Quiz
              </button>
              <button className="btn-neon btn-neon-cyan" style={{ width: '100%', borderColor: 'var(--accent-pink)', color: 'var(--accent-pink)' }}>
                Generate Cold Email
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
