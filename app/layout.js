import './globals.css';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import ClientProviders from './Providers/ClientProviders';
import { cookies } from 'next/headers';
import ContactButtons from '@/components/ContactButtons';
import { getLanguageMeta } from '@/lib/language.mjs';
import { ThemeProvider } from './context/ThemeContext';
import { PlaybackProvider } from '@/components/landing/Playback';

export const metadata = {
  title: 'Hamodi Theory | חמודי תיאוריה | حمودي تيؤريا',
  description:
    'Hamodi Theory – Driving theory explanations and lessons. חמודי תיאוריה | حمودي تيؤريا',
  metadataBase: new URL('https://theory-hamodi.com'),
  icons: {
    icon: '/favicon.png',
  },
};

export default async function RootLayout({ children }) {
  const cookieStore = await cookies();
  const { code: lang, htmlLang, dir } = getLanguageMeta(
    cookieStore.get('lang')?.value,
  );

  return (
    <html className="dark" lang={htmlLang} dir={dir} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
      (function () {
        try {
          var theme = localStorage.getItem('theme');
          if (theme === 'light') {
            document.documentElement.classList.remove('dark');
          } else {
            document.documentElement.classList.add('dark');
          }
        } catch (e) {}
      })();
    `,
          }}
        />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Organization',
              name: 'Hamodi Theory',
              logo: 'https://theory-hamodi.com/favicon.png',
              alternateName: [
                'Hamodi Teuria',
                'Hamodi Theory',
                'חמודי תיאוריה',
                'תיאוריה חמודי',
                'حمودي تيؤريا',
                'تيؤريا حمودي',
              ],
              url: 'https://theory-hamodi.com',
            }),
          }}
        />
      </head>

      <body className="bg-gray-100 text-gray-900 dark:bg-gray-900 dark:text-gray-100 transition-colors duration-300">
        <ThemeProvider>
          <ClientProviders lang={lang}>
            <Header />
            <PlaybackProvider>{children}</PlaybackProvider>
            <ContactButtons />
            <Footer />
          </ClientProviders>
        </ThemeProvider>
      </body>
    </html>
  );
}
