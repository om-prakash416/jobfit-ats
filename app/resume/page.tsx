'use client';
import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import { RootState, AppDispatch } from '@/store';
import {
  generateAllResumes,
  updateStyles,
  setSelectedTemplate
} from '@/store/slices/resumeSlice';
import { useToast } from '@/components/ui/Toast';
import {
  Download,
  Palette,
  Layout,
  Settings,
  ChevronDown,
  FileText,
  Image as ImageIcon,
  Check,
  RotateCcw,
  Sparkles,
  ArrowLeft,
  Type
} from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import styles from './ResumePage.module.css';

const TEMPLATE_EMOJIS: Record<string, string> = {
  'navy-achiever': '🏢',
  'dark-sidebar': '🌙',
  'classic-worded': '📄',
  'rezi-minimal': '◾',
  'tabular-serif': '📋',
};

const FONTS = [
  { name: 'Outfit', value: "'Outfit', sans-serif" },
  { name: 'Inter', value: "'Inter', sans-serif" },
  { name: 'Roboto', value: "'Roboto', sans-serif" },
  { name: 'Garamond', value: "'EB Garamond', serif" },
  { name: 'Merriweather', value: "'Merriweather', serif" },
];

export default function ResumePage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const toast = useToast();
  const resumeState = useSelector((state: RootState) => state.resume);
  const uploadState = useSelector((state: RootState) => state.upload);

  const [generating, setGenerating] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);

  const { styles: userStyles, allTemplates, html, templateUsed } = resumeState;

  // 📝 Scrub AI filler text if present
  const cleanHtml = (rawHtml: string) => {
    if (!rawHtml) return '';
    // Remove typical AI intro lines like "Here's your...", "presented in...", etc.
    const patterns = [
      /Here's an enhanced.*markdown.*format:?\s*/i,
      /Here is your.*resume.*format:?\s*/i,
      /Presented in a.*markdown.*format:?\s*/i,
      /Below is the.*resume.*format:?\s*/i,
    ];
    let cleaned = rawHtml;
    patterns.forEach(p => cleaned = cleaned.replace(p, ''));
    return cleaned.trim();
  };

  const processedHtml = cleanHtml(html);

  useEffect(() => {
    if (allTemplates.length === 0 && uploadState.resumeFileBase64) {
      handleGenerateAll();
    }
  }, []);

  const buildFile = (): File | null => {
    const { resumeFileBase64, resumeFileName } = uploadState;
    if (!resumeFileBase64 || !resumeFileName) return null;
    try {
      let raw = resumeFileBase64.includes(',') ? resumeFileBase64.split(',')[1] : resumeFileBase64;
      const binaryString = window.atob(raw);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      return new File([bytes], resumeFileName, { type: 'application/pdf' });
    } catch (e) {
      return null;
    }
  };

  const handleGenerateAll = async () => {
    const file = buildFile();
    if (!file) {
      toast.error('No resume found', 'Upload your resume on the homepage first.');
      return;
    }
    setGenerating(true);
    const fd = new FormData();
    fd.append('resume_file', file);
    fd.append('jd_text', uploadState.jdText || '');

    const action = await dispatch(generateAllResumes(fd));
    setGenerating(false);

    if (generateAllResumes.fulfilled.match(action)) {
      toast.success('Templates Ready!', 'Customize fonts and colors in the left sidebar.');
    } else {
      toast.error('Generation Failed', String(action.payload || 'Try again.'));
    }
  };

  const handleStyleChange = (key: keyof typeof userStyles, value: any) => {
    dispatch(updateStyles({ [key]: value }));
  };

  const downloadPDF = async () => {
    if (!previewRef.current) return;
    toast.info('Preparing PDF...', 'Converting high-quality canvas...');
    try {
      const canvas = await html2canvas(previewRef.current, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Resume-${templateUsed}.pdf`);
      toast.success('Downloaded!', 'Your PDF is saved.');
    } catch (err) {
      toast.error('Export Failed', 'Try Word or JPG.');
    }
  };

  const downloadJPG = async () => {
    if (!previewRef.current) return;
    try {
      const canvas = await html2canvas(previewRef.current, { scale: 2, useCORS: true });
      const link = document.createElement('a');
      link.download = `Resume-${templateUsed}.jpg`;
      link.href = canvas.toDataURL('image/jpeg', 0.9);
      link.click();
      toast.success('Downloaded!', 'JPG saved.');
    } catch (err) {
      toast.error('Export Failed');
    }
  };

  const downloadWord = () => {
    const header = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>Resume</title></head><body>";
    const sourceHTML = header + processedHtml + "</body></html>";
    const source = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(sourceHTML);
    const fileDownload = document.createElement("a");
    fileDownload.href = source;
    fileDownload.download = `Resume-${templateUsed}.doc`;
    fileDownload.click();
    toast.success('Word doc ready!');
  };

  if (!allTemplates.length && !generating) {
    return (
      <div className={styles.pageContainer} style={{ background: 'var(--bg-primary)', height: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', maxWidth: 400 }}>
          <Sparkles size={48} color="var(--accent-cyan)" style={{ marginBottom: '1.5rem', opacity: 0.6 }} />
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>Start Customizing</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Upload your resume to see it transformed into 5 professional designs.</p>
          <button onClick={() => router.push('/')} className="btn-neon btn-neon-cyan">Go to Upload</button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.pageContainer}>
      {/* ── Top Header ── */}
      <header className={styles.topBar}>
        <div className={styles.topBarTitle}>
          <div className={styles.iconBox}><Settings size={18} /></div>
          <div>
            <h1 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text)' }}>AI RESUME PRO</h1>
            <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600 }}>Design System 2.0</p>
          </div>
        </div>

        <div className={styles.actionButtons}>
          <button onClick={handleGenerateAll} disabled={generating} className="btn-neon btn-neon-cyan" style={{ padding: '0.5rem 1rem', fontSize: '0.75rem' }}>
            <RotateCcw size={14} className={generating ? 'animate-spin' : ''} />
            {generating ? 'Regenerating...' : 'Regenerate'}
          </button>

          <div style={{ width: '1px', height: '20px', background: 'var(--border)', margin: '0 0.5rem' }} />

          <button onClick={downloadPDF} className="btn-neon btn-neon-solid" style={{ padding: '0.5rem 1rem', fontSize: '0.75rem' }}>
            <Download size={14} /> PDF
          </button>
          <button onClick={downloadWord} className="btn-neon btn-neon-cyan" style={{ padding: '0.5rem 1rem', fontSize: '0.75rem' }}>
            <FileText size={14} /> Word
          </button>
          <button onClick={downloadJPG} className="btn-neon btn-neon-cyan" style={{ padding: '0.5rem 1rem', fontSize: '0.75rem' }}>
            <ImageIcon size={14} /> JPG
          </button>
        </div>
      </header>

      <main className={styles.mainLayout}>
        {/* ── Left Sidebar: Style Settings ── */}
        <aside className={styles.sidebar}>
          <div className={styles.sidebarTitle}>
            <Palette size={16} />
            Style Settings
          </div>

          <section className={styles.controlGroup}>
            <label className={styles.sectionLabel}>Typography</label>

            <div className={styles.controlGroup}>
              <span className={styles.controlLabelRow}>Font Family</span>
              <select className={styles.selectInput} value={userStyles.fontFamily} onChange={(e) => handleStyleChange('fontFamily', e.target.value)}>
                {FONTS.map(f => <option key={f.value} value={f.value}>{f.name}</option>)}
              </select>
            </div>

            <div className={styles.controlGroup}>
              <div className={styles.controlLabelRow}>
                <span>Font Size</span>
                <span className={styles.controlBadge}>{userStyles.fontSize}pt</span>
              </div>
              <input type="range" min="10" max="18" step="0.5" value={userStyles.fontSize} onChange={(e) => handleStyleChange('fontSize', parseFloat(e.target.value))} className={styles.rangeInput} />
            </div>

            <div className={styles.controlGroup}>
              <div className={styles.controlLabelRow}>
                <span>Line Spacing</span>
                <span className={styles.controlBadge}>{userStyles.lineHeight}</span>
              </div>
              <input type="range" min="1" max="2.5" step="0.1" value={userStyles.lineHeight} onChange={(e) => handleStyleChange('lineHeight', parseFloat(e.target.value))} className={styles.rangeInput} />
            </div>
          </section>

          <section className={styles.controlGroup}>
            <label className={styles.sectionLabel}>Geometry & Color</label>

            <div className={styles.controlGroup}>
              <div className={styles.controlLabelRow}>
                <span>Margins</span>
                <span className={styles.controlBadge}>{userStyles.margin}px</span>
              </div>
              <input type="range" min="10" max="80" value={userStyles.margin} onChange={(e) => handleStyleChange('margin', parseInt(e.target.value))} className={styles.rangeInput} />
            </div>

            <div className={styles.controlGroup}>
              <span className={styles.sectionLabel}>Accent Color</span>
              <div className={styles.colorGrid}>
                {['#6366f1', '#0ea5e9', '#f43f5e', '#8b5cf6', '#10b981', '#000000'].map(c => (
                  <div key={c} onClick={() => handleStyleChange('accentColor', c)} className={`${styles.colorBubble} ${userStyles.accentColor === c ? styles.colorBubbleActive : ''}`} style={{ backgroundColor: c }} />
                ))}
                <input type="color" value={userStyles.accentColor} onChange={(e) => handleStyleChange('accentColor', e.target.value)} style={{ width: 22, height: 22, border: 'none', background: 'none', cursor: 'pointer' }} />
              </div>
            </div>

            <div className={styles.controlGroup}>
              <span className={styles.controlLabelRow}>Name Transform</span>
              <div className={styles.toggleGrid}>
                {['capitalize', 'uppercase', 'lowercase'].map(c => (
                  <button key={c} onClick={() => handleStyleChange('casing', c)} className={`${styles.toggleBtn} ${userStyles.casing === c ? styles.toggleBtnActive : ''}`}>{c}</button>
                ))}
              </div>
            </div>
          </section>
        </aside>

        {/* ── Center: Live Preview ── */}
        <section className={styles.previewArea}>
          {generating && (
            <div className={styles.loadingOverlay}>
              <div className={styles.spinner}></div>
              <p style={{ fontWeight: 700, fontSize: '0.9rem' }}>Optimizing Design...</p>
            </div>
          )}

          <div className={styles.canvasWrapper}>
            <div ref={previewRef} className={styles.resumeCanvas} style={{
              '--resume-font-size': `${userStyles.fontSize}pt`,
              '--resume-line-height': userStyles.lineHeight,
              '--resume-margin': `${userStyles.margin}px`,
              '--resume-accent-color': userStyles.accentColor,
              '--resume-font-family': userStyles.fontFamily,
              '--resume-text-casing': userStyles.casing,
            } as React.CSSProperties}>
              <div dangerouslySetInnerHTML={{ __html: processedHtml }} />
            </div>
          </div>
        </section>

        {/* ── Right Sidebar: Templates ── */}
        <aside className={styles.sidebar}>
          <div className={styles.sidebarTitle}>
            <Layout size={16} />
            Templates
          </div>

          <div className={styles.templateGrid}>
            {allTemplates.map((tpl) => (
              <div key={tpl.id} onClick={() => dispatch(setSelectedTemplate(tpl.id))} className={`${styles.templateCard} ${templateUsed === tpl.id ? styles.templateCardActive : ''}`}>
                <div className={styles.templateIcon}>{TEMPLATE_EMOJIS[tpl.id] || '📄'}</div>
                <div className={styles.templateInfo}>
                  <h3>{tpl.name}</h3>
                  <p>{tpl.description}</p>
                </div>
                {templateUsed === tpl.id && <Check size={14} color="var(--accent-cyan)" style={{ marginLeft: 'auto' }} />}
              </div>
            ))}
          </div>

          <div className="glass-card" style={{ marginTop: '2.5rem', padding: '1.25rem' }}>
            <h4 style={{ fontSize: '0.75rem', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Sparkles size={14} color="var(--accent-cyan)" /> Design Tip
            </h4>
            <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Use darker accent colors for professional finance roles.</p>
          </div>
        </aside>
      </main>

      <style jsx global>{`
        /* Global override to ensure the inner resume-wrapper doesn't break our container */
        .resume-wrapper {
          width: 100% !important;
          max-width: none !important;
          margin: 0 !important;
          padding: 0 !important;
          box-shadow: none !important;
          background: #fff !important;
        }
        /* Scoped font-family injection */
        #resume-content {
          font-family: var(--resume-font-family) !important;
        }
      `}</style>
    </div>
  );
}
