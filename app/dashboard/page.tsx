'use client';
import { useSelector, useDispatch } from '@/store/hooks';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import ATSScoreRing from '@/components/dashboard/ATSScoreRing';
import SkillGapTags from '@/components/dashboard/SkillGapTags';
import Roadmap from '@/components/dashboard/Roadmap';
import { generateResume } from '@/store/slices/resumeSlice';
import { generateQuiz } from '@/store/slices/quizSlice';
import { API_BASE } from '@/store/slices/analysisSlice';
import { useToast } from '@/components/ui/Toast';

export default function DashboardPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const analysis = useSelector((s) => s.analysis);
  const { resumeFileName, resumeFileBase64 } = useSelector((s) => s.upload);
  const jdText = useSelector((s) => s.upload.jdText);
  const [generatingResume, setGeneratingResume] = useState(false);
  const [generatingQuiz, setGeneratingQuiz] = useState(false);
  const toast = useToast();

  if (analysis.status !== 'success') {
    return (
      <main className="container flex-center" style={{ minHeight: '100vh', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ fontSize: '3rem' }}>🔍</div>
        <h2 style={{ fontFamily: "var(--font-heading)" }}>No Analysis Yet</h2>
        <p style={{ color: 'var(--text-muted)' }}>Upload a resume to see your results.</p>
        <button className="btn-neon btn-neon-cyan" onClick={() => router.push('/')}>
          Go to Upload
        </button>
      </main>
    );
  }

  // Rebuild file from base64 for subsequent API calls
  const buildResumeFile = (): File | null => {
    if (!resumeFileBase64 || !resumeFileName) return null;
    let raw = resumeFileBase64.includes(',') ? resumeFileBase64.split(',')[1] : resumeFileBase64;
    while (raw.length % 4 !== 0) raw += '=';
    const bytes = atob(raw);
    const arr = [];
    for (let i = 0; i < bytes.length; i += 512) {
      const sl = bytes.slice(i, i + 512);
      arr.push(new Uint8Array([...sl].map((c) => c.charCodeAt(0))));
    }
    const ext = resumeFileName.split('.').pop()?.toLowerCase() ?? 'pdf';
    const mime: Record<string, string> = { pdf: 'application/pdf', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', txt: 'text/plain' };
    return new File(arr.map((a) => new Blob([a])), resumeFileName, { type: mime[ext] ?? 'application/pdf' });
  };

  const handleGenerateResume = async () => {
    const file = buildResumeFile();
    if (!file) return;
    setGeneratingResume(true);
    const fd = new FormData();
    fd.append('resume_file', file);
    fd.append('jd_text', jdText);
    fd.append('template_id', 'modern-dark');
    const action = await dispatch(generateResume(fd));
    setGeneratingResume(false);
    if (generateResume.fulfilled.match(action)) {
      toast.success('Resume ready!', 'Redirecting to your resume templates…');
      router.push('/resume');
    } else {
      toast.error('Resume generation failed', String((action as {payload?: unknown}).payload ?? 'Please try again.'));
    }
  };

  const handleTakeQuiz = async () => {
    const file = buildResumeFile();
    if (!file) return;
    setGeneratingQuiz(true);
    const fd = new FormData();
    fd.append('resume_file', file);
    fd.append('role', '');
    const action = await dispatch(generateQuiz(fd));
    setGeneratingQuiz(false);
    if (generateQuiz.fulfilled.match(action)) {
      toast.success('Quiz ready!', '10 personalised questions generated.');
      router.push('/quiz');
    } else {
      toast.error('Quiz generation failed', String((action as {payload?: unknown}).payload ?? 'Please try again.'));
    }
  };

  const handleSearchJobs = () => {
    const query = analysis.job_openings_query || resumeFileName?.replace(/\.(pdf|docx|txt)$/, '') || 'Software Engineer';
    router.push(`/jobs?q=${encodeURIComponent(query)}`);
  };

  const hasJD = !!jdText?.trim();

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
          <button className="btn-neon btn-neon-cyan" onClick={handleSearchJobs}>
            💼 View Matched Jobs
          </button>
          <button className="btn-neon btn-neon-solid" onClick={handleGenerateResume} disabled={generatingResume}>
            {generatingResume ? '⚡ Generating…' : '✨ Generate Resume'}
          </button>
        </div>
      </div>

      {/* Score row: ATS + General + Match Probability */}
      <div className="animate-fade-up stagger-1" style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        {/* ATS Score Ring */}
        <div className="glass-card flex-center flex-col" style={{ flex: 1, minWidth: 220, gap: '0.5rem' }}>
          <h3 style={{ color: 'var(--text-muted)', fontWeight: 500, marginBottom: '1rem' }}>
            {hasJD ? 'ATS Match Score' : 'ATS Score'}
          </h3>
          <ATSScoreRing score={analysis.ats_score} size={180} />
        </div>

        {/* General Resume Quality */}
        <div className="glass-card flex-center flex-col" style={{ flex: 1, minWidth: 220, gap: '0.5rem' }}>
          <h3 style={{ color: 'var(--text-muted)', fontWeight: 500, marginBottom: '1rem' }}>Resume Quality</h3>
          <ATSScoreRing score={analysis.general_score} size={180} />
        </div>

        {/* Match Probability (only if JD given) */}
        {hasJD && analysis.match_probability !== null && (
          <div className="glass-card flex-center flex-col" style={{ flex: 1, minWidth: 220, gap: '0.5rem' }}>
            <h3 style={{ color: 'var(--text-muted)', fontWeight: 500, marginBottom: '1rem' }}>Selection Chance</h3>
            <ATSScoreRing score={analysis.match_probability ?? 0} size={180} />
          </div>
        )}
      </div>

      {/* Strengths & Weaknesses */}
      <div className="grid-2 animate-fade-up stagger-2" style={{ marginBottom: '2rem' }}>
        <div className="glass-card">
          <h3 style={{ marginBottom: '1rem', fontFamily: 'var(--font-heading)' }}>💪 Strengths</h3>
          <ul style={{ paddingLeft: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {analysis.strengths.map((s, i) => (
              <li key={i} style={{ display: 'flex', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem', listStyle: 'none' }}>
                <span style={{ color: '#4AF626' }}>✓</span>{s}
              </li>
            ))}
          </ul>
        </div>
        <div className="glass-card">
          <h3 style={{ marginBottom: '1rem', fontFamily: 'var(--font-heading)' }}>⚠️ Areas to Improve</h3>
          <ul style={{ paddingLeft: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {analysis.weaknesses.map((w, i) => (
              <li key={i} style={{ display: 'flex', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem', listStyle: 'none' }}>
                <span style={{ color: '#FF007F' }}>→</span>{w}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Skills + Roadmap */}
      <div className="grid-2 animate-fade-up stagger-3" style={{ marginBottom: '2rem' }}>
        <div className="glass-card" style={{ overflow: 'hidden' }}>
          <h3 style={{ marginBottom: '1.5rem', fontFamily: 'var(--font-heading)' }}>Skill Analysis</h3>
          <SkillGapTags missing={analysis.missingSkills} matched={analysis.matchedSkills} />
        </div>
        <div className="glass-card">
          <h3 style={{ marginBottom: '1.5rem', fontFamily: 'var(--font-heading)' }}>🚀 Learning Roadmap</h3>
          <Roadmap items={analysis.roadmap} />
        </div>
      </div>

      {/* Tips + Quick Actions */}
      <div className="grid-2 animate-fade-up stagger-4">
        <div className="glass-card" style={{ background: 'linear-gradient(135deg, rgba(0,242,254,0.06) 0%, rgba(26,29,41,0.7) 100%)' }}>
          <h3 style={{ marginBottom: '1.25rem', fontFamily: 'var(--font-heading)' }}>💡 Optimization Tips</h3>
          <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem', paddingLeft: '0' }}>
            {analysis.suggestions.map((tip: string, i: number) => (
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

        <div className="glass-card">
          <h3 style={{ marginBottom: '1.25rem', fontFamily: 'var(--font-heading)' }}>⚡ Quick Actions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <button
              className="btn-neon btn-neon-solid"
              style={{ width: '100%' }}
              onClick={handleGenerateResume}
              disabled={generatingResume}
            >
              {generatingResume ? '⚡ Generating Resume…' : '✨ Generate Optimized Resume'}
            </button>
            <button
              className="btn-neon btn-neon-cyan"
              style={{ width: '100%' }}
              onClick={handleTakeQuiz}
              disabled={generatingQuiz}
            >
              {generatingQuiz ? '⚡ Preparing Quiz…' : '🧠 Take Skills Quiz'}
            </button>
            <button
              className="btn-neon btn-neon-cyan"
              style={{ width: '100%' }}
              onClick={handleSearchJobs}
            >
              💼 Find Matching Jobs
            </button>
            {analysis.linkedin_skills_to_add.length > 0 && (
              <div style={{ marginTop: '0.5rem' }}>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>🔗 Add to LinkedIn:</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                  {analysis.linkedin_skills_to_add.map((s: string) => (
                    <span key={s} style={{ padding: '2px 10px', background: 'rgba(0,242,254,0.1)', border: '1px solid rgba(0,242,254,0.3)', borderRadius: '20px', fontSize: '0.75rem', color: 'var(--accent-cyan)' }}>{s}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
