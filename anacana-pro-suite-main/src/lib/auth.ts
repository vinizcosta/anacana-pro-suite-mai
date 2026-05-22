import { create } from "zustand";
import { persist } from "zustand/middleware";

const VALID_USER = "anacanessostore";
const VALID_PASS = "canessosucesso321";

type AuthState = {
  isAuthenticated: boolean;
  username: string | null;
  password: string;
  theme: "light" | "dark";
  login: (u: string, p: string) => boolean;
  logout: () => void;
  changePassword: (oldP: string, newP: string) => boolean;
  toggleTheme: () => void;
};

export const useAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      username: null,
      password: VALID_PASS,
      theme: "dark",
      login: (u, p) => {
        if (u === VALID_USER && p === get().password) {
          set({ isAuthenticated: true, username: u });
          return true;
        }
        return false;
      },
      logout: () => set({ isAuthenticated: false, username: null }),
      changePassword: (oldP, newP) => {
        if (oldP === get().password) {
          set({ password: newP });
          return true;
        }
        return false;
      },
      toggleTheme: () => {
        const next = get().theme === "dark" ? "light" : "dark";
        set({ theme: next });
        if (typeof document !== "undefined") {
          document.documentElement.classList.toggle("dark", next === "dark");
        }
      },
    }),
    {
      name: "anacanesso-auth",
      onRehydrateStorage: () => (state) => {
        if (typeof document !== "undefined" && state) {
          document.documentElement.classList.toggle("dark", state.theme === "dark");
        }
      },
    }
  )
);
