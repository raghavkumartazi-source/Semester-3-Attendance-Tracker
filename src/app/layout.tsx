import type { Metadata, Viewport } from 'next';
import { DM_Sans, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { SemesterProvider, SemesterPage } from '@/components/SemesterProvider';
import { AttendanceProvider } from '@/components/AttendanceProvider';
import { TaskProvider } from '@/components/TaskProvider';
import { WorkSessionProvider } from '@/components/WorkSessionProvider';
import { MarksProvider } from '@/components/MarksProvider';
import { PlannerProvider } from '@/components/PlannerProvider';
import BottomNav from '@/components/BottomNav';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import PageTransition from '@/components/PageTransition';
import { CelebrationLayer } from '@/components/CelebrationBurst';
import AppHeader from '@/components/AppHeader';
import { AfterHoursBackdrop } from '@/components/ui/AfterHoursBackdrop';

const dmSans = DM_Sans({ subsets: ['latin'], variable: '--font-ui' });
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-heading' });

export const metadata: Metadata = {
  title: 'Semester Tracker · IIT (BHU)',
  description: 'Attendance, marks, and exam preparation for Electronics Engineering at IIT (BHU)',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Semester Tracker',
  },
  icons: {
    icon: '/icon.svg',
    apple: '/icon-192x192.png',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#211820',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${dmSans.className} ${dmSans.variable} ${spaceGrotesk.variable} antialiased`}>
        <AfterHoursBackdrop />
        <a className="skip-link" href="#main-content">Skip to content</a>
        <ErrorBoundary>
          <SemesterProvider>
            <AppHeader />
            <AttendanceProvider>
              <TaskProvider>
                <WorkSessionProvider>
                  <MarksProvider>
                    <PlannerProvider>
                      <main id="main-content" className="app-main" tabIndex={-1}>
                        <SemesterPage>
                          <PageTransition>{children}</PageTransition>
                        </SemesterPage>
                      </main>
                      <CelebrationLayer />
                    </PlannerProvider>
                  </MarksProvider>
                </WorkSessionProvider>
              </TaskProvider>
            </AttendanceProvider>
            <BottomNav />
          </SemesterProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
