// The showcase's two axes of state, both mirrored on <html>:
//   data-brand  which brandpack is active (its token rule and scoped theme.css)
//   data-theme  light or dark
//
// The attributes change synchronously with the state, before React renders,
// so every canvas redraw reads the new brand and mode.

import { useSyncExternalStore } from "react";

import { canvasTheme, type Tokens } from "@/theme/canvas";
import type { Mode } from "@/theme/tokens";
import type { Brand } from "./payload";

export interface ShowcaseState {
  brand: Brand;
  mode: Mode;
}

let brands: Brand[] = [];
let state: ShowcaseState | null = null;
const listeners = new Set<() => void>();

function current(): ShowcaseState {
  if (!state) throw new Error("showcase: the store is read before initStore()");
  return state;
}

function commit(next: ShowcaseState): void {
  const root = document.documentElement;
  root.setAttribute("data-brand", next.brand.name);
  root.setAttribute("data-theme", next.mode);
  state = next;
  for (const listener of listeners) listener();
}

function find(name: string): Brand {
  const brand = brands.find((b) => b.name === name);
  if (!brand) throw new Error(`showcase: unknown brand ${name}`);
  return brand;
}

/**
 * Open on a brand in its own default mode. A brand may be light-native or
 * dark-native; later switches keep the current mode, so the same mode can be
 * compared across brands.
 */
export function initStore(all: Brand[], opening: string): void {
  brands = all;
  const brand = find(opening);
  const fallback = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
  commit({ brand, mode: brand.tokens.defaultTheme ?? fallback });
}

export function setBrand(name: string): void {
  commit({ ...current(), brand: find(name) });
}

export function setMode(mode: Mode): void {
  commit({ ...current(), mode });
}

export function tokens(): Tokens {
  return current().brand.tokens;
}

/** The rich-canvas theme for the current brand and mode. */
export function currentCanvasTheme() {
  const { brand, mode } = current();
  return canvasTheme(brand.tokens, mode);
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useShowcase(): ShowcaseState {
  return useSyncExternalStore(subscribe, current);
}
