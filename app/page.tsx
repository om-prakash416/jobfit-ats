'use client';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from '@/store/hooks';
import { useState } from 'react';
import ParticlesBg from '@/components/particles/ParticlesBg';
import UploadZone from '@/components/upload/UploadZone';
import { setJdText, setLinkedinUrl, setGithubUrl } from '@/store/slices/uploadSlice';
import { runAnalysis } from '@/store/slices/analysisSlice';
import { useToast } from '@/components/ui/Toast';

export default function HomePage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { resumeFileName, resumeFileBase64, jdText, linkedinUrl, githubUrl } = useSelector((s) => s.upload);
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  // JD is now optional! Only resume is required.
  const canAnalyze = !!resumeFileName;

  const handleAnalyze = async () => {
    if (!canAnalyze || !resumeFileBase64 || !resumeFileName) return;
    setLoading(true);
    
    try {
      // 1. Convert base64 back to Blob/File
      let rawBase64 = resumeFileBase64;
      if (rawBase64.includes(',')) {
        rawBase64 = rawBase64.split(',')[1];
      }
      
      while (rawBase64.length % 4 !== 0) {
        rawBase64 += '=';
      }

      const byteCharacters = atob(rawBase64);
      const byteArrays = [];
      for (let offset = 0; offset < byteCharacters.length; offset += 512) {
        const slice = byteCharacters.slice(offset, offset + 512);
        const byteNumbers = new Array(slice.length);
        for (let i = 0; i < slice.length; i++) {
          byteNumbers[i] = slice.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        byteArrays.push(byteArray);
      }
      
      const ext = resumeFileName.split('.').pop()?.toLowerCase() || 'pdf';
      const mimeMap: Record<string, string> = {
        'pdf': 'application/pdf',
        'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'txt': 'text/plain',
      };
      const mime = mimeMap[ext] || 'application/pdf';
      
      const blob = new Blob(byteArrays, { type: mime });
      const file = new File([blob], resumeFileName, { type: mime });

      // 2. Prepare FormData - matches new backend field names
      const formData = new FormData();
      formData.append('resume_file', file);
      formData.append('jd_text', jdText);           // optional - backend handles empty
      formData.append('linkedin_info', linkedinUrl); // renamed from linkedin_url
      formData.append('github_info', githubUrl);     // renamed from github_url

      // 3. Dispatch and wait for result
      const action = await dispatch(runAnalysis(formData));
      
      if (runAnalysis.fulfilled.match(action)) {
        toast.success('Analysis complete!', 'Redirecting to your results…');
        router.push('/dashboard');
      } else {
        toast.error('Analysis failed', String(action.payload));
      }
    } catch (err) {
      console.error(err);
      toast.error('Unexpected error', String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ position: 'relative', minHeight: '100vh', paddingTop: '4rem' }}>
      <ParticlesBg />

      {/* Content */}
      <div className="container" style={{ position: 'relative', zIndex: 1 }}>

        {/* ── Hero ── */}
        <section style={{ textAlign: 'center', padding: '5rem 0 3rem' }}>
          <div className="animate-fade-up stagger-1">
            <span style={{
              display: 'inline-block', marginBottom: '1.25rem',
              padding: '0.35rem 1.2rem',
              background: 'rgba(0,242,254,0.08)',
              border: '1px solid rgba(0,242,254,0.25)',
              borderRadius: '2rem',
              fontSize: '0.8rem',
              fontFamily: "'JetBrains Mono', monospace",
              color: 'var(--accent-cyan)',
              letterSpacing: '0.1em',
            }}>
              ⚡ POWERED BY GEMINI AI
            </span>
          </div>

          <h1 className="animate-fade-up stagger-2" style={{ fontSize: 'clamp(2.5rem, 6vw, 5rem)', fontWeight: 900, marginBottom: '1.25rem' }}>
            Land Your Dream Job<br />
            <span className="gradient-cyan">5× Faster</span>
          </h1>

          <p className="animate-fade-up stagger-3" style={{ fontSize: '1.15rem', color: 'var(--text-muted)', maxWidth: 600, margin: '0 auto 2.5rem' }}>
            Upload your resume &amp; paste the JD. Get ATS score, skill gap analysis,
            a personalized learning roadmap, and an AI-optimized resume — in under 5 minutes.
          </p>

          <div className="animate-fade-up stagger-4" style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '1rem' }}>
            {['ATS Score', 'Skill Gap Analysis', 'Learning Roadmap', 'Resume Optimizer', 'Job Matcher'].map((f) => (
              <span key={f} style={{
                padding: '0.3rem 0.9rem',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '2rem',
                fontSize: '0.8rem',
                color: 'var(--text-muted)',
              }}>{f}</span>
            ))}
          </div>
        </section>

        {/* ── Upload Card ── */}
        <section className="animate-fade-up stagger-5" style={{ maxWidth: 900, margin: '0 auto', paddingBottom: '6rem' }}>
          <div className="glass-card">
            <h2 style={{ textAlign: 'center', marginBottom: '0.5rem', fontFamily: "var(--font-heading)" }}>
              Start Your Analysis
            </h2>
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '0.95rem' }}>
              Takes less than 5 minutes — no account needed
            </p>

            {/* Dual upload row */}
            <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
              <UploadZone />
              <div
                className={`upload-zone ${jdText ? 'has-file' : ''}`}
                style={{ cursor: 'text', padding: '1.25rem', border: jdText ? '2px solid var(--accent-green)' : '' }}
                onClick={(e) => (e.currentTarget.querySelector('textarea') as HTMLTextAreaElement)?.focus()}
              >
                <textarea
                  placeholder="Paste Job Description here…"
                  value={jdText}
                  onChange={(e) => dispatch(setJdText(e.target.value))}
                  style={{
                    width: '100%', height: '180px', background: 'transparent',
                    border: 'none', outline: 'none', resize: 'none',
                    color: 'var(--text)', fontSize: '0.9rem', lineHeight: 1.6,
                  }}
                />
                {!jdText && (
                  <p style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', marginTop: '0.5rem' }}>
                    💼 Click &amp; paste JD
                  </p>
                )}
              </div>
            </div>

            {/* Optional social URLs */}
            <div className="grid-2" style={{ marginBottom: '2rem' }}>
              <input
                type="url"
                placeholder="🔗 LinkedIn URL (optional)"
                value={linkedinUrl}
                onChange={(e) => dispatch(setLinkedinUrl(e.target.value))}
                style={inputStyle}
              />
              <input
                type="url"
                placeholder="🐙 GitHub URL (optional)"
                value={githubUrl}
                onChange={(e) => dispatch(setGithubUrl(e.target.value))}
                style={inputStyle}
              />
            </div>

            {/* Analyze CTA */}
            <button
              className={`btn-neon btn-neon-solid`}
              onClick={handleAnalyze}
              disabled={!canAnalyze || loading}
              style={{
                width: '100%', padding: '1.1rem',
                fontSize: '1.1rem', letterSpacing: '0.1em',
                animation: canAnalyze && !loading ? 'pulse-glow 2.5s infinite' : 'none',
              }}
            >
              {loading ? '⚡ Analyzing…' : '⚡ Analyze & Optimize'}
            </button>
            {!canAnalyze && (
              <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.75rem' }}>
                Upload your resume to unlock analysis (JD is optional)
              </p>
            )}
          </div>
        </section>

        {/* ── Feature Cards ── */}
        <section style={{ paddingBottom: '8rem' }}>
          <h2 style={{ textAlign: 'center', marginBottom: '2.5rem', fontFamily: "var(--font-heading)" }}>
            Everything You Need to <span className="gradient-cyan">Get Hired</span>
          </h2>
          <div className="grid-3">
            {FEATURES.map(({ icon, title, desc, color }) => (
              <div key={title} className="glass-card" style={{ padding: '1.5rem' }}>
                <div style={{ fontSize: '2rem', marginBottom: '0.75rem', filter: `drop-shadow(0 0 8px ${color})` }}>{icon}</div>
                <h3 style={{ fontFamily: "var(--font-heading)", marginBottom: '0.5rem' }}>{title}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{desc}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

const inputStyle: React.CSSProperties = {
  background: 'var(--bg-card-2)',
  border: '1px solid var(--border)',
  borderRadius: '0.5rem',
  padding: '0.75rem 1rem',
  color: 'var(--text)',
  fontSize: '0.9rem',
  outline: 'none',
  width: '100%',
  fontFamily: "'Inter', sans-serif",
};

const FEATURES = [
  { icon: '🎯', title: 'ATS Score', desc: 'Instantly see how your resume ranks against the JD keywords and requirements.', color: '#00F2FE' },
  { icon: '🧠', title: 'Skill Gap AI', desc: 'Know exactly which skills you are missing with a color-coded gap analysis.', color: '#FF007F' },
  { icon: '📚', title: 'Learning Roadmap', desc: 'Curated learning resources for each missing skill, difficulty-coded.', color: '#4AF626' },
  { icon: '✍️', title: 'Resume Rebuilder', desc: 'AI rewrites your resume, tailored to the exact JD in seconds.', color: '#9D00FF' },
  { icon: '💼', title: 'Job Matcher', desc: 'Find live openings that match your profile from across the web.', color: '#00F2FE' },
  { icon: '🔬', title: 'Tech Quiz', desc: 'Test your knowledge on missing tech before the interview.', color: '#4AF626' },
];
