'use client';

import {
  createContext,
  useContext,
  useState,
  useSyncExternalStore,
} from 'react';

// Keep the visitor's choice while navigating between the three public pages.
const Playback = createContext(null);
const preference = '(prefers-reduced-motion: reduce)';

function subscribe(callback) {
  const query = window.matchMedia(preference);
  query.addEventListener('change', callback);
  return () => query.removeEventListener('change', callback);
}

export function PlaybackProvider({ children }) {
  const [choice, setChoice] = useState(null);
  const reduced = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(preference).matches,
    () => false
  );
  // A visitor who prefers less motion can still request it with Play.
  const playback = [choice ?? reduced, setChoice, choice !== null];
  return <Playback.Provider value={playback}>{children}</Playback.Provider>;
}

export function usePlayback() {
  return useContext(Playback);
}
