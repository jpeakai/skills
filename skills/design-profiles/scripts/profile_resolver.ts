/* The shared profile store and a theme.css reader (DT-001).
 *
 * Self-contained, standard library only, so each consumer can carry a copy.
 * A profile is recognised by its theme.css, looked up in five tiers, the first
 * match winning. `.design-profiles/.default-profile` names a default.
 */
import { readFileSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

export const STORE = ".design-profiles";
export const DEFAULT_FILE = ".default-profile";
export const THEME_FILE = "theme.css";
export const HARNESSES = [".codex", ".claude"];
export class ProfileError extends Error {}

export function isFile(path: string): boolean {
  try {
    return statSync(path).isFile();
  } catch (error) {
    if (["ENOENT", "ENOTDIR"].includes((error as NodeJS.ErrnoException).code ?? "")) return false;
    throw error;
  }
}

/** Tiers 1 to 4; tier 5 is the consumer's own compiled fallback. */
export function candidate_dirs(name: string, skill: string, project: string, home: string): string[] {
  const tail = join("skills", skill, "resources", "profile", name);
  return [
    join(project, STORE, name),
    join(home, STORE, name),
    ...HARNESSES.map((h) => join(project, h, tail)),
    ...HARNESSES.map((h) => join(home, h, tail)),
  ];
}

export function default_profile_name(project: string, home: string): string | null {
  for (const root of [project, home]) {
    const marker = join(root, STORE, DEFAULT_FILE);
    if (!isFile(marker)) continue;
    const name = readFileSync(marker, "utf8").trim();
    if (!name) throw new ProfileError(`error: ${marker} is empty; it must name one profile`);
    return name;
  }
  return null;
}

/** The theme.css path for a profile name, the default when name is null, or null for no profile. */
export function resolve_profile(
  name: string | null,
  skill: string,
  project = process.cwd(),
  home = homedir(),
): string | null {
  const source = name === null ? DEFAULT_FILE : "--profile";
  const chosen = name ?? default_profile_name(project, home);
  if (chosen === null) return null;
  const tried = candidate_dirs(chosen, skill, project, home).map((dir) => join(dir, THEME_FILE));
  const found = tried.find(isFile);
  if (found) return found;
  throw new ProfileError(
    `error: design profile '${chosen}' (from ${source}) resolves nowhere. Tried:\n${tried.map((p) => `  ${p}`).join("\n")}`,
  );
}

export type ThemeModes = {
  light: Record<string, string>;
  dark: Record<string, string>;
};

const is_quote = (ch: string) => ch === '"' || ch === "'";
const depth_change = (ch: string) => (ch === "(" ? 1 : ch === ")" ? -1 : 0);

/** Index of the next separator outside parentheses and quotes, or -1. */
function next(text: string, sep: string, from: number): number {
  let depth = 0;
  let quote = "";
  for (let i = from; i < text.length; i++) {
    const ch = text.charAt(i);
    if (quote) quote = ch === quote ? "" : quote;
    else if (is_quote(ch)) quote = ch;
    else if (ch === sep && depth === 0) return i;
    else depth += depth_change(ch);
  }
  return -1;
}

function block(css: string, selector: string): Record<string, string> {
  const start = new RegExp(`(^|[}\\s;])${selector.replace(/[.:]/g, "\\$&")}\\s*\\{`).exec(css);
  if (!start) return {};
  const i = start.index + start[0].length;
  const end = next(css, "}", i);
  return custom_properties(css.slice(i, end < 0 ? undefined : end));
}

/** The custom properties declared in one rule body. */
function custom_properties(body: string): Record<string, string> {
  const out: Record<string, string> = {};
  let i = 0;
  while (i < body.length) {
    const stop = next(body, ";", i);
    const decl = body.slice(i, stop < 0 ? undefined : stop).trim();
    const [, name, value] = /^--([\w-]+)\s*:\s*([\s\S]*)$/.exec(decl) ?? [];
    if (name !== undefined && value !== undefined) out[name] = value.trim();
    if (stop < 0) break;
    i = stop + 1;
  }
  return out;
}

function resolve_vars(vars: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {};
  const value = (name: string, seen: string[]): string => {
    if (seen.includes(name)) throw new ProfileError(`error: var() cycle: ${[...seen, name].join(" -> ")}`);
    const text = vars[name];
    if (text === undefined) throw new ProfileError(`error: var(--${name}) is not defined in theme.css`);
    return text.replace(/var\(\s*--([\w-]+)\s*(?:,\s*([^()]*))?\)/g, (_, ref: string, fallback?: string) =>
      ref in vars || fallback === undefined ? value(ref, [...seen, name]) : fallback.trim(),
    );
  };
  for (const name of Object.keys(vars)) out[name] = value(name, []);
  return out;
}

/** Read theme.css custom properties into per-mode maps: light is `:root`, dark is `:root` then `.dark`.
 * With `resolve`, var() references are replaced by their values in that mode. */
export function read_theme(css: string, { resolve = true } = {}): ThemeModes {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const light = block(text, ":root");
  const dark = { ...light, ...block(text, ".dark") };
  return resolve ? { light: resolve_vars(light), dark: resolve_vars(dark) } : { light, dark };
}

/** The variables of one canvas surface in one mode, without the `--<surface>-` prefix (DT-017). */
export function surface(vars: Record<string, string>, name: string): Record<string, string> {
  const head = `${name}-`;
  return Object.fromEntries(
    Object.entries(vars)
      .filter(([key]) => key.startsWith(head))
      .map(([key, value]) => [key.slice(head.length), value]),
  );
}
