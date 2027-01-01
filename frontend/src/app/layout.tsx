import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import { Navbar } from '@/components/layout/navbar';
import { SoundEffects } from '@/components/layout/sound-effects';
import { ThemeProvider } from '@/components/layout/theme-provider';
import { SkipLink } from '@/components/ui/visually-hidden';
import { site } from '@/content/site';
import { defaultTheme, themeCss, themeScript } from '@/lib/theme';
import './globals.css';
import styles from './layout.module.css';

const montserrat = localFont({
  src: [
    { path: '../assets/fonts/montserrat-latin-wght-normal.woff2', style: 'normal' },
    { path: '../assets/fonts/montserrat-latin-wght-italic.woff2', style: 'italic' },
  ],
  weight: '100 900',
  variable: '--fontMontserrat',
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | ${site.title}`, template: `%s | ${site.name}` },
  description: site.description,
  authors: [{ name: site.name }],
  openGraph: {
    siteName: site.name,
    type: 'website',
    images: [{ url: '/images/social.png', width: 1200, height: 630, alt: site.name }],
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#111111' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-theme={defaultTheme}
      className={montserrat.variable}
      suppressHydrationWarning
    >
      <head>
        <style dangerouslySetInnerHTML={{ __html: themeCss }} />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <ThemeProvider>
          <SkipLink className={styles.skip} href="#main-content">
            Skip to main content
          </SkipLink>
          <Navbar />
          <main id="main-content" className={styles.main} tabIndex={-1}>
            {children}
          </main>
          <SoundEffects />
        </ThemeProvider>
      </body>
    </html>
  );
}
