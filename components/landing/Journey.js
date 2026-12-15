'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowLeft, ArrowRight, ChevronDown, LayoutGrid } from 'lucide-react';
import { useLanguage } from '@/app/context/LanguageContext';
import { copy } from './copy';
import { usePlayback } from './Playback';
import DriftFilm from './DriftFilm';
import useHandoff from './useHandoff';
import layout from './Landing.module.css';
import styles from './Journey.module.css';

// Custom display capitals, drawn on a common cap height of 100.
// Only the brand separates into letters. Localized words stay connected.
const letters = [
  [100, 'M0 0H32V35H68V0H100V100H68V62H32V100H0Z'],
  [118, 'M0 100L39 0H80L118 100H84L79 84H39L33 100ZM47 60H71L59 25Z'],
  [127, 'M0 0H43L64 54L85 0H127V100H97V39L74 100H53L30 39V100H0Z'],
  [
    112,
    'M46 0H66Q112 0 112 43V57Q112 100 66 100H46Q0 100 0 57V43Q0 0 46 0ZM50 26Q32 26 32 45V55Q32 74 50 74H62Q80 74 80 55V45Q80 26 62 26Z',
  ],
  [
    105,
    'M0 0H56Q105 0 105 45V55Q105 100 56 100H0ZM32 26V74H53Q73 74 73 55V45Q73 26 53 26Z',
  ],
  [32, 'M0 0H32V100H0Z'],
];

function Letter({ index, progress }) {
  const [width, path] = letters[index];
  const offset = index - 2.5;
  const end = 0.222 - Math.abs(offset) * 0.012;
  const x = useTransform(
    progress,
    [0, 0.07, end],
    ['0vw', offset * 0.65 + 'vw', offset * 14 + 'vw']
  );
  const y = useTransform(progress, [0, end], ['0vh', -4 + offset * 1.2 + 'vh']);
  const opacity = useTransform(progress, [0.09, end], [1, 0]);
  return (
    <motion.span style={{ flex: width, x, y, opacity }}>
      <svg
        viewBox={`0 0 ${width} 100`}
        preserveAspectRatio="none"
        style={{ animationDelay: index * 55 + 'ms' }}
      >
        <path d={path} fillRule="evenodd" />
      </svg>
    </motion.span>
  );
}

