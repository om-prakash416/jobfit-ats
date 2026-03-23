'use client';
import { useEffect, useState } from 'react';

export default function ThemeToggle() {
  const [theme, setTheme] = useState<'modern' | 'cyberpunk'>('modern');

  useEffect(() => {
    // Check saved theme and apply it immediately on mount
    const saved = localStorage.getItem('jd-theme') as 'modern' | 'cyberpunk';
    if (saved) {
      setTheme(saved);
      document.documentElement.setAttribute('data-theme', saved === 'cyberpunk' ? 'cyberpunk' : '');
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'modern' ? 'cyberpunk' : 'modern';
    setTheme(nextTheme);
    localStorage.setItem('jd-theme', nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme === 'cyberpunk' ? 'cyberpunk' : '');
  };

  return (
    <button
      onClick={toggleTheme}
      className="btn-neon btn-neon-cyan"
      style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', marginLeft: '1rem', whiteSpace: 'nowrap' }}
      title="Toggle Theme"
    >
      {theme === 'modern' ? '✨ Modern' : '🤖 Cyberpunk'}
    </button>
  );
}
