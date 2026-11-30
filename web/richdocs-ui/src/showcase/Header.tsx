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
        {single ? `${brand.name} ${brand.kind === "profile" ? "" : "theme "}showcase` : "Theme showcase"}
      </h1>
      {single ? null : (
        <ToggleGroup
          id="sc-brands"
          type="single"
          variant="outline"
          size="sm"
          className="flex-wrap"
          value={brand.name}
          onValueChange={(name) => name && setBrand(name)}
          aria-label="Brand"
        >
          {brands.map((b) => (
            <ToggleGroupItem key={b.name} value={b.name} className="px-3 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground">
              {b.name}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      )}
      <ToggleGroup
        id="sc-modes"
        type="single"
        variant="outline"
        size="sm"
        value={mode}
        onValueChange={(m) => m && setMode(m as Mode)}
        aria-label="Mode"
      >
        <ToggleGroupItem value="light" aria-label="Light" className="px-3 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground">
          <Sun aria-hidden="true" />
          <span className="hidden sm:inline">Light</span>
        </ToggleGroupItem>
        <ToggleGroupItem value="dark" aria-label="Dark" className="px-3 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground">
          <Moon aria-hidden="true" />
          <span className="hidden sm:inline">Dark</span>
        </ToggleGroupItem>
      </ToggleGroup>
    </header>
  );
}
