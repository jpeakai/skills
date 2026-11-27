'use client';

import { Moon, Sun } from 'lucide-react';
import { useEffect, useState, type ButtonHTMLAttributes, type MouseEvent } from 'react';

export type ThemeMode = 'light' | 'dark';

export interface ThemeOptions {
  /** localStorage key holding the chosen mode. Defaults to `theme`. */
  storageKey?: string;
  /** Attribute on the root element that carries the mode. Defaults to `data-theme`. */
  attribute?: string;
}

const isMode = (value: string | null): value is ThemeMode => value === 'light' || value === 'dark';

/**
 * The current mode: the root attribute, then the stored choice, then the
 * system preference, then light.
 */
export function readTheme({ storageKey = 'theme', attribute = 'data-theme' }: ThemeOptions = {}): ThemeMode {
  if (typeof document === 'undefined') return 'light';
  const applied = document.documentElement.getAttribute(attribute);
  if (isMode(applied)) return applied;
  let stored: string | null = null;
  try {
    stored = window.localStorage.getItem(storageKey);
  } catch {
    // Storage can be blocked; the system preference still applies.
  }
  if (isMode(stored)) return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** Set the mode on the root element and remember it. */
export function applyTheme(
  mode: ThemeMode,
  { storageKey = 'theme', attribute = 'data-theme' }: ThemeOptions = {},
): void {
  document.documentElement.setAttribute(attribute, mode);
  try {
    window.localStorage.setItem(storageKey, mode);
  } catch {
    // Storage can be blocked; the flip still applies to this page view.
  }
}

export interface ThemeToggleProps extends ButtonHTMLAttributes<HTMLButtonElement>, ThemeOptions {
  /** Called after each flip with the new mode. */
  onThemeChange?: (mode: ThemeMode) => void;
}

/**
 * A native button that flips between light and dark. Rest props and
 * `className` reach the button, so a host can pass its own button styles.
 */
export function ThemeToggle({
  storageKey = 'theme',
  attribute = 'data-theme',
  onThemeChange,
  onClick,
  children,
  type = 'button',
  'aria-label': ariaLabel = 'Toggle theme',
  ...rest
}: ThemeToggleProps) {
  const [theme, setTheme] = useState<ThemeMode>(() => readTheme({ storageKey, attribute }));

  // Keep the root in step with the mode the button shows, without writing storage.
  useEffect(() => {
    if (document.documentElement.getAttribute(attribute) !== theme)
      document.documentElement.setAttribute(attribute, theme);
  }, [attribute, theme]);

  const toggle = (event: MouseEvent<HTMLButtonElement>): void => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    applyTheme(next, { storageKey, attribute });
    setTheme(next);
    onThemeChange?.(next);
  };

  return (
    <button {...rest} type={type} aria-label={ariaLabel} data-theme-mode={theme} onClick={toggle}>
      {theme === 'dark' ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
      {children}
    </button>
  );
}
