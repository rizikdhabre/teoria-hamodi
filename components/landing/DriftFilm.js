'use client';

import { useEffect, useRef } from 'react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import styles from './Journey.module.css';

const BASE = '/films/m4/';
const WIDTH = 1920;
const HEIGHT = 1080;
const LAST = 143;
const PER_SHEET = 4;
const GUIDE_STEP = 4;
const GUIDE_TILES = 12;
// Opening pose, short swipe and both native scroll stops, in tile order.
const POSES = [0, 31, 45, 112];

// Keep a sparse version of the whole turn for quick swipes. Only fetch
// full-resolution frames at the playhead and one sheet ahead of it.
function mountFilm(canvas, frame, rendered) {
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;
  const guides = [];
  const poses = new Image();
  const detail = new Map();
  const failed = new Set();
  let disposed = false;
  let pending = false;
  let position = Math.round(frame.get());
  let direction = 1;
  let lastImage;
  let lastTile;

  function paint(image, tile, columns, rows, index) {
    if (!image || (lastImage === image && lastTile === tile)) return;
    const w = image.naturalWidth / columns;
    const h = image.naturalHeight / rows;
    ctx.drawImage(
      image,
      (tile % columns) * w,
      Math.floor(tile / columns) * h,
      w,
      h,
      0,
      0,
      WIDTH,
      HEIGHT
    );
    lastImage = image;
    lastTile = tile;
    rendered.set(index);
    if (!canvas.dataset.decoded) canvas.dataset.decoded = 'true';
  }

  async function loadDetail(id) {
    if (pending || detail.has(id) || failed.has(id)) return;
    pending = true;
    const image = new Image();
    image.src = BASE + 'frame-' + id + '.webp';
    try {
      await image.decode();
      if (!disposed) detail.set(id, image);
    } catch {
      failed.add(id);
    }
    pending = false;
    // A flick may have crossed many sheets while this one decoded.
    if (!disposed) update();
  }

  function update() {
    const id = Math.floor(position / PER_SHEET);
    const next = id + direction;
    const pose = POSES.indexOf(position);
    for (const key of detail.keys()) {
      if (key !== id && key !== next) detail.delete(key);
    }
    if (pose !== -1 && poses.complete && poses.naturalWidth) {
      paint(poses, pose, 2, 2, position);
      return;
    } else if (detail.has(id)) {
      paint(detail.get(id), position % PER_SHEET, 2, 2, position);
    } else {
      const sample = Math.floor(position / GUIDE_STEP);
      const page = Math.floor(sample / GUIDE_TILES);
      paint(guides[page], sample % GUIDE_TILES, 3, 4, sample * GUIDE_STEP);
    }
    if (position === 0) return;
    if (!detail.has(id) && !failed.has(id)) loadDetail(id);
    else if (next >= 0 && next * PER_SHEET <= LAST) loadDetail(next);
  }

  poses.onload = update;
  poses.src = BASE + 'stops.webp';
  for (let id = 0; id * GUIDE_STEP * GUIDE_TILES <= LAST; id++) {
    const image = new Image();
    image.fetchPriority = id === 0 ? 'high' : 'low';
    image.onload = () => {
      if (disposed) return;
      guides[id] = image;
      update();
    };
    image.src = BASE + 'guide-' + id + '.webp';
  }
  update();
  const unsubscribe = frame.on('change', (value) => {
    const next = Math.round(value);
    if (next === position) return;
    direction = Math.sign(next - position);
    position = next;
    update();
  });
  return () => {
    disposed = true;
    poses.onload = null;
    unsubscribe();
    detail.clear();
    guides.length = 0;
  };
}

export default function DriftFilm({ progress, scroll, paused, reduced }) {
  const canvas = useRef(null);
  const rendered = useMotionValue(0);
  const opacity = useTransform(scroll, [0, 0.008], [0, 1]);
  const frame = useTransform(
    progress,
    [0, 0.04, 0.15, 1 / 3, 0.48, 0.57, 2 / 3, 0.79],
    [0, 18, 32, 45, 63, 84, 112, LAST]
  );
  // Frame the actual pixels on screen, even when loading over a slow link.
  // The car is widest in profile and its nose moves left during the slide.
  const wide = useTransform(
    rendered,
    [0, 24, 45, 65, 112, LAST],
    [1, 1, 1.18, 1, 1, 1.06]
  );
  const offset = useTransform(
    rendered,
    [0, 15, 40, 85, 112, LAST],
    ['0svh', '2svh', '10svh', '10svh', '6svh', '3svh']
  );
  const angles = [0, 18, 26, 34, 45, 55, 68, 81, 94, 105, 115, LAST];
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
        as="image"
        href={BASE + 'guide-0.webp'}
        fetchPriority="high"
        media="(prefers-reduced-motion: no-preference)"
      />
      <link
        rel="preload"
        as="image"
        href={BASE + 'stops.webp'}
        media="(prefers-reduced-motion: no-preference)"
      />
      <motion.div className={styles.film} style={{ opacity }}>
        <motion.canvas
          width={WIDTH}
          height={HEIGHT}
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
