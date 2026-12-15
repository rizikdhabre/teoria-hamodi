'use client';

import { useEffect, useRef, useState } from 'react';
import { useInView, useMotionValueEvent, useScroll } from 'framer-motion';
import { usePlayback } from './Playback';

// The longer wipe lasts 860 ms. Leave the finished scene readable for ~650 ms.
const SCENE_INTERVAL_MS = 1500;

// A pinned scene can be driven by the scroll position, the selector or its
// own progress bar. Autoplay never moves the document or takes focus.
export default function useReel(count) {
  const track = useRef(null);
  const stage = useRef(null);
  const [index, setIndex] = useState(0);
  const [paused] = usePlayback();
  const visible = useInView(stage, { amount: 0.55 });
  const [hidden, setHidden] = useState(false);
  const { scrollYProgress } = useScroll({
    target: track,
    offset: ['start start', 'end end'],
  });
  const lastStop = useRef(0);
  const lastChange = useRef(-Infinity);
  const pending = useRef(null);
  const running = visible && !hidden && !paused;

  useEffect(() => {
    const update = () => setHidden(document.hidden);
    update();
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);

  useEffect(() => {
    return () => clearTimeout(pending.current);
  }, [running]);

  // Explicit choices take priority over any flick still settling.
  function select(next) {
    clearTimeout(pending.current);
    const target = (next + count) % count;
    if (target === index) return;
    lastChange.current = performance.now();
    setIndex(target);
  }

  useMotionValueEvent(scrollYProgress, 'change', (value) => {
    const position = value * (count - 1);
    // Give the midpoint a little tolerance for finger jitter and bounce.
    if (Math.abs(position - lastStop.current) < 0.56) return;
    const stop = Math.round(position);
    lastStop.current = stop;

    // Keep only the latest destination. A swipe back cancels a pending change.
    clearTimeout(pending.current);
    if (stop === index) return;
    const wait = SCENE_INTERVAL_MS - (performance.now() - lastChange.current);
    if (running && wait > 0) {
      pending.current = setTimeout(() => select(stop), wait);
    } else {
      select(stop);
    }
  });

  return { index, select, stage, track, scrollYProgress, paused, running };
}
