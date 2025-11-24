// src/theme/ThemeProvider.tsx
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { api } from '@/lib/api';

type ThemeMode = 'light' | 'dark';
interface ThemeShape {
  mode?: ThemeMode;
  primaryColor?: string;
  [k: string]: any;
}

type ThemeContextValue = {
  theme: ThemeMode;
  setThemeMode: (m: ThemeMode) => void;
  toggle: () => void;
  remoteConfig: ThemeShape | null;
  saveTheme: (cfg?: Partial<ThemeShape>) => Promise<void>;
  loading: boolean;
};

const KEY = 'lovable_theme';
const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const s = localStorage.getItem(KEY);
      if (s) {
        const parsed = JSON.parse(s);
        return (parsed.mode as ThemeMode) || 'light';
      }
    } catch {}
    return 'light';
  });

  const [remoteConfig, setRemoteConfig] = useState<ThemeShape | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // set data-theme attribute for CSS
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    // persist minimal shape
    try {
      localStorage.setItem(KEY, JSON.stringify({ mode: theme }));
    } catch {}
  }, [theme]);

  // load remote config on mount (if backend endpoint present)
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const cfg = await api.getTheme();
        if (!mounted) return;
        if (cfg) {
          setRemoteConfig(cfg);
          // if remote has mode, adopt it (optional: prefer local)
          if ((cfg as any).mode) {
            setTheme((cfg as any).mode as ThemeMode);
          }
        }
      } catch (err) {
        // backend may not implement /api/theme — ignore silently
        // console.warn('getTheme failed', err);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const setThemeMode = (m: ThemeMode) => setTheme(m);
  const toggle = () => setTheme((t) => (t === 'light' ? 'dark' : 'light'));

  const saveTheme = async (cfg?: Partial<ThemeShape>) => {
    // merge with remote config
    const payload = { ...(remoteConfig || {}), ...(cfg || {}), mode: cfg?.mode || theme };
    try {
      await api.updateTheme(payload);
      setRemoteConfig(payload);
      // persist locally as well
      try { localStorage.setItem(KEY, JSON.stringify(payload)); } catch {}
    } catch (err) {
      // bubble up if needed or swallow
      console.error('saveTheme failed', err);
      throw err;
    }
  };

  const value: ThemeContextValue = {
    theme,
    setThemeMode,
    toggle,
    remoteConfig,
    saveTheme,
    loading,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
