/* The optional network adapter for init --preset (DT-006, DT-020).
 *
 * The only module that imports a package: the public shadcn/preset decoder and
 * shadcn/registry. Everything after resolution is offline.
 */
import { decodePreset, isPresetCode } from "shadcn/preset";
import { getRegistryItems } from "shadcn/registry";
import type { PresetSnapshot } from "./shadcn_profile.ts";

/** Decode with the upstream public API; codes do not encode CSS or font files. */
export function decode(code: string) {
  const config = isPresetCode(code) && decodePreset(code);
  if (!config) throw new Error(`error: invalid shadcn preset code: ${code}`);
  return config;
}

/** Resolve a preset's design data without installing components into a project. */
export async function resolvePreset(code: string): Promise<PresetSnapshot> {
  const config = decode(code);
  const url = new URL("https://ui.shadcn.com/init");
  url.searchParams.set("preset", code);
  url.searchParams.set("base", "base");
  url.searchParams.set("only", "theme,font");
  const [registry] = await getRegistryItems([url.href]);
  const cssVars = registry?.cssVars;
  if (!cssVars?.light || !cssVars.dark)
    throw new Error("error: preset registry must supply light and dark CSS variables");
  const names = [`font-${config.font}`];
  if (config.fontHeading !== "inherit") names.push(`font-heading-${config.fontHeading}`);
  const items = await getRegistryItems(names);
  const fonts = items.filter((item) => item.type === "registry:font");
  if (fonts.length !== names.length || fonts.some((font) => !("font" in font) || !font.font))
    throw new Error("error: preset registry returned incomplete font metadata");
  return {
    code,
    config: { ...config },
    cssVars: cssVars as PresetSnapshot["cssVars"],
    fonts: fonts as PresetSnapshot["fonts"],
  };
}
