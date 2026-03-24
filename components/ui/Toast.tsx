'use client';
import { createContext, useContext, useState, useCallback, useRef } from 'react';

export type ToastType = 'error' | 'success' | 'info' | 'warning';

interface Toast {
  id: number;
  type: ToastType;
  title: string;
  message?: string;
}

interface ToastContextValue {
  toast: (type: ToastType, title: string, message?: string) => void;
  error: (title: string, message?: string) => void;
  success: (title: string, message?: string) => void;
  info: (title: string, message?: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const ICONS: Record<ToastType, string> = {
  error:   '❌',
  success: '✅',
  info:    'ℹ️',
  warning: '⚠️',
};

const COLORS: Record<ToastType, { border: string; glow: string; accent: string }> = {
  error:   { border: '#FF007F', glow: 'rgba(255,0,127,0.25)', accent: '#FF007F' },
  success: { border: '#4AF626', glow: 'rgba(74,246,38,0.2)',  accent: '#4AF626' },
  info:    { border: '#00F2FE', glow: 'rgba(0,242,254,0.2)',  accent: '#00F2FE' },
  warning: { border: '#FFB627', glow: 'rgba(255,182,39,0.2)', accent: '#FFB627' },
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const idRef = useRef(0);

  const remove = useCallback((id: number) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const toast = useCallback((type: ToastType, title: string, message?: string) => {
    const id = ++idRef.current;
    setToasts((t) => [...t, { id, type, title, message }]);
    setTimeout(() => remove(id), 5000);
  }, [remove]);

  const error   = useCallback((title: string, msg?: string) => toast('error',   title, msg), [toast]);
  const success = useCallback((title: string, msg?: string) => toast('success', title, msg), [toast]);
  const info    = useCallback((title: string, msg?: string) => toast('info',    title, msg), [toast]);

  return (
    <ToastContext.Provider value={{ toast, error, success, info }}>
      {children}

      {/* Toast container */}
      <div style={{
        position: 'fixed', bottom: '1.5rem', right: '1.5rem',
        display: 'flex', flexDirection: 'column', gap: '0.75rem',
        zIndex: 9999, maxWidth: 380, width: '90vw',
        pointerEvents: 'none',
      }}>
        {toasts.map((t) => {
          const c = COLORS[t.type];
          return (
            <div
              key={t.id}
              style={{
                background: 'rgba(18,20,32,0.96)',
                border: `1px solid ${c.border}`,
                borderLeft: `4px solid ${c.border}`,
                borderRadius: '0.75rem',
                boxShadow: `0 4px 32px ${c.glow}`,
                padding: '0.9rem 1.1rem',
                display: 'flex', gap: '0.75rem', alignItems: 'flex-start',
                backdropFilter: 'blur(12px)',
                pointerEvents: 'all',
                animation: 'slideIn 0.28s ease',
              }}
            >
              <span style={{ fontSize: '1.25rem', lineHeight: 1.2, flexShrink: 0 }}>{ICONS[t.type]}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: c.accent, marginBottom: t.message ? '0.25rem' : 0 }}>
                  {t.title}
                </div>
                {t.message && (
                  <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.65)', wordBreak: 'break-word', lineHeight: 1.5 }}>
                    {t.message}
                  </div>
                )}
              </div>
              <button
                onClick={() => remove(t.id)}
                style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.35)', cursor: 'pointer', fontSize: '1rem', padding: 0, lineHeight: 1 }}
              >
                ×
              </button>
            </div>
          );
        })}
      </div>

      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(60px); }
          to   { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
}
