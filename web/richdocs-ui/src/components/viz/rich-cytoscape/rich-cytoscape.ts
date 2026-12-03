// Themed Cytoscape graphs for documentation pages: labels inside nodes, compounds
// tinted by category, a plain wheel that scrolls the page, and a button that
// opens the graph full screen through docs/diagram-zoom.
//
// The renderer has the shape viz/rich-canvas expects, so it plugs into that
// controller without importing it. Cytoscape paints a canvas and cannot read CSS
// variables, so every colour arrives through the theme and the graph palette.

import type { Core, CytoscapeOptions, StylesheetJson } from 'cytoscape';
import { graphStyle, parseCytoscapeBlock, type CytoscapeBlock } from './graph';
import { categorySlots, graphPaletteFrom, type GraphPalette, type GraphTheme } from './palette';
import './rich-cytoscape.css';

export * from './graph';
export * from './palette';

/** What docs/diagram-zoom needs to open a graph full screen. */
export interface ZoomableGraph {
  cy: Core;
  style: StylesheetJson;
}

export interface CytoscapeRendererOptions {
  /** Graph colours; defaults to graphPaletteFrom(theme). */
  palette?: (theme: GraphTheme) => GraphPalette;
  /** Text of the full-screen button. */
  expandLabel?: string;
}

/** A viz/rich-canvas renderer, plus graphOf() for docs/diagram-zoom. */
export interface CytoscapeRenderer {
  readonly kind: 'cytoscape';
  parse(raw: unknown): CytoscapeBlock;
  render(el: HTMLElement, block: CytoscapeBlock, theme: GraphTheme): void;
  dispose(el: HTMLElement): void;
  graphOf(el: Element): ZoomableGraph | null;
}

export function cytoscapeRenderer(
  cytoscape: (options: CytoscapeOptions) => Core,
  options: CytoscapeRendererOptions = {},
): CytoscapeRenderer {
  const paletteOf = options.palette ?? graphPaletteFrom;
  const graphs = new WeakMap<Element, ZoomableGraph>();

  const teardown = (el: HTMLElement): void => {
    graphs.get(el)?.cy.destroy();
    graphs.delete(el);
  };

  return {
    kind: 'cytoscape',
    parse: parseCytoscapeBlock,
    render(el, block, theme) {
      el.classList.add('rich-cytoscape');
      el.style.height = `${block.height}px`;
      teardown(el);
      const style = graphStyle(theme, paletteOf(theme), categorySlots(block.categories));
      const cy = cytoscape({
        container: el,
        elements: block.elements,
        layout: block.layout,
        style,
        // A plain wheel scrolls the page; the full-screen copy zooms freely.
        userZoomingEnabled: false,
        boxSelectionEnabled: false,
      });
      graphs.set(el, { cy, style });
      if (!el.querySelector('.diagram-zoom-expand')) {
        const expand = document.createElement('button');
        expand.type = 'button';
        expand.className = 'diagram-zoom-expand';
        expand.textContent = options.expandLabel ?? 'Full screen';
        expand.setAttribute('aria-label', 'Open this graph full screen');
        el.appendChild(expand);
      }
      cy.on('mouseover', 'node', (e) => {
        e.target.addClass('rich-cytoscape-hover');
        e.target.connectedEdges().addClass('rich-cytoscape-hover');
      });
      cy.on('mouseout', 'node', (e) => {
        e.target.removeClass('rich-cytoscape-hover');
        e.target.connectedEdges().removeClass('rich-cytoscape-hover');
      });
      cy.fit(undefined, 20);
    },
    dispose(el) {
      teardown(el);
      el.replaceChildren();
    },
    graphOf: (el) => graphs.get(el) ?? null,
  };
}
