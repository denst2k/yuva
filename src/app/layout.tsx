import type { Metadata } from 'next';
import { AdminProvider } from '@/components/AdminContext';
import { SITE } from '@/config/site';
import '@/styles/globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} — OFFICIAL SITE`, template: `%s | ${SITE.name}` },
  description: SITE.description,
  icons: { icon: '/assets/logo/favicon.ico' },
  openGraph: {
    title: `${SITE.name} — OFFICIAL SITE`,
    description: SITE.description,
    type: 'website',
    locale: 'ja_JP',
    siteName: SITE.name,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Anton&family=Archivo+Black&family=Permanent+Marker&family=Zen+Kaku+Gothic+New:wght@400;700;900&family=Space+Mono:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <div id="grain" />
        <AdminProvider>{children}</AdminProvider>
      </body>
    </html>
  );
}
