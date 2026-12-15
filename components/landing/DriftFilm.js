'use client';

import { useEffect, useRef } from 'react';
import { motion, useTransform } from 'framer-motion';
import styles from './Journey.module.css';

// The full drift fits in one small contact sheet (one frame in four).
// Load detail around the playhead independently of video playback or seeking.
const BASE = '/films/turn/';
const QUICK = BASE + 'quick.webp';
const LAST = 188;
const PER_SHEET = 9;

function mountFilm(canvas, frame) {
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;
  const sheets = new Map();
  const failed = new Set();
  let disposed = false;
  let position = Math.round(frame.get());
  let direction = 1;
  let lastImage;
  let lastTile;

  function paint() {
    if (disposed) return;
    const detail = sheets.get(Math.floor(position / PER_SHEET));
    const sharp = !!detail?.naturalWidth && detail.complete;
    const image = sharp ? detail : quick;
    if (!image.complete || !image.naturalWidth) return;
    const tile = sharp ? position % PER_SHEET : Math.round(position / 4);
    if (image === lastImage && tile === lastTile) return;
    const columns = sharp ? 3 : 8;
    const width = image.naturalWidth / columns;
    const height = image.naturalHeight / (sharp ? 3 : 6);
    ctx.drawImage(
      image,
      (tile % columns) * width,
      Math.floor(tile / columns) * height,
      width,
      height,
      0,
      0,
      canvas.width,
      canvas.height
    );
    lastImage = image;
    lastTile = tile;
    if (!canvas.dataset.decoded) canvas.dataset.decoded = 'true';
  }

  function loadSheet(id) {
    if (id < 0 || id * PER_SHEET > LAST || sheets.has(id) || failed.has(id))
      return;
    const image = new Image();
    sheets.set(id, image);
    image.onload = paint;
    image.onerror = () => failed.add(id);
    image.src = BASE + 'high-' + String(id + 1).padStart(2, '0') + '.webp';
  }

  function move(value) {
    const next = Math.round(value);
    if (next !== position) direction = Math.sign(next - position);
    position = next;
    const page = Math.floor(position / PER_SHEET);
    // Retain at most three detail sheets, even after multiple round trips.
    for (const [id, image] of sheets) {
      if (Math.abs(page - id) > 1) {
        image.onload = image.onerror = null;
        sheets.delete(id);
      }
    }
    loadSheet(page);
    loadSheet(page + direction);
    paint();
  }

  const quick = new Image();
  quick.fetchPriority = 'high';
  quick.onload = paint;
  quick.src = QUICK;
  move(position);
  const unsubscribe = frame.on('change', move);
  return () => {
    disposed = true;
    unsubscribe();
    quick.onload = null;
    for (const image of sheets.values()) image.onload = image.onerror = null;
  };
}

export default function DriftFilm({ progress, scroll, paused, reduced }) {
  const canvas = useRef(null);
  // Reveal on the finger movement itself. Only the camera trails the swipe.
  const cut = useTransform(scroll, [0, 0.044], ['-20%', '120%']);
  const x = useTransform(
    progress,
    [0, 0.13, 0.29, 0.46, 0.59, 0.74],
    ['0%', '2%', '6%', '0%', '-4%', '0%']
  );
  const y = useTransform(
    progress,
    [0, 0.17, 0.4, 0.66, 0.8],
    ['0%', '3%', '8%', '6%', '0%']
  );
  const frame = useTransform(
    progress,
    [0, 0.05, 0.14, 1 / 3, 0.48, 0.56, 2 / 3, 0.78],
    [0, 24, 43, 65, 89, 111, 134, LAST]
  );
  const zoom = useTransform(
    progress,
    [0, 0.08, 0.2, 0.33, 0.46, 0.6, 0.77],
    [1.36, 1.2, 1.12, 1.27, 1.01, 1.1, 1.59]
  );
  useEffect(() => {
    if (reduced || paused) return;
    return mountFilm(canvas.current, frame);
  }, [frame, paused, reduced]);

  return (
    <>
      <link
        rel="preload"
        as="image"
        href={QUICK}
        media="(prefers-reduced-motion: no-preference)"
      />
      <motion.div className={styles.film} style={{ '--cut': cut }}>
        <motion.canvas
          width={960}
          height={540}
          className={styles.drift}
          ref={canvas}
          style={{ scale: zoom, x, y }}
        />
      </motion.div>
    </>
  );
}
