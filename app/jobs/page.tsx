'use client';
import { useSelector } from '@/store/hooks';
import { useRouter } from 'next/navigation';

const MOCK_JOBS = [
  { id: '1', title: 'Frontend Developer', company: 'Razorpay', location: 'Bangalore, IN', matchScore: 91, url: 'https://razorpay.com/jobs', tags: ['React', 'TypeScript', 'Node.js'], posted: '2d ago' },
  { id: '2', title: 'SDE-1 Full Stack', company: 'Flipkart', location: 'Bangalore, IN', matchScore: 84, url: 'https://www.flipkartcareers.com', tags: ['JavaScript', 'REST APIs', 'AWS'], posted: '1d ago' },
  { id: '3', title: 'Junior React Developer', company: 'Swiggy', location: 'Hyderabad, IN', matchScore: 79, url: 'https://careers.swiggy.com', tags: ['React', 'CSS', 'Redux'], posted: '3d ago' },
  { id: '4', title: 'Associate SE', company: 'Infosys', location: 'Pune, IN', matchScore: 74, url: 'https://www.infosys.com/careers', tags: ['Java', 'React', 'REST APIs'], posted: '1w ago' },
  { id: '5', title: 'Software Engineer I', company: 'Zomato', location: 'Gurugram, IN', matchScore: 70, url: 'https://www.zomato.com/careers', tags: ['Python', 'React', 'SQL'], posted: '5d ago' },
  { id: '6', title: 'React Native Dev', company: 'PhonePe', location: 'Bangalore, IN', matchScore: 67, url: 'https://careers.phonepe.com', tags: ['React Native', 'TypeScript', 'Redux'], posted: '2w ago' },
];

export default function JobsPage() {
  const router = useRouter();
  const { matchedSkills } = useSelector((s) => s.analysis);

  return (
    <main className="container" style={{ paddingTop: '6rem', paddingBottom: '8rem' }}>
      <div className="animate-fade-up" style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ marginBottom: '0.5rem' }}>
          Matched <span className="gradient-cyan">Job Openings</span>
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Based on your profile — {MOCK_JOBS.length} live openings found
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {MOCK_JOBS.map((job, i) => {
          const color = job.matchScore >= 85 ? '#4AF626' : job.matchScore >= 70 ? '#00F2FE' : '#FF007F';
          return (
            <div
              key={job.id}
              className="glass-card animate-fade-up"
              style={{ padding: '1.5rem', animationDelay: `${i * 0.08}s`, opacity: 0 }}
            >
              <div className="flex-between" style={{ flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h3 style={{ fontFamily: "var(--font-heading)", marginBottom: '0.25rem' }}>
                    {job.title}
                  </h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    {job.company} · {job.location} · {job.posted}
                  </p>
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
                    {job.tags.map((t) => (
                      <span
                        key={t}
                        className={matchedSkills.includes(t) ? 'tag-green' : 'tag-pink'}
                        style={{ fontSize: '0.75rem' }}
                      >{t}</span>
                    ))}
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.75rem' }}>
                  <span style={{
                    fontFamily: "var(--font-heading)",
                    fontWeight: 800, fontSize: '1.5rem',
                    color, textShadow: `0 0 12px ${color}88`,
                  }}>
                    {job.matchScore}%
                  </span>
                  <a
                    href={job.url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-neon btn-neon-solid"
                    style={{ fontSize: '0.8rem', padding: '0.5rem 1.2rem' }}
                  >
                    Apply Now
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}
