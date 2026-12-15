'use client';

import '@fontsource-variable/alexandria';
import '@fontsource-variable/heebo';
import '@fontsource-variable/manrope';
import { Pause, Play } from 'lucide-react';
import { useTranslationStrings } from '@/app/context/TranslationContext';
import { usePlayback } from './Playback';
import { useLandingText } from './copy';
import styles from './Landing.module.css';

export default function CinematicPage({ children }) {
  const [paused, setPaused, manual] = usePlayback();
  const translate = useTranslationStrings(['עצירת התנועה', 'הפעלת התנועה']);
  const t = useLandingText(translate);
  const label = paused ? t('הפעלת התנועה') : t('עצירת התנועה');

  return (
    <main className={styles.page} data-paused={paused} data-manual={manual}>
      <button
        className={styles.playback}
        type="button"
        title={label}
        aria-label={label}
        onClick={() => setPaused(!paused)}
      >
        {paused ? (
          <Play size={17} fill="currentColor" />
        ) : (
          <Pause size={16} fill="currentColor" />
        )}
        <span>{label}</span>
      </button>
      {children}
    </main>
  );
}
