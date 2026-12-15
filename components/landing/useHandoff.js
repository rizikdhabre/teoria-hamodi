'use client';

import { useScroll, useSpring, useTransform } from 'framer-motion';

// The two sticky sections share one viewport. Follow that same interval
// from opposite ends so both frames stay on the same rail in reverse too.
export default function useHandoff(track, incoming, compact = false) {
  // The static cover is only one viewport tall. Switching offsets when
  // Play expands it also remeasures the handoff before the next swipe.
  const { scrollYProgress } = useScroll({
    target: track,
    offset: incoming
      ? ['start end', 'start start']
      : compact
        ? ['start start', 'end start']
        : ['end 200%', 'end end'],
  });
  const progress = useSpring(scrollYProgress, {
    stiffness: 135,
    damping: 24,
    restDelta: 0.0001,
    skipInitialAnimation: true,
  });
  const travel = useTransform(
    progress,
    [0, 0.12, 0.83, 1],
    incoming ? [1, 0.9, 0.095, 0] : [0, -0.1, -0.905, -1]
  );
  const scale = useTransform(
    progress,
    [0, 0.25, 0.74, 1],
    incoming ? [0.875, 0.875, 0.94, 1] : [1, 0.94, 0.875, 0.875]
  );
  const radius = useTransform(
    progress,
    [0, 0.24, 0.76, 1],
    incoming ? [28, 28, 28, 0] : [0, 28, 28, 28]
  );
  // Counter the incoming section's natural vertical motion before it pins.
  const lift = useTransform(
    scrollYProgress,
    [0, 1],
    incoming ? [-100, 0] : [0, 0]
  );
  return {
    '--travel': travel,
    '--frame-scale': scale,
    '--rounding': radius,
    '--lift': lift,
  };
}
