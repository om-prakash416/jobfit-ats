import type { Metadata } from 'next';
import './globals.css';
import ReduxProvider from '@/store/ReduxProvider';
import Header from '@/components/layout/Header';
import { ToastProvider } from '@/components/ui/Toast';

export const metadata: Metadata = {
  title: 'JobFit AI – ATS Career Assistant',
  description: 'Upload your resume and JD to get ATS score, skill gap analysis, and personalized roadmap powered by Gemini AI.',
  keywords: ['resume analyzer', 'ATS score', 'job description', 'AI career tool', 'skill gap'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="scanlines">
      <body>
        <ReduxProvider>
          <ToastProvider>
            <Header />
            {children}
          </ToastProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}
