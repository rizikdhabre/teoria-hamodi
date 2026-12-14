'use client';

import { createContext, useContext, useState } from 'react';

// Keep the visitor's choice while navigating between the three public pages.
const Playback = createContext(null);

export function PlaybackProvider({ children }) {
  const state = useState(false);
  return <Playback.Provider value={state}>{children}</Playback.Provider>;
}

export function usePlayback() {
  return useContext(Playback);
}