// A short loop of real tire smoke keeps the cover moving at rest.
// Release the decoder as soon as the scroll-controlled film takes over.
function Exhaust({ progress, paused }) {
  const smoke = useRef(null);
  const visible = useTransform(progress, (value) => value < 0.04);
  useEffect(() => {
    const clip = smoke.current;
    function update(show) {
      if (!show || paused || document.hidden) clip.pause();
      else clip.play().catch(() => {});
    }
    const refresh = () => update(visible.get());
    const stop = visible.on('change', update);
    document.addEventListener('visibilitychange', refresh);
    refresh();
    return () => {
      stop();
      clip.pause();
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [visible, paused]);
  return (
    <video
      className={styles.smoke}
      muted
      loop
      playsInline
      preload="none"
      ref={smoke}
      src="/films/hamodi-smoke.mp4"
      tabIndex={-1}
    />
  );
}

function Opening({ progress, scroll, paused, reduced }) {
  const scale = useTransform(
    progress,
    [0, 0.08, 0.17, 0.23],
    [1, 1.17, 2.18, 3.6]
  );
  const push = useTransform(progress, [0, 0.15, 0.23], [1, 1.06, 1.18]);
  const glow = useTransform(progress, [0, 0.026, 0.07], [0, 1, 0]);
  const roof = useTransform(scroll, [0.01, 0.02], [1, 0]);
  return (
    <>
      <motion.div className={styles.art} style={{ scale: push }}>
        <Image
          src="/images/drift-cover.webp"
          alt=""
          fill
          priority
          unoptimized
        />
        <Exhaust progress={progress} paused={paused || reduced} />
        <div className={styles.lights} />
        <div className={styles.tail} />
      </motion.div>
      <motion.div
        className={`${styles.art} ${styles.foreground}`}
        style={{ scale: push }}
      >
        <div className={styles.brand}>
          <motion.div className={styles.letters} style={{ scale }} dir="ltr">
            {letters.map(([, path], i) => (
              <Letter key={path} index={i} progress={progress} />
            ))}
          </motion.div>
        </div>
        <motion.div className={styles.roof} style={{ opacity: roof }} />
      </motion.div>
      <motion.div className={styles.flare} style={{ opacity: glow }} />
    </>
  );
}

function Highlights({ courses, progress, label, dir }) {
  const sign = dir === 'rtl' ? -1 : 1;
  const x = useTransform(
    progress,
    [0.22, 0.31, 0.69, 0.79],
    [95, 1, -1, -95].map((value) => value * sign + '%')
  );
  const visibility = useTransform(progress, (value) =>
    value > 0.225 && value < 0.79 ? 'visible' : 'hidden'
  );
  const opacity = useTransform(
    progress,
    [0.225, 0.325, 0.67, 0.79],
    [0, 1, 1, 0]
  );
  return (
    <motion.nav
      className={styles.highlights}
      style={{ x, visibility, opacity }}
      aria-label={label}
    >
      {courses.map((course) => (
        <a key={course.id} href={'#' + course.id}>
          <Image src={course.image} alt="" fill unoptimized />
          <span>{course.title}</span>
        </a>
      ))}
    </motion.nav>
  );
}

export default function Journey({ courses, onStart, loading }) {
  const { lang, dir } = useLanguage();
  const [paused, , manual] = usePlayback();
  const reduced = useReducedMotion() && !manual;
  const labels = copy[lang];
  const [firstLine, lastLine, description] = labels.scenes[0];
  const Arrow = dir === 'rtl' ? ArrowLeft : ArrowRight;
  const track = useRef(null);
  const frame = useHandoff(track, false, reduced);
  const { scrollYProgress } = useScroll({
    target: track,
    offset: ['start start', 'end end'],
  });
  const smooth = useSpring(scrollYProgress, {
    stiffness: 74,
    damping: 17,
    restDelta: 0.0001,
    skipInitialAnimation: true,
  });
  const progress = paused || reduced ? scrollYProgress : smooth;
  const intro = useTransform(progress, [0.032, 0.137], [1, 0]);
  const visibility = useTransform(progress, (value) =>
    value < 0.137 ? 'visible' : 'hidden'
  );
  const rise = useTransform(progress, [0, 0.14], ['0vh', '5vh']);
  const labelOpacity = useTransform(
    progress,
    [0.25, 0.34, 0.53, 0.64],
    [0, 1, 1, 0]
  );
  const labelY = useTransform(
    progress,
    [0.25, 0.35, 0.56, 0.64],
    ['30%', '0%', '0%', '-30%']
  );

  function goToCourses() {
    const destination = document.getElementById('courses');
    destination.focus({ preventScroll: true });
    destination.scrollIntoView({
      behavior: paused || reduced ? 'instant' : 'smooth',
    });
  }

  function explore() {
    const step = Math.floor(scrollYProgress.get() * 3 + 0.1) + 1;
    if (reduced || paused || step >= 3) return goToCourses();
    track.current.children[step].scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <section ref={track} className={styles.track} id="journey">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          aria-hidden="true"
          className={layout.stop}
          style={{ '--step': i }}
        />
      ))}
      <motion.div className={`${styles.stage} ${layout.panel}`} style={frame}>
        <div className={styles.camera} aria-hidden="true">
          <DriftFilm
            progress={progress}
            scroll={scrollYProgress}
            paused={paused}
            reduced={reduced}
          />
          <Opening
            progress={progress}
            scroll={scrollYProgress}
            paused={paused}
            reduced={reduced}
          />
          <motion.div
            className={styles.filmTitle}
            style={{ opacity: labelOpacity, y: labelY }}
          >
            {firstLine} {lastLine}
            <i>.</i>
          </motion.div>
        </div>
        <motion.div
          className={styles.copy}
          style={{ opacity: intro, y: rise, visibility }}
        >
          <div className={styles.caption}>
            <h1>
              {firstLine} {lastLine}
              <i aria-hidden>.</i>
            </h1>
            <p>{description}</p>
          </div>
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.primary}
              disabled={loading}
              onClick={() => onStart(courses[0])}
            >
              {labels.start} <Arrow size={20} aria-hidden />
            </button>
            <button
              type="button"
              className={styles.secondary}
              onClick={goToCourses}
            >
              <LayoutGrid size={17} strokeWidth={1.8} aria-hidden />
              {labels.all}
            </button>
          </div>
        </motion.div>
        <Highlights
          courses={courses}
          progress={progress}
          label={labels.courses}
          dir={dir}
        />
        <button type="button" className={styles.scroll} onClick={explore}>
          <span>{labels.scroll}</span>
          <ChevronDown size={18} aria-hidden />
        </button>
        <motion.div
          aria-hidden="true"
          className={styles.meter}
          style={{ scaleX: progress }}
        />
      </motion.div>
    </section>
  );
}
