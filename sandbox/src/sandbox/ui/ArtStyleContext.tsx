import React, { createContext, useCallback, useContext, useState } from 'react';

export type PartArtStyle = 'studio' | 'realistic';

const ART_STYLE_STORAGE_KEY = 'robosa_sandbox_art_style_v1';

function readInitialArtStyle(): PartArtStyle {
  if (typeof window === 'undefined') return 'studio';
  try {
    return window.localStorage.getItem(ART_STYLE_STORAGE_KEY) === 'realistic'
      ? 'realistic'
      : 'studio';
  } catch {
    return 'studio';
  }
}

interface ArtStyleContextValue {
  artStyle: PartArtStyle;
  setArtStyle: (next: PartArtStyle) => void;
  toggleArtStyle: () => void;
}

const ArtStyleContext = createContext<ArtStyleContextValue>({
  artStyle: 'studio',
  setArtStyle: () => {},
  toggleArtStyle: () => {},
});

export const ArtStyleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [artStyle, setArtStyleState] = useState<PartArtStyle>(() => readInitialArtStyle());

  const setArtStyle = useCallback((next: PartArtStyle) => {
    setArtStyleState(next);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(ART_STYLE_STORAGE_KEY, next);
      } catch {
        // Ignore storage errors
      }
    }
  }, []);

  const toggleArtStyle = useCallback(() => {
    setArtStyleState((prev) => {
      const next: PartArtStyle = prev === 'studio' ? 'realistic' : 'studio';
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(ART_STYLE_STORAGE_KEY, next);
        } catch {
          // Ignore storage errors
        }
      }
      return next;
    });
  }, []);

  return (
    <ArtStyleContext.Provider value={{ artStyle, setArtStyle, toggleArtStyle }}>
      {children}
    </ArtStyleContext.Provider>
  );
};

export function usePartArtStyle(): ArtStyleContextValue {
  return useContext(ArtStyleContext);
}
