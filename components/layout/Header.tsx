'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import ThemeToggle from '@/components/ui/ThemeToggle';
import styles from './Header.module.css';

const navLinks = [
  { href: '/', label: 'Analyze' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/resume', label: 'Resume' },
  { href: '/jobs', label: 'Jobs' },
];

export default function Header() {
  const pathname = usePathname();

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        {/* Logo */}
        <Link href="/" className={styles.logo}>
          <span className={styles.logoIcon}>⚡</span>
          <span className={styles.logoText}>
            JD<span className={styles.logoBadge}>AI</span>
          </span>
        </Link>

        {/* Nav */}
        <nav className={styles.nav}>
          {navLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={`${styles.navLink} ${pathname === href ? styles.active : ''}`}
            >
              {label}
            </Link>
          ))}
        </nav>

        {/* CTA & Theme */}
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <button className={`btn-neon btn-neon-cyan ${styles.cta}`}>
            Get API Key
          </button>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
