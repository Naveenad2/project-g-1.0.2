import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { MotionProvider } from '@/components/motion/MotionProvider';
import { SpotlightController } from '@/components/layout/SpotlightController';
import { SITE_URL } from '@/lib/routes';
import { themeInitScript } from '@/lib/theme';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Gieom.cloud — Policy and procedure management',
    template: '%s — Gieom.cloud',
  },
  description:
    'Gieom.cloud ties every policy clause to the rule it meets, turns procedures into flows staff can follow, runs the approvals and keeps the evidence.',
  applicationName: 'Gieom.cloud',
  openGraph: {
    type: 'website',
    siteName: 'Gieom.cloud',
    locale: 'en',
  },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#fdfdfd',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-scroll-behavior: Next.js drops the CSS smooth scrolling while it moves to a new page, so a page
    // opens at its top at once instead of gliding up through its own content.
    <html lang="en" data-theme="light" data-scroll-behavior="smooth" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {/* the CRM's calendar and forms: open the connections early so they load faster */}
        <link rel="preconnect" href="https://api.leadconnectorhq.com" />
        <link rel="preconnect" href="https://link.msgsndr.com" />
      </head>
      <body>
        {children}
        <SpotlightController />
        <MotionProvider />
      </body>
    </html>
  );
}
