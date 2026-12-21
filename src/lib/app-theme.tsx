import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export const THEMES = [
  { id: "ungu", name: "Ungu (bawaan)" },
  { id: "sweet", name: "Sweet" },
  { id: "segar", name: "Segar" },
  { id: "adem", name: "Adem" },
  { id: "berani", name: "Berani" },
  { id: "ceria", name: "Ceria" },
  { id: "mister-hitam", name: "Mister Hitam" },
] as const;
export type AppTheme = (typeof THEMES)[number]["id"];
export const THEME_STORAGE_KEY = "pelajaranku:theme";
export function normalizeTheme(value: string | null): AppTheme {
  return THEMES.find((theme) => theme.id === value)?.id ?? "ungu";
}

// Runs in the document head before the first paint, not during React rendering.
export const THEME_INIT_SCRIPT = `(()=>{let t='ungu';try{const v=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(${JSON.stringify(THEMES.map((theme) => theme.id))}.includes(v))t=v}catch{}const h=document.documentElement;h.dataset.theme=t;h.classList.toggle('dark',t==='mister-hitam')})()`;

const ThemeContext = createContext<{ theme: AppTheme; setTheme: (theme: AppTheme) => void }>({ theme: "ungu", setTheme: () => {} });

function applyTheme(theme: AppTheme) {
  document.documentElement.dataset["theme"] = theme;
  document.documentElement.classList.toggle("dark", theme === "mister-hitam");
  const color = getComputedStyle(document.documentElement).getPropertyValue("--primary").trim();
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", color);
}

export function AppThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<AppTheme>("ungu");
  useEffect(() => {
    const initial = normalizeTheme(document.documentElement.dataset["theme"] ?? null);
    setThemeState(initial);
    applyTheme(initial);
    const onStorage = (event: StorageEvent) => {
      if (event.key !== THEME_STORAGE_KEY && event.key !== null) return;
      const next = normalizeTheme(event.newValue);
      applyTheme(next);
      setThemeState(next);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  const setTheme = (next: AppTheme) => {
    applyTheme(next);
    setThemeState(next);
    try { localStorage.setItem(THEME_STORAGE_KEY, next); } catch { /* Still usable when storage is unavailable. */ }
  };
  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>;
}

export const useAppTheme = () => useContext(ThemeContext);