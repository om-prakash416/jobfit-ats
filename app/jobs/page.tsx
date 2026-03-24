'use client';
import { useSelector } from '@/store/hooks';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, Suspense } from 'react';
import { API_BASE } from '@/store/slices/analysisSlice';

interface Job {
  title: string;
  company: string;
  location: string;
  link: string;
}

function JobsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const { matchedSkills, job_openings_query } = useSelector((s) => s.analysis);

  const [query, setQuery] = useState(initialQuery || job_openings_query || '');
  const [location, setLocation] = useState('India');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const searchJobs = async (q = query, loc = location) => {
    if (!q.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const res = await fetch(`${API_BASE}/search-jobs?query=${encodeURIComponent(q)}&location=${encodeURIComponent(loc)}`);
      const data = await res.json();
      setJobs(data.jobs ?? []);
    } catch {
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  // Auto search on load if query is provided
  useEffect(() => {
    if (initialQuery || job_openings_query) {
      const q = initialQuery || job_openings_query;
      setQuery(q);
      searchJobs(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="container" style={{ paddingTop: '6rem', paddingBottom: '8rem' }}>
      <div className="animate-fade-up" style={{ marginBottom: '2rem' }}>
        <button onClick={() => router.push('/dashboard')} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', marginBottom: '0.5rem', fontSize: '0.85rem' }}>← Back to Dashboard</button>
        <h1 style={{ marginBottom: '0.5rem' }}>
          Matched <span className="gradient-cyan">Job Openings</span>
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>Live job search powered by your profile</p>
      </div>

      {/* Search Bar */}
      <div className="glass-card animate-fade-up" style={{ marginBottom: '2rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <input
          type="text"
          placeholder="Job title or skills…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && searchJobs()}
          style={{ flex: 2, minWidth: 200, background: 'var(--bg-card-2)', border: '1px solid var(--border)', borderRadius: '0.5rem', padding: '0.75rem 1rem', color: 'var(--text)', fontSize: '0.9rem', outline: 'none', fontFamily: 'inherit' }}
        />
        <input
          type="text"
          placeholder="Location (e.g. India)"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && searchJobs()}
          style={{ flex: 1, minWidth: 140, background: 'var(--bg-card-2)', border: '1px solid var(--border)', borderRadius: '0.5rem', padding: '0.75rem 1rem', color: 'var(--text)', fontSize: '0.9rem', outline: 'none', fontFamily: 'inherit' }}
        />
        <button className="btn-neon btn-neon-solid" onClick={() => searchJobs()} disabled={loading} style={{ whiteSpace: 'nowrap' }}>
          {loading ? 'Searching…' : '🔍 Search Jobs'}
        </button>
      </div>

      {/* Results */}
      {loading && (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔍</div>
          <p>Searching live jobs…</p>
        </div>
      )}

      {!loading && searched && jobs.length === 0 && (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>😕</div>
          <p>No jobs found. Try a different query.</p>
        </div>
      )}

      {!loading && !searched && (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>💼</div>
          <p>Enter a role and search for live openings.</p>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {jobs.map((job, i) => (
          <div
            key={i}
            className="glass-card animate-fade-up"
            style={{ padding: '1.5rem', animationDelay: `${i * 0.08}s`, opacity: 0 }}
          >
            <div className="flex-between" style={{ flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h3 style={{ fontFamily: 'var(--font-heading)', marginBottom: '0.25rem' }}>
                  {job.title || 'Job Opening'}
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  {[job.company, job.location].filter(Boolean).join(' · ')}
                </p>
                {/* Highlight matched skills in tags */}
                {matchedSkills.length > 0 && (
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
                    {matchedSkills.slice(0, 5).map((s) => (
                      <span key={s} className="tag-green" style={{ fontSize: '0.75rem' }}>{s}</span>
                    ))}
                  </div>
                )}
              </div>
              <div>
                {job.link && job.link !== 'N/A' && (
                  <a
                    href={job.link}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-neon btn-neon-solid"
                    style={{ fontSize: '0.8rem', padding: '0.5rem 1.2rem', textDecoration: 'none' }}
                  >
                    Apply Now →
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}

export default function JobsPage() {
  return (
    <Suspense fallback={<div style={{ padding: '6rem 2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Loading…</div>}>
      <JobsContent />
    </Suspense>
  );
}
