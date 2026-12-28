import type { Metadata, Viewport } from 'next';
import type { RootLayoutProps } from './layout.types';
import './globals.css';

export const metadata: Metadata = {
  title: 'DME AES+ Umstellungsplaner · Freiwillige Feuerwehr',
  description:
    'Interaktive Kalkulation und Bedarfsplanung für die Umstellung Digitaler Meldeempfänger (DME) auf AES+ Verschlüsselung.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="de">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased selection:bg-red-100 selection:text-red-900">
        {children}
      </body>
    </html>
  );
}
