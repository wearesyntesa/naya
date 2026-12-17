"use client";

import { Button } from "@/components/ui/button";
import { COLOR_SCHEME_KEY } from "@/lib/color-scheme";

const toggleColorScheme = () => {
  const root = document.documentElement;
  const next = root.dataset.colorScheme === "light" ? "dark" : "light";
  if (next === "light") root.dataset.colorScheme = "light";
  else root.removeAttribute("data-color-scheme");
  try {
    localStorage.setItem(COLOR_SCHEME_KEY, next);
  } catch {
    return;
  }
};

export function ThemeToggle({ className }: Readonly<{ className?: string }>) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label="Switch between light and dark theme"
      title="Switch theme"
      onClick={toggleColorScheme}
      className={className}
    >
      <span aria-hidden className="text-[15px] leading-none">
        ◐
      </span>
    </Button>
  );
}
