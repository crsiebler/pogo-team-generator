import './globals.css';
import type { Metadata } from 'next';
import { ThemeToggle } from '@/components/atoms';
import { Toast } from '@/components/atoms/Toast';
import { Footer } from '@/components/organisms/Footer';
import { THEME_KEY } from '@/lib/utils/themeManager';

export const metadata: Metadata = {
  title: 'Pokémon GO PvP Team Generator',
  description:
    'Generate optimized teams for Play! Pokémon and GO Battle League tournaments',
};

const themeScript = `
  (function() {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    function sync() {
      let saved;
      try { saved = localStorage.getItem('${THEME_KEY}'); } catch { /* Use system. */ }
      const dark = saved === 'dark' || (saved !== 'light' && media.matches);
      document.documentElement.classList.toggle('dark', dark);
    }
    sync();
    media.addEventListener('change', sync);
  })()
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="bg-background text-foreground min-h-screen">
        <div className="flex min-h-screen flex-col">
          <ThemeToggle />
          <Toast />
          <div className="flex-1">{children}</div>
          <Footer />
        </div>
      </body>
    </html>
  );
}
