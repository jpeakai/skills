// Mount React into the test DOM inside act(), so effects have run on return.
import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";

export interface Mounted {
  container: HTMLElement;
  rerender(node: ReactNode): Promise<void>;
  unmount(): Promise<void>;
}

export async function render(
  node: ReactNode,
  container: HTMLElement = document.createElement("div"),
): Promise<Mounted> {
  if (!container.isConnected) document.body.appendChild(container);
  let root: Root | undefined;
  await act(async () => {
    root = createRoot(container);
    root.render(node);
  });
  const mounted = root;
  if (!mounted) throw new Error("render: React made no root");
  return {
    container,
    rerender: (next) => act(async () => mounted.render(next)),
    unmount: () => act(async () => mounted.unmount()),
  };
}

/** Run a DOM interaction inside act(), so React's updates have flushed on return. */
export async function interact(step: () => void | Promise<void>): Promise<void> {
  await act(async () => {
    await step();
  });
}

/** A click as a browser dispatches it: bubbling and cancelable. */
export function click(el: Element | null): void {
  if (!el) throw new Error("click: no element");
  el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
}
