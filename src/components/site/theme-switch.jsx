import { Moon, Sun, SunMoon } from "lucide-react";
import { useEffect, useState } from "react";
import { themeControlLabel, themeOptions } from "@/content/portfolio";
const icons = { light: Sun, dim: SunMoon, dark: Moon };
export function ThemeSwitch() {
  const [theme, setTheme] = useState("light");
  useEffect(() => {
    const root = document.documentElement;
    root.dataset["theme"] = theme;
    root.classList.toggle("dark", theme !== "light");
    return () => {
      delete root.dataset["theme"];
      root.classList.remove("dark");
    };
  }, [theme]);
  return (
    <div
      role="group"
      aria-label={themeControlLabel}
      className="theme-switch"
      style={{
        "--theme-index": themeOptions.findIndex((option) => option.id === theme),
      }}
    >
      <span className="theme-switch-marker" aria-hidden="true" />
      {themeOptions.map((option) => {
        const Icon = icons[option.id];
        return (
          <button
            key={option.id}
            type="button"
            aria-label={option.label}
            aria-pressed={theme === option.id}
            title={option.label}
            className="theme-switch-option label-mono"
            onClick={() => setTheme(option.id)}
          >
            <Icon size={14} aria-hidden="true" />
            <span className="hidden sm:inline">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
