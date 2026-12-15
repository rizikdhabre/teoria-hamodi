'use client';

import { useEffect, useRef } from 'react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import styles from './Journey.module.css';
import { BASE, LAST, FRONT, PREVIEW, mountFilm, stillUrl } from './driftPlayer';

export default function DriftFilm({ scroll, paused, reduced }) {
  const canvas = useRef(null);
  const rendered = useMotionValue(0);
  const opacity = useTransform(scroll, [0, 0.008], [0, 1]);
  const frame = useTransform(
    scroll,
    [0, 0.028, 0.07, 0.14, 0.23, 1 / 3, 0.44, 0.57, 2 / 3, 0.81, 1],
    [0, 24, 48, 71, 94, FRONT, 165, 235, 298, 349, LAST]
  );
  // Frame the actual pixels on screen, even when loading over a slow link.
  // The car is widest in profile and its nose moves left during the slide.
  const wide = useTransform(
    rendered,
    [0, 42, 74, 120, 174, 240, 298, LAST],
    [1, 1.11, 1.14, 1.18, 1.04, 1.02, 1.06, 1.24]
  );
  const slide = useTransform(
    rendered,
    [0, 42, 74, 120, 174, 240, 298, LAST],
    ['0%', '5%', '6%', '0%', '0%', '6%', '2%', '-8%']
  );
  const offset = useTransform(
    rendered,
    [0, 40, 107, 227, 298, LAST],
    ['0svh', '2svh', '10svh', '10svh', '6svh', '3svh']
  );
  const angles = [
    0,
    24,
    48,
    69,
    91,
    120,
    147,
    182,
    216,
    251,
    280,
    307,
    349,
    LAST,
  ];
  const portrait = useTransform(
    rendered,
    angles,
    [
      1, 0.83, 0.74, 0.83, 1.06, 1.29, 1.06, 0.74, 0.68, 0.68, 0.74, 0.81, 0.98,
      1.04,
    ]
  );
  const pan = useTransform(
    rendered,
    angles,
    [0, 6, 10, 9, 5, 0, 0, 3.6, 6, 6, 3, 1.5, -1, -5].map((x) => x + 'vw')
  );
  useEffect(() => {
    if (reduced || paused) return;
    return mountFilm(canvas.current, frame, rendered);
  }, [frame, paused, reduced, rendered]);

  return (
    <>
      <link
        rel="preload"
        as="image"
        href={BASE + PREVIEW}
        fetchPriority="high"
        media="(prefers-reduced-motion: no-preference)"
      />
      <link
        rel="preload"
        as="image"
        href={stillUrl(FRONT)}
        fetchPriority="high"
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
            '--slide': slide,
            '--offset': offset,
            '--portrait': portrait,
            '--pan': pan,
          }}
        />
      </motion.div>
    </>
  );
}
