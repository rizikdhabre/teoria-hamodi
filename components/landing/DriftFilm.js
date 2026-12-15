'use client';

import { useEffect, useRef } from 'react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import styles from './Journey.module.css';
import { BASE, LAST, mountFilm } from './driftPlayer';

export default function DriftFilm({ scroll, paused, reduced }) {
  const canvas = useRef(null);
  const rendered = useMotionValue(0);
  const opacity = useTransform(scroll, [0, 0.008], [0, 1]);
  const frame = useTransform(
    scroll,
    [0, 0.07, 0.14, 0.23, 1 / 3, 0.44, 0.57, 2 / 3, 0.81],
    [0, 38, 66, 91, 120, 165, 235, 298, LAST]
  );
  // Frame the actual pixels on screen, even when loading over a slow link.
  // The car is widest in profile and its nose moves left during the slide.
  const wide = useTransform(
    rendered,
    [0, 64, 120, 174, 298, LAST],
    [1, 1, 1.18, 1, 1, 1.06]
  );
  const offset = useTransform(
    rendered,
    [0, 40, 107, 227, 298, LAST],
    ['0svh', '2svh', '10svh', '10svh', '6svh', '3svh']
  );
  const angles = [0, 48, 69, 91, 120, 147, 182, 216, 251, 280, 307, LAST];
  const portrait = useTransform(
    rendered,
    angles,
    [1, 0.82, 0.86, 1.07, 1.35, 1.08, 0.75, 0.7, 0.71, 0.79, 0.87, 1.06]
  );
  const pan = useTransform(
    rendered,
    angles,
    [0, 3.6, 3, 1, 1, 4, 3.6, 6.8, 8, 7.2, 5.4, 2].map((x) => x + 'vw')
  );
  useEffect(() => {
    if (reduced || paused) return;
    return mountFilm(canvas.current, frame, rendered);
  }, [frame, paused, reduced, rendered]);

  return (
    <>
      <link
        rel="preload"
        as="fetch"
        crossOrigin="anonymous"
        href={BASE + 'track-0.bin'}
        fetchPriority="high"
        media="(prefers-reduced-motion: no-preference)"
      />
      <link
        rel="preload"
        as="image"
        href={BASE + 'keyframes.webp'}
        media="(prefers-reduced-motion: no-preference)"
      />
      <motion.div className={styles.film} style={{ opacity }}>
        <motion.canvas
          width={1920}
          height={1080}
          className={`${styles.art} ${styles.drift}`}
          ref={canvas}
          style={{
            '--wide': wide,
            '--offset': offset,
            '--portrait': portrait,
            '--pan': pan,
          }}
        />
      </motion.div>
    </>
  );
}
