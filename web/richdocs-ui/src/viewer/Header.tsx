import { ListTree } from "lucide-react";

import { ThemeToggle } from "@/components/docs/theme-toggle/theme-toggle";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Mode } from "@/theme/tokens";

export interface HeaderProps {
  title: string;
  source: string;
  buildId: string;
  onThemeChange: (mode: Mode) => void;
}

// The page chrome. #rd-toc-toggle is a contract with the docs/toc-sidebar
// controller: it unhides the button when the document has enough headings and
// owns its aria-expanded state, and it measures header.rd-header for the
// sticky offset. The props below never change after mount, so React never
// overwrites what the controller sets. The pre-paint script in the shell has
// already resolved the mode, so the theme toggle reads it from <html>.
export function Header({ title, source, buildId, onThemeChange }: HeaderProps) {
  return (
    <header className="rd-header sticky top-0 z-10 flex items-center gap-3 border-b bg-card px-4 py-2">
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
        contents
      </Button>
      <h1 id="rd-title" className="m-0 min-w-0 truncate font-heading text-base font-semibold">
        {title}
      </h1>
      <span className="rd-meta hidden font-mono text-xs text-muted-foreground sm:inline">{source}</span>
      <span className="rd-meta hidden font-mono text-xs text-muted-foreground sm:inline">build {buildId}</span>
      <ThemeToggle
        id="rd-theme-toggle"
        storageKey="richdocs-theme"
        className={cn(buttonVariants({ variant: "outline", size: "icon" }), "ml-auto size-8")}
        onThemeChange={onThemeChange}
      />
    </header>
  );
}
