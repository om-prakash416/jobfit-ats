'use client';
import { useRef, useState, useCallback } from 'react';
import { useDispatch, useSelector } from '@/store/hooks';
import { setResume, clearResume } from '@/store/slices/uploadSlice';

export default function UploadZone() {
  const dispatch = useDispatch();
  const { resumeFileName, resumeFileSize } = useSelector((s) => s.upload);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((file: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      if (result) {
        // Only keep the pure base64 part, dropping the data:mime/type;base64, prefix
        const base64 = result.split(',')[1] || result;
        dispatch(setResume({ name: file.name, size: file.size, base64 }));
      }
    };
    reader.readAsDataURL(file);
  }, [dispatch]);

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) handleFile(e.target.files[0]);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
  };

  const hasFile = !!resumeFileName;
  const sizeMB = resumeFileSize ? (resumeFileSize / 1024 / 1024).toFixed(2) : null;

  return (
    <div
      data-testid="upload-zone"
      className={`upload-zone ${dragging ? 'drag-over' : ''} ${hasFile ? 'has-file' : ''}`}
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.doc,.docx"
        style={{ display: 'none' }}
        onChange={onInputChange}
        data-testid="file-input"
      />
      <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>
        {hasFile ? '✅' : dragging ? '📥' : '📄'}
      </div>
      {hasFile ? (
        <>
          <p style={{ fontWeight: 700, fontFamily: "var(--font-heading)", marginBottom: '0.25rem', wordBreak: 'break-all' }}>
            {resumeFileName}
          </p>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{sizeMB} MB</p>
          <button
            onClick={(e) => { e.stopPropagation(); dispatch(clearResume()); }}
            style={{
              marginTop: '0.75rem',
              background: 'rgba(255,0,127,0.15)',
              color: 'var(--accent-pink)',
              border: '1px solid rgba(255,0,127,0.3)',
              borderRadius: '0.5rem',
              padding: '0.3rem 0.8rem',
              cursor: 'pointer',
              fontSize: '0.8rem',
            }}
          >
            Remove ✕
          </button>
        </>
      ) : (
        <>
          <p style={{ fontWeight: 600, fontFamily: "var(--font-heading)", marginBottom: '0.25rem' }}>
            {dragging ? 'Drop it here!' : 'Upload Resume'}
          </p>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            PDF or DOCX • Max 5 MB
          </p>
          <p style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', marginTop: '0.5rem' }}>
            Click or Drag &amp; Drop
          </p>
        </>
      )}
    </div>
  );
}
