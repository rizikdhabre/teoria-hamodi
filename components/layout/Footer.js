'use client';

import { useTranslationStrings } from '@/app/context/TranslationContext';
import { usePathname } from 'next/navigation';
import { useLandingText } from '../landing/copy';

const FOOTER_HEBREW_SOURCES = ['תיאוריה חמודי · כל הזכויות שמורות'];

export default function Footer() {
  const translate = useTranslationStrings(FOOTER_HEBREW_SOURCES);
  const t = useLandingText(
    translate,
    ['/', '/about', '/contactUs', '/login'].includes(usePathname())
  );

  return (
    <footer className="bg-gray-200 dark:bg-gray-900 text-gray-900 dark:text-gray-100 border-t border-gray-300 dark:border-gray-800">
      <div className="container mx-auto px-4 py-4 text-center text-xs md:text-sm text-gray-600 dark:text-gray-400">
        © {new Date().getFullYear()} {t('תיאוריה חמודי · כל הזכויות שמורות')}
      </div>
    </footer>
  );
}
