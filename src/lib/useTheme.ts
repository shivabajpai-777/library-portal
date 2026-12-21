import { useEffect, useState } from "react";

function readSavedDark() {
  if (typeof window === "undefined") return true;
  const saved = window.localStorage.getItem("theme");
  return saved ? saved === "dark" : true;
}

function applyDomTheme(dark: boolean) {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", dark);
}

export function useTheme() {
  const [dark, setDark] = useState<boolean>(() => readSavedDark());

  useEffect(() => {
    applyDomTheme(dark);
    window.localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  const toggleTheme = () => setDark((prev) => !prev);

  return { dark, setDark, toggleTheme, toggleDark: toggleTheme };
}
