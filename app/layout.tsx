import type { Metadata, Viewport } from 'next';
import '@fontsource/elsie/latin-400.css';
import '@fontsource-variable/figtree/index.css';
import './globals.css';
import { Toaster } from '@/components/ui/sonner';

export const metadata: Metadata = {
  title: 'Santa’s lost his hat',
  description: 'A Christmas puzzle. Find Santa’s hat, and which Christmas character you are.',
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: '#0c1a2a' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <body>
        {children}
        <Toaster position="top-center" />
      </body>
    </html>
  );
}
