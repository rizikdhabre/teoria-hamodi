'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useTranslationStrings } from '@/app/context/TranslationContext';
import { useLandingText } from './copy';
import useReel from './useReel';
import layout from './Landing.module.css';
import styles from './CourseShowcase.module.css';

const number = (n) => String(n).padStart(2, '0');

export default function CourseShowcase({
  courses,
  title,
  intro,
  start,
  dir,
  onStart,
  loading,
}) {
  const { track, stage, index, select, running, paused } = useReel(
    courses.length
  );
  const translate = useTranslationStrings(['הקורס הבא', 'הקורס הקודם']);
  const t = useLandingText(translate);
  const selected = courses[index];
  const Arrow = dir === 'rtl' ? ArrowLeft : ArrowRight;
  const Next = dir === 'rtl' ? ChevronLeft : ChevronRight;
  const Prev = dir === 'rtl' ? ChevronRight : ChevronLeft;
  const origin = useRef(null);

  // The screen opens from a letterbox as it enters the viewport.
  const { scrollYProgress } = useScroll({
    target: track,
    offset: ['start end', 'start start'],
  });
  const clipPath = useTransform(
    scrollYProgress,
    [0, 0.95],
    ['inset(0% 15% 22% 15% round 36px)', 'inset(0% 0% 0% 0% round 0px)']
  );

  return (
    <section
      id="courses"
      className={styles.track}
      ref={track}
      tabIndex={-1}
      aria-label={title}
      style={{ '--steps': courses.length - 1 }}
    >
      {courses.map((course, i) => (
        <span
          key={course.id}
          id={course.id}
          aria-hidden="true"
          className={layout.stop}
          style={{ '--step': i }}
        />
      ))}
      <motion.div
        className={styles.stage}
        ref={stage}
        data-running={running}
        style={{ clipPath }}
        onTouchStart={(e) => {
          origin.current = e.touches[0];
        }}
        onTouchEnd={(e) => {
          if (!origin.current) return;
          const dx = e.changedTouches[0].clientX - origin.current.clientX;
          const dy = e.changedTouches[0].clientY - origin.current.clientY;
          if (Math.abs(dx) > Math.max(55, Math.abs(dy) * 1.7)) {
            select(index + Math.sign(dx) * (dir === 'rtl' ? 1 : -1));
          }
          origin.current = null;
        }}
      >
        <div className={styles.cinema} aria-hidden="true">
          {courses.map((course, i) => (
            <div
              key={course.id}
              className={styles.scene}
              data-active={i === index}
              data-vehicle={course.id}
            >
              <Image
                unoptimized
                src={course.image}
                fill
                alt=""
                priority={i === 0}
              />
            </div>
          ))}
        </div>
        <div className={styles.heading}>
          <div>
            <h2>{title}</h2>
            <p>{intro}</p>
          </div>
          <div className={styles.count} dir="ltr" aria-hidden="true">
            <strong key={index}>{number(index + 1)}</strong>
            <i />
            {number(courses.length)}
          </div>
        </div>
        <div className={styles.feature}>
          <div
            className={styles.caption}
            key={selected.id}
            aria-live={paused ? 'polite' : 'off'}
          >
            <div className={styles.category}>{selected.group}</div>
            <h3>
              {selected.title}
              <em aria-hidden>.</em>
            </h3>
          </div>
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.start}
              disabled={loading}
              onClick={() => onStart(selected)}
              aria-label={start + ' · ' + selected.title}
            >
              {start} <Arrow size={21} aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => select(index - 1)}
              aria-label={t('הקורס הקודם')}
            >
              <Prev size={22} aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => select(index + 1)}
              aria-label={t('הקורס הבא')}
            >
              <Next size={22} aria-hidden />
            </button>
          </div>
        </div>

        <div className={styles.strip} role="group" aria-label={title}>
          {courses.map((course, i) => (
            <button
              key={course.id}
              type="button"
              aria-label={course.title}
              aria-pressed={index === i}
              onClick={() => select(i)}
            >
              <Image unoptimized src={course.image} fill alt="" />
              <span>{course.title}</span>
              {i === index && (
                <i
                  className={styles.timer}
                  aria-hidden
                  onAnimationEnd={() => select(index + 1)}
                />
              )}
            </button>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
