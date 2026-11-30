// Block parsing and the graph stylesheet. Pure, so it runs in Node.

import type {
  EdgeDefinition,
  ElementDefinition,
  ElementsDefinition,
  LayoutOptions,
  NodeDefinition,
  StylesheetJson,
} from 'cytoscape';
import {
  categoryColour,
  categorySlots,
  mixHex,
  type CategorySlots,
  type GraphPalette,
  type GraphTheme,
} from './palette';

type Json = Record<string, unknown>;

const isRecord = (value: unknown): value is Json =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isElement = (value: unknown): value is ElementDefinition => isRecord(value) && isRecord(value.data);
const isNode = (value: unknown): value is NodeDefinition => isElement(value);
const isEdge = (value: unknown): value is EdgeDefinition =>
  isElement(value) && typeof value.data.source === 'string' && typeof value.data.target === 'string';

export interface CytoscapeBlock {
  elements: ElementDefinition[] | ElementsDefinition;
  layout: LayoutOptions;
  /** Category order for palette slots; first appearance when absent. */
  categories: string[];
  height: number;
}

function elementList<T extends ElementDefinition>(
  value: unknown,
  what: string,
  guard: (v: unknown) => v is T,
  needs: string,
): T[] {
  if (value === undefined) return [];
  if (!Array.isArray(value) || !value.every(guard)) throw new Error(`cytoscape: ${what} must be ${needs}`);
  return value;
}

const ELEMENTS = 'an array of elements with a data object';

/** Categories in element order, nodes before edges. */
export function elementCategories(elements: ElementDefinition[] | ElementsDefinition): string[] {
  const list = Array.isArray(elements) ? elements : [...elements.nodes, ...(elements.edges ?? [])];
  return list.flatMap((el) => (typeof el.data.category === 'string' ? [el.data.category] : []));
}

/** The default layout is dagre left to right, which the host registers. */
export function graphLayout(layout: Json | undefined): LayoutOptions {
  const merged: Json = {
    name: 'dagre',
    rankDir: 'LR',
    nodeSep: 28,
    rankSep: 56,
    edgeSep: 12,
    padding: 16,
    ...layout,
  };
  if (typeof merged.name !== 'string') throw new Error('cytoscape: layout.name must be a string');
  return { ...merged, name: merged.name };
}

export function parseCytoscapeBlock(raw: unknown): CytoscapeBlock {
  if (!isRecord(raw)) throw new Error('cytoscape: the block payload must be a JSON object');
  const source = raw.elements;
  let elements: ElementDefinition[] | ElementsDefinition;
  if (Array.isArray(source)) elements = elementList(source, 'elements', isElement, ELEMENTS);
  else if (isRecord(source))
    elements = {
      nodes: elementList(source.nodes, 'elements.nodes', isNode, ELEMENTS),
      edges: elementList(
        source.edges,
        'elements.edges',
        isEdge,
        'an array of edges with data.source and data.target',
      ),
    };
  else throw new Error('cytoscape: elements must be an array or { nodes, edges }');
  if (raw.layout !== undefined && !isRecord(raw.layout))
    throw new Error('cytoscape: layout must be an object');
  const categories = raw.categories;
  if (
    categories !== undefined &&
    !(Array.isArray(categories) && categories.every((c) => typeof c === 'string'))
  ) {
    throw new Error('cytoscape: categories must be an array of strings');
  }
  const height = raw.height ?? 420;
  if (typeof height !== 'number' || !(height > 0))
    throw new Error('cytoscape: height must be a positive number');
  return {
    elements,
    layout: graphLayout(isRecord(raw.layout) ? raw.layout : undefined),
    categories: categories ?? elementCategories(elements),
    height,
  };
}

/** The stylesheet for one theme. Category colours are functions of each element. */
export function graphStyle(theme: GraphTheme, p: GraphPalette, slots: CategorySlots): StylesheetJson {
  const colour = (cat: unknown): string | null =>
    typeof cat === 'string' ? categoryColour(theme.series, slots, cat) : null;
  const tint = (cat: unknown): string => {
    const c = colour(cat);
    return c ? mixHex(c, p.canvas, 0.84) : p.compoundBg;
  };
  return [
    {
      selector: 'node',
      style: {
        shape: p.shape,
        'background-color': p.nodeFill,
        'border-width': 1,
        'border-color': p.nodeBorder,
        'corner-radius': `${p.roundness}px`,
        label: 'data(label)',
        color: p.nodeLabel,
        'font-family': theme.fontSans,
        'font-size': '12px',
        'font-weight': 500,
        'text-valign': 'center',
        'text-halign': 'center',
        'text-wrap': 'wrap',
        'text-max-width': '140px',
        padding: '12px',
        width: 'label',
        height: 'label',
      },
    },
    { selector: 'node[variant="alt"]', style: { 'background-color': p.nodeFillAlt } },
    {
      selector: ':parent',
      style: {
        shape: 'round-rectangle',
        'corner-radius': `${p.roundness + 2}px`,
        'background-color': p.compoundBg,
        'background-opacity': 0.55,
        'border-width': 1,
        'border-style': 'dashed',
        'border-color': p.compoundBorder,
        'font-size': '11px',
        'font-weight': 600,
        'text-valign': 'top',
        'text-halign': 'center',
        'text-margin-y': -6,
        padding: '18px',
      },
    },
    // A category tints the compound and borders it in its own hue, while the
    // label keeps the theme text colour, so it reads in both modes.
    {
      selector: ':parent[category]',
      style: {
        'background-color': (el) => tint(el.data('category')),
        'background-opacity': 1,
        'border-width': 2,
        'border-style': 'solid',
        'border-color': (el) => colour(el.data('category')) ?? p.compoundBorder,
      },
    },
    {
      selector: 'edge',
      style: {
        'curve-style': 'bezier',
        'line-color': p.edge,
        width: 1.25,
        opacity: 0.75,
        'target-arrow-color': p.edge,
        'target-arrow-shape': 'triangle',
        'arrow-scale': 0.85,
        label: 'data(label)',
        color: p.edgeLabel,
        'font-family': theme.fontSans,
        'font-size': '10px',
        'text-background-color': p.edgeLabelBg,
        'text-background-opacity': 1,
        'text-background-padding': '3px',
        'text-background-shape': 'roundrectangle',
        'text-rotation': 'autorotate',
      },
    },
    { selector: 'edge[style="dashed"]', style: { 'line-style': 'dashed' } },
    // Hover lights the node and its edges and dims nothing else.
    { selector: 'node.rich-cytoscape-hover', style: { 'border-width': 2, 'border-color': p.selected } },
    {
      selector: 'edge.rich-cytoscape-hover',
      style: { 'line-color': p.selected, 'target-arrow-color': p.selected, width: 2, opacity: 1 },
    },
  ];
}
