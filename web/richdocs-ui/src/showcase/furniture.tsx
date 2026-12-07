// The showcase's section furniture, shared by every section module.
//
// docs/toc-sidebar folds each section in place, moving a heading's following
// siblings into a fold body. React keeps its own references to those nodes, so
// a section's direct children never change after mount: anything conditional
// or listed lives inside a stable wrapper.

import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function Section({
  eyebrow,
  title,
  id,
  tocLabel,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  id?: string;
  tocLabel?: string;
  children: ReactNode;
}) {
  return (
    <section className="sc-section">
      <p className="sc-eyebrow">{eyebrow}</p>
      <h2 id={id} data-toc-label={tocLabel}>
        {title}
      </h2>
      {children}
    </section>
  );
}

export function Lede({ children }: { children: ReactNode }) {
  return <p className="sc-lede">{children}</p>;
}

export function Note({ children }: { children: ReactNode }) {
  return <p className="sc-note">{children}</p>;
}

export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("sc-panel", className)}>{children}</div>;
}
