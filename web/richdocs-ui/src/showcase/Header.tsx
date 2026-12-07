import { ListTree, Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { Mode } from "@/theme/tokens";
import type { Brand } from "./payload";
import { setBrand, setMode, useShowcase } from "./store";

export interface HeaderProps {
  brands: Brand[];
  /** One brand alone: no switcher, and the title names the brand. */
  single: boolean;
}

const ON = "px-3 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground";

/** The source each brand variant is built from, in comparison order. */
const SOURCES: { suffix: string; label: string }[] = [
  { suffix: "", label: "theme" },
  { suffix: " profile", label: "profile" },
  { suffix: " seed.css", label: "seed.css" },
];

/** A brand name split into its namesake and its source suffix. */
export function splitBrand(name: string): { base: string; suffix: string } {
  const source = SOURCES.find((s) => s.suffix && name.endsWith(s.suffix));
  return source ? { base: name.slice(0, -source.suffix.length), suffix: source.suffix } : { base: name, suffix: "" };
}

/** Pick a brand, then which source it is built from; the source sticks across brands. */
function BrandSwitch({ brands, current }: { brands: Brand[]; current: Brand }) {
  const names = new Set(brands.map((b) => b.name));
  const { base, suffix } = splitBrand(current.name);
  const bases = [...new Set(brands.map((b) => splitBrand(b.name).base))];
  const sources = SOURCES.filter((s) => names.has(base + s.suffix));
  const pickBase = (next: string) => {
    if (!next) return;
    setBrand(names.has(next + suffix) ? next + suffix : next);
  };
  return (
    <>
      <ToggleGroup
        id="sc-brands"
        type="single"
        variant="outline"
        size="sm"
        className="flex-wrap"
        value={base}
        onValueChange={pickBase}
        aria-label="Brand"
      >
        {bases.map((b) => (
          <ToggleGroupItem key={b} value={b} className={ON}>
            {b}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      {sources.length > 1 ? (
        <ToggleGroup
          id="sc-sources"
          type="single"
          variant="outline"
          size="sm"
          value={SOURCES.find((s) => s.suffix === suffix)?.label}
          onValueChange={(label) => {
            const s = SOURCES.find((x) => x.label === label);
            if (s && names.has(base + s.suffix)) setBrand(base + s.suffix);
          }}
          aria-label="Source"
        >
          {sources.map((s) => (
            <ToggleGroupItem key={s.label} value={s.label} className={ON}>
              {s.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      ) : null}
    </>
  );
}

// The switcher bar. #rd-toc-toggle is a contract with docs/toc-sidebar, which
// unhides it and owns its aria-expanded state, and measures header.sc-header
// for the sticky offset. React never re-renders those attributes.
export function Header({ brands, single }: HeaderProps) {
  const { brand, mode } = useShowcase();
  return (
    <header className="sc-header sticky top-0 z-20 flex flex-wrap items-center gap-3 border-b bg-background/90 px-4 py-2 backdrop-blur">
      <Button
        id="rd-toc-toggle"
        type="button"
        variant="outline"
        size="sm"
        aria-controls="rd-toc"
        aria-expanded="false"
        hidden
      >
        <ListTree aria-hidden="true" />
        Contents
      </Button>
      <h1 id="sc-title" className="m-0 mr-auto min-w-0 truncate font-heading text-base font-semibold">
        {single ? `${brand.name} ${brand.kind === "theme" ? "theme " : ""}showcase` : "Theme showcase"}
      </h1>
      {single ? null : <BrandSwitch brands={brands} current={brand} />}
      <ToggleGroup
        id="sc-modes"
        type="single"
        variant="outline"
        size="sm"
        value={mode}
        onValueChange={(m) => m && setMode(m as Mode)}
        aria-label="Mode"
      >
        <ToggleGroupItem
          value="light"
          aria-label="Light"
          className="px-3 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
        >
          <Sun aria-hidden="true" />
          <span className="hidden sm:inline">Light</span>
        </ToggleGroupItem>
        <ToggleGroupItem
          value="dark"
          aria-label="Dark"
          className="px-3 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
        >
          <Moon aria-hidden="true" />
          <span className="hidden sm:inline">Dark</span>
        </ToggleGroupItem>
      </ToggleGroup>
    </header>
  );
}
