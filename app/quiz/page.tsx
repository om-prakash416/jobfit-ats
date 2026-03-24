'use client';
import { useSelector, useDispatch } from '@/store/hooks';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { answerQuestion } from '@/store/slices/quizSlice';
import type { QuizQuestion } from '@/store/slices/quizSlice';

const DIFF_COLORS: Record<string, string> = {
  Easy: '#4AF626',
  Medium: '#00F2FE',
  Hard: '#FF007F',
};

export default function QuizPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { status, title, questions, answers, error } = useSelector((s) => s.quiz);
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});

  if (status !== 'ready') {
    return (
      <main className="container flex-center" style={{ minHeight: '100vh', flexDirection: 'column', gap: '1.5rem' }}>
        {status === 'loading' && (
          <>
            <div style={{ fontSize: '3rem' }}>🧠</div>
            <h2 style={{ fontFamily: 'var(--font-heading)' }}>Generating your quiz…</h2>
            <p style={{ color: 'var(--text-muted)' }}>AI is crafting 10 personalised questions from your resume.</p>
          </>
        )}
        {status === 'error' && (
          <>
            <div style={{ fontSize: '3rem' }}>❌</div>
            <h2>Quiz Error</h2>
            <p style={{ color: '#FF007F' }}>{error}</p>
            <button className="btn-neon btn-neon-cyan" onClick={() => router.push('/dashboard')}>Back to Dashboard</button>
          </>
        )}
        {status === 'idle' && (
          <>
            <div style={{ fontSize: '3rem' }}>🧠</div>
            <h2 style={{ fontFamily: 'var(--font-heading)' }}>No Quiz Yet</h2>
            <p style={{ color: 'var(--text-muted)' }}>Go to the Dashboard and click &ldquo;Take Skills Quiz&rdquo;.</p>
            <button className="btn-neon btn-neon-cyan" onClick={() => router.push('/dashboard')}>Go to Dashboard</button>
          </>
        )}
      </main>
    );
  }

  const score = Object.entries(answers).filter(([id, ans]) => {
    const q = questions.find((q) => q.id === Number(id));
    return q && q.answer === ans;
  }).length;

  const total = questions.length;

  return (
    <main className="container" style={{ paddingTop: '6rem', paddingBottom: '8rem' }}>
      {/* Header */}
      <div className="flex-between animate-fade-up" style={{ marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <button onClick={() => router.push('/dashboard')} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', marginBottom: '0.5rem', fontSize: '0.85rem' }}>← Back to Dashboard</button>
          <h1 style={{ fontSize: 'clamp(1.5rem, 4vw, 2.5rem)' }}>
            🧠 <span className="gradient-cyan">{title}</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>{total} questions · personalised to your resume</p>
        </div>
        <div className="glass-card" style={{ textAlign: 'center', padding: '1rem 2rem' }}>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: score >= total * 0.7 ? '#4AF626' : score >= total * 0.5 ? '#00F2FE' : '#FF007F' }}>
            {score}/{total}
          </div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Your Score</div>
        </div>
      </div>

      {/* Questions */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {questions.map((q: QuizQuestion, idx: number) => {
          const chosen = answers[q.id];
          const isRevealed = !!revealed[q.id];

          return (
            <div key={q.id} className="glass-card animate-fade-up" style={{ animationDelay: `${idx * 0.05}s`, opacity: 0 }}>
              {/* Question header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Q{idx + 1} · {q.topic}</span>
                <span style={{ fontSize: '0.7rem', padding: '2px 10px', borderRadius: '20px', background: `${DIFF_COLORS[q.difficulty]}22`, color: DIFF_COLORS[q.difficulty], border: `1px solid ${DIFF_COLORS[q.difficulty]}55` }}>
                  {q.difficulty}
                </span>
              </div>
              <p style={{ fontWeight: 600, marginBottom: '1rem', lineHeight: 1.5 }}>{q.question}</p>

              {/* Options */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem', marginBottom: '0.75rem' }}>
                {q.options.map((opt, oi) => {
                  const isCorrect = opt === q.answer;
                  const isChosen = opt === chosen;
                  let bg = 'var(--bg-card-2)';
                  let border = 'var(--border)';
                  let color = 'var(--text)';

                  if (isRevealed) {
                    if (isCorrect) { bg = 'rgba(74,246,38,0.12)'; border = '#4AF626'; color = '#4AF626'; }
                    else if (isChosen) { bg = 'rgba(255,0,127,0.1)'; border = '#FF007F'; color = '#FF007F'; }
                  } else if (isChosen) {
                    bg = 'rgba(0,242,254,0.1)'; border = 'var(--accent-cyan)'; color = 'var(--accent-cyan)';
                  }

                  return (
                    <button
                      key={oi}
                      onClick={() => {
                        dispatch(answerQuestion({ questionId: q.id, answer: opt }));
                        setRevealed((r) => ({ ...r, [q.id]: true }));
                      }}
                      disabled={isRevealed}
                      style={{
                        textAlign: 'left', padding: '0.7rem 1rem',
                        background: bg, border: `1px solid ${border}`, borderRadius: '0.5rem',
                        color, fontFamily: 'inherit', fontSize: '0.875rem', cursor: isRevealed ? 'default' : 'pointer',
                        transition: 'all 0.18s',
                      }}
                    >
                      {String.fromCharCode(65 + oi)}. {opt}
                    </button>
                  );
                })}
              </div>

              {/* Explanation */}
              {isRevealed && (
                <div style={{ background: 'rgba(0,242,254,0.05)', border: '1px solid rgba(0,242,254,0.15)', borderRadius: '0.5rem', padding: '0.75rem 1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  💡 {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </main>
  );
}
