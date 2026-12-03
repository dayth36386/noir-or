export type Theme = "dark" | "light";

const KEY = "theme";
const listeners = new Set<() => void>();

/** Runs in <head> before first paint so the page never flashes the wrong theme. Dark unless the reader chose light. */
export const THEME_BOOT = `try{var t=localStorage.getItem("${KEY}");document.documentElement.dataset.theme=t==="light"?"light":"dark"}catch(e){document.documentElement.dataset.theme="dark"}`;

let current: Theme | null = null;
const read = (): Theme => {
  // first read picks up what the boot script decided; after that this module is the source of truth
  current ??=
    document.documentElement.dataset.theme === "light" ? "light" : "dark";
  return current;
};

/** Writes the current theme onto <html>. */
export const applyTheme = () => {
  document.documentElement.dataset.theme = read();
};

export const themeStore = {
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
  get: read,
  getServer: (): Theme => "dark",
  set(theme: Theme) {
    current = theme;
    applyTheme();
    try {
      localStorage.setItem(KEY, theme);
    } catch {
      // private mode: the choice lasts for this visit only
    }
    listeners.forEach((f) => f());
  },
};
