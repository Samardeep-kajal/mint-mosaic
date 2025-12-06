import { create } from "zustand";
import { ThemeMode } from "../types/theme";
import { lightTheme, darkTheme } from "../constants/theme";
import { storage } from "../utils/storage";

interface ThemeStore {
  mode: ThemeMode;
  theme: typeof lightTheme;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
  initializeTheme: () => Promise<void>;
}

export const useThemeStore = create<ThemeStore>((set, get) => ({
  mode: "light",
  theme: lightTheme,

  toggleTheme: async () => {
    const newMode = get().mode === "light" ? "dark" : "light";
    const newTheme = newMode === "light" ? lightTheme : darkTheme;
    set({ mode: newMode, theme: newTheme });
    await storage.theme.set(newMode);
  },

  setTheme: async (mode: ThemeMode) => {
    const newTheme = mode === "light" ? lightTheme : darkTheme;
    set({ mode, theme: newTheme });
    await storage.theme.set(mode);
  },

  initializeTheme: async () => {
    const savedMode = (await storage.theme.get()) as ThemeMode | null;
    if (savedMode) {
      const theme = savedMode === "light" ? lightTheme : darkTheme;
      set({ mode: savedMode, theme });
    }
  },
}));
