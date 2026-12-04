import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Place } from './data/places';
import { placeRepository } from './lib/repository';
import { isStringArray, readStored, writeStored } from './lib/storage';
type Theme = 'light' | 'dark';
interface AppState { places: Place[]; loading: boolean; error: boolean; retry: () => void; favorites: string[]; toggleFavorite: (id: string) => void; theme: Theme; toggleTheme: () => void; storageError: boolean }
const Context = createContext<AppState | null>(null);
export function AppProvider({ children }: { children: ReactNode }) {
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(true), [error, setError] = useState(false), [attempt, setAttempt] = useState(0);
  const [favorites, setFavorites] = useState(() => readStored('borabc:favorites', [], isStringArray));
  const [theme, setTheme] = useState<Theme>(() => readStored('borabc:theme', 'light' as Theme, (v): v is Theme => v === 'light' || v === 'dark'));
  const [storageError, setStorageError] = useState(false);
  useEffect(() => {
    const controller = new AbortController(); setLoading(true); setError(false);
    placeRepository.list(controller.signal).then(data => { if (!controller.signal.aborted) setPlaces(data); })
      .catch(() => { if (!controller.signal.aborted) setError(true); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [attempt]);
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  function toggleFavorite(id: string) {
    const next = favorites.includes(id) ? favorites.filter(x => x !== id) : [...favorites, id];
    setFavorites(next); setStorageError(!writeStored('borabc:favorites', next));
  }
  function toggleTheme() { const next = theme === 'light' ? 'dark' : 'light'; setTheme(next); setStorageError(!writeStored('borabc:theme', next)); }
  return <Context.Provider value={{ places, loading, error, retry: () => setAttempt(x => x + 1), favorites, toggleFavorite, theme, toggleTheme, storageError }}>{children}</Context.Provider>;
}
export function useApp() { const context = useContext(Context); if (!context) throw new Error('AppProvider ausente'); return context; }
