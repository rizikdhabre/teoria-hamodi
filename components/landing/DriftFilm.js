'use client';

import { useEffect, useRef } from 'react';
import { motion, useTransform } from 'framer-motion';
import styles from './Journey.module.css';

// A single short, silent film with frequent keyframes. Keep at most one
// seek in flight. On slow decoders the newest position always wins.
export default function DriftFilm({ progress, paused, reduced }) {
  const video = useRef(null);
  // Lead the edit with the same angled slash as the last letter.
  const cut = useTransform(progress, [0.157, 0.24], ['-20%', '120%']);
  const y = useTransform(
    progress,
    [0.23, 0.39, 0.66, 0.8],
    ['0%', '8%', '6%', '0%']
  );
  const time = useTransform(
    progress,
    [0.21, 0.36, 0.49, 0.66, 0.79],
    [0, 0.27, 0.51, 0.7, 1]
  );
  const zoom = useTransform(
    progress,
    [0.19, 0.34, 0.47, 0.6, 0.77],
    [1.46, 1.15, 1.005, 1.14, 1.59]
  );

  useEffect(() => {
    const film = video.current;
    if (!film || paused || reduced) return;
    // The first frame may already be decoded before React hydrates.
    if (film.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA)
      film.dataset.decoded = 'true';

    // WebKit can report a decoded timestamp a full frame away from the
    // requested time. Compare frame requests to avoid seeking in a loop.
    let lastFrame = -1;
    let timer;
    function seek() {
      if (!Number.isFinite(film.duration)) return;
      const frame = Math.round(
        time.get() * (Math.round(film.duration * 30) - 1)
      );
      if (lastFrame === frame) return;
      if (film.seeking && timer) return;
      lastFrame = frame;
      clearTimeout(timer);
      timer = setTimeout(() => {
        timer = null;
        seek();
      }, 160);
      film.currentTime = frame / 30;
    }
    film.addEventListener('loadedmetadata', seek);
    film.addEventListener('seeked', seek);
    const unsubscribe = time.on('change', seek);
    seek();
    return () => {
      clearTimeout(timer);
      unsubscribe();
      film.removeEventListener('loadedmetadata', seek);
      film.removeEventListener('seeked', seek);
    };
  }, [paused, reduced, time]);

  return (
    <motion.div className={styles.film} style={{ '--cut': cut }}>
      <motion.video
        className={styles.drift}
        ref={video}
        style={{ scale: zoom, y }}
        muted
        playsInline
        preload="auto"
        onLoadedData={(event) => {
          event.currentTarget.dataset.decoded = 'true';
        }}
        onError={(event) => {
          delete event.currentTarget.dataset.decoded;
        }}
        tabIndex={-1}
      >
        <source
          src="/films/hamodi-drift-mobile.mp4"
          type="video/mp4"
          media="(max-width: 760px) and (prefers-reduced-motion: no-preference)"
        />
        <source
          src="/films/hamodi-drift.mp4"
          type="video/mp4"
          media="(prefers-reduced-motion: no-preference)"
        />
      </motion.video>
    </motion.div>
  );
}
