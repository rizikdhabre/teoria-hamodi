'use client';

import Image from 'next/image';
import { motion, useSpring, useTransform } from 'framer-motion';
import useReel from './useReel';
import { ArrowLeft, ArrowRight, ChevronDown, LayoutGrid } from 'lucide-react';
import { PiCarProfile, PiMotorcycle, PiBoat } from 'react-icons/pi';
import { useLanguage } from '@/app/context/LanguageContext';
import { copy } from './copy';
import layout from './Landing.module.css';
import styles from './Journey.module.css';

const shots = [
  { name: 'road', icon: PiCarProfile },
  { name: 'ride', icon: PiMotorcycle },
  { name: 'sea', icon: PiBoat },
];

function Shot({ index, progress, visible, active }) {
  const { name } = shots[index];
  const center = index / (shots.length - 1);
  const scale = useTransform(progress, (value) => {
    const distance = Math.abs(value - center);
    return 1 + Math.max(0, Math.min(distance, 0.5 - distance)) * 0.48;
  });

  return (
    <div
      className={styles.shot}
      data-shot={name}
      data-visible={visible}
      data-active={active}
    >
      <motion.div className={styles.camera} style={{ scale }}>
        <Image
          src={`/images/journey-${name}.webp`}
          alt=""
          fill
          priority
          unoptimized
        />
      </motion.div>
    </div>
  );
}

export default function Journey({ courses, onStart, loading }) {
  const { lang, dir } = useLanguage();
  const labels = copy[lang];
  const { index, select, track, stage, scrollYProgress, paused, running } =
    useReel(shots.length);
  const progress = useSpring(scrollYProgress, {
    stiffness: 210,
    damping: 28,
    restDelta: 0.0001,
    skipInitialAnimation: true,
  });
  const meter = useTransform(progress, [0, 1], [0.08, 1]);

  function goToCourses() {
    const destination = document.getElementById('courses');
    destination.focus({ preventScroll: true });
    const reduce = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    destination.scrollIntoView({
      behavior: paused || reduce ? 'instant' : 'smooth',
    });
  }

  const [firstLine, lastLine, description] = labels.scenes[index];
  const Icon = shots[index].icon;
  const Arrow = dir === 'rtl' ? ArrowLeft : ArrowRight;
  const selected = courses[index];

  return (
    <section
      ref={track}
      className={styles.track}
      id="journey"
      style={{ '--steps': shots.length - 1 }}
    >
      {shots.map(({ name }, i) => (
        <span
          key={name}
          aria-hidden="true"
          className={layout.stop}
          style={{ '--step': i }}
        />
      ))}
      <div ref={stage} className={styles.stage} data-running={running}>
        <div className={styles.film} aria-hidden="true">
          {shots.map((shot, i) => (
            <Shot
              key={shot.name}
              index={i}
              progress={progress}
              visible={i <= index}
              active={i === index}
            />
          ))}
        </div>
        <div className={styles.copy}>
          <div aria-live={paused ? 'polite' : 'off'} aria-atomic="true">
            <div key={index} className={styles.caption}>
              <div className={styles.eyebrow}>
                <Icon size={21} strokeWidth={1.8} aria-hidden />
                <span>{selected.title}</span>
              </div>
              <h1>
                <span>
                  <b>{firstLine}</b>
                </span>{' '}
                <span>
                  <b>
                    {lastLine}
                    <i aria-hidden>.</i>
                  </b>
                </span>
              </h1>
              <p>{description}</p>
            </div>
          </div>
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.primary}
              disabled={loading}
              onClick={() => onStart(selected)}
            >
              {labels.start} <Arrow size={21} aria-hidden />
            </button>
            <button
              type="button"
              className={styles.secondary}
              onClick={goToCourses}
            >
              <LayoutGrid size={18} strokeWidth={1.8} aria-hidden />
              {labels.all}
            </button>
          </div>
        </div>

        <div className={styles.console}>
          <div className={styles.counter} dir="ltr" aria-hidden="true">
            <strong key={index}>0{index + 1}</strong>
            <div className={styles.ticks}>
              <motion.div style={{ scaleX: meter }} />
            </div>
            <span>0{shots.length}</span>
          </div>
          <button
            type="button"
            className={styles.scroll}
            onClick={() =>
              index === shots.length - 1 ? goToCourses() : select(index + 1)
            }
          >
            <span>
              {index === shots.length - 1 ? labels.all : labels.scroll}
            </span>
            <ChevronDown size={19} aria-hidden />
          </button>
          <div className={styles.reel}>
            {shots.map(({ name }, i) => (
              <button
                key={name}
                type="button"
                aria-label={courses[i].title}
                aria-pressed={i === index}
                onClick={() => select(i)}
              >
                <Image
                  src={`/images/journey-${name}.webp`}
                  alt=""
                  fill
                  unoptimized
                />
                {i === index && (
                  <span
                    className={styles.elapsed}
                    aria-hidden="true"
                    onAnimationEnd={() => select(index + 1)}
                  />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
