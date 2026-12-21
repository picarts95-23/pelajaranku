import { test, expect } from "bun:test";
import { normalizeTheme, THEMES, THEME_INIT_SCRIPT, THEME_STORAGE_KEY } from "./app-theme.tsx";

test("Ungu is the default for missing or invalid device preferences", () => {
  expect(normalizeTheme(null)).toBe("ungu");
  expect(normalizeTheme("invalid")).toBe("ungu");
  expect(normalizeTheme("<script>" )).toBe("ungu");
});

test("all seven stored themes restore before paint, including dark mode", () => {
  for (const theme of THEMES) {
    expect(normalizeTheme(theme.id)).toBe(theme.id);
    const html = { dataset: { theme: "" }, classList: { toggle: (_name, enabled) => { dark = enabled; } } };
    let dark = false;
    const storage = { getItem: (key) => key === THEME_STORAGE_KEY ? theme.id : null };
    new Function("localStorage", "document", THEME_INIT_SCRIPT)(storage, { documentElement: html });
    expect(html.dataset.theme).toBe(theme.id);
    expect(dark).toBe(theme.id === "mister-hitam");
  }
  expect(THEMES).toHaveLength(7);
});

test("blocked device storage still displays the default theme", () => {
  const html = { dataset: { theme: "" }, classList: { toggle: () => {} } };
  const storage = { getItem: () => { throw new Error("blocked"); } };
  new Function("localStorage", "document", THEME_INIT_SCRIPT)(storage, { documentElement: html });
  expect(html.dataset.theme).toBe("ungu");
});