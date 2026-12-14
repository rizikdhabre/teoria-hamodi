'use client';

import { useEffect, useRef, useState } from 'react';
import { useInView, useMotionValueEvent, useScroll } from 'framer-motion';
import { usePlayback } from './Playback';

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

  useEffect(() => {
    const update = () => setHidden(document.hidden);
    update();
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);

  useMotionValueEvent(scrollYProgress, 'change', (value) => {
    const stop = Math.round(value * (count - 1));
    if (stop !== lastStop.current) {
      lastStop.current = stop;
      setIndex(stop);
    }
  });

  function select(next) {
    setIndex((next + count) % count);
  }

  const running = visible && !hidden && !paused;
  return { index, select, stage, track, scrollYProgress, paused, running };
}
