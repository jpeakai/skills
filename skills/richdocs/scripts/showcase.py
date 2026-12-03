#!/usr/bin/env python3
# /// script
# requires-python = ">=3.12"
# dependencies = []
# ///
"""Generate a theme showcase: every brand, every mode, in one page.

Two shapes of output:

- **Gallery (default)** — every installed theme embedded, with a brand switcher
  and a light/dark toggle. Use it to compare brands side by side, or to prove a
  new brand holds up across the whole surface.
- **`--theme NAME`** — that brand ALONE. No switcher, nothing from any other
  brand in the artifact. Use it to hand someone a single-brand reference.

The page exercises the full surface a brand has to survive: colour ramps,
typography (including the glyph-disambiguation gate), components, Plotly charts,
a Cytoscape graph, Mermaid, and architecture diagrams composed from the vendored
draw.io stencils — emitted as **editable SVG** (drawio round-trips them via the
`content` attribute, so a reader can open one and keep editing).

This module is a *generator*. The page is the UI Build's showcase entry
(`web/richdocs-ui/src/showcase/`), built into `assets/showcase.*` (RD-007).
"""

from __future__ import annotations

import argparse
import html
import json
import re
import subprocess
import sys
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any
from xml.sax.saxutils import quoteattr

from md2html import (
    CDN,
    DEFAULT_THEME,
    THEMES_DIR,
    Theme,
    _script_safe,
    available_themes,
    css_hex,
    default_mode,
    is_colour,
    load_profile,
    load_theme,
    make_build_id,
    page_css,
    read_css_file,
    theme_vars,
)
from stencil import DEFAULT_ZIP, load_stencils

# ── Configuration ──────────────────────────────────────────────────────────
SCRIPT_DIR = Path(__file__).resolve().parent
ASSETS_DIR = SCRIPT_DIR.parent / "assets"

# Generated Files from web/richdocs-ui: the shell, and the bundle it inlines.
SHOWCASE_HTML = ASSETS_DIR / "showcase.html"
SHOWCASE_BUNDLE_CSS = ASSETS_DIR / "showcase.bundle.css"
SHOWCASE_BUNDLE_JS = ASSETS_DIR / "showcase.bundle.js"
# Committed, precomputed 3D embeddings so the showcase is self-contained and its build
# stays OFFLINE. These are regenerated out-of-band by a Tier-A helper (model2vec +
# umap-learn; needs network + a model download), never during `make ci`.
EMB_LOCAL = ASSETS_DIR / "embeddings_umap_local.json"
EMB_GLOBAL = ASSETS_DIR / "embeddings_umap_global.json"
# The design-profiles skill installed beside this one (RD-024): the theme construction
# Sankey is built at generation time from each brand's seed.css, found beside its theme.css.
PRODUCER = SCRIPT_DIR.parent.parent / "design-profiles/scripts/profiles.ts"
SEED_FILE = "seed.css"

DEFAULT_OUT = Path("tmp/richdocs")


@dataclass(frozen=True)
class Node:
    """One box. `icon` is a vendored stencil id; `x`/`y` are grid cells, not pixels.

    `category` is one of CATEGORIES. Its icon wears that category's slot of the
    brand's categorical palette (RD-015).
    """

    id: str
    label: str
    icon: str
    x: int
    y: int
    category: str


@dataclass(frozen=True)
class Group:
    """A compound node: a container around a block of grid cells.

    `cells` is `(x0, y0, x1, y1)`, inclusive. A group with a `category` wears a
    wash of that category's slot; one without is a neutral boundary, such as a
    cloud project or region. `parent` nests it inside another group, and every
    node takes the innermost group whose cells hold it.
    """

    id: str
    label: str
    cells: tuple[int, int, int, int]
    category: str | None = None
    parent: str | None = None


@dataclass(frozen=True)
class Arch:
    title: str
    caption: str
    nodes: list[Node]
    edges: list[tuple[str, str, str]]  # (source, target, label)
    groups: list[Group] = field(default_factory=list)


# The gallery's brand switcher order. Brands not listed (a new built-in, or a
# project-only theme) follow alphabetically, so nothing installed is ever hidden.
GALLERY_ORDER: list[str] = [
    "osakanights",
    "v2ai",
    "freshgreens",
    "locomotif",
    "fernline",
]

# theme.css canvas surfaces (design-profiles DT-017). The canvases read them from
# the page; the payload's per-brand values leave them out, as the construction does.
SURFACES = ("plotly", "cytoscape", "deckgl", "drawio", "mermaid")


def gallery_order(names: list[str]) -> list[str]:
    """Order brand names for the switcher: GALLERY_ORDER first, then the rest A-Z."""
    listed = [n for n in GALLERY_ORDER if n in names]
    return listed + sorted(n for n in names if n not in GALLERY_ORDER)


# The page-wide category order (RD-015). A category is the next slot of the
# brand's categorical palette, the SAME list its charts use, so "Security" is one
# colour in the Cytoscape.js graph, the Mermaid subgraphs and the draw.io icons.
# Eight names for eight slots: a ninth would have no colour of its own.
CATEGORIES: list[str] = [
    "Networking",
    "Security",
    "Compute",
    "Integration",
    "Database",
    "Storage",
    "AI",
    "Operations",
]

# Architecture diagrams composed from real draw.io stencils. The icon id doubles as
# the drawio `resIcon`, so the emitted XML re-opens as a first-class AWS shape
# rather than a flat image.
ARCHITECTURES: list[Arch] = [
    Arch(
        title="Agentic web app · GCP request & data plane",
        caption=(
            "A multi-container Cloud Run service: FastAPI ingress, an ADK agent on "
            "Vertex AI Gemini, and a dbt sidecar, fronted by IAP, over Firestore / "
            "BigQuery / GCS, provisioned keylessly through Workload Identity."
        ),
        nodes=[
            Node("sa", "Runtime SA", "mxgraph.gcp2/Cloud IAM", 1, 0, "Security"),
            Node("browser", "React SPA", "mxgraph.gcp2/Users", 0, 2, "Networking"),
            Node(
                "iap",
                "Identity-Aware Proxy",
                "mxgraph.gcp2/Identity Aware Proxy",
                1,
                2,
                "Security",
            ),
            Node(
                "backend", "FastAPI backend", "mxgraph.gcp2/Cloud Run", 2, 1, "Compute"
            ),
            Node("agent", "ADK agent", "mxgraph.gcp2/Cloud Run", 2, 2, "Compute"),
            Node(
                "dbt", "dbt sidecar", "mxgraph.gcp2/Container Engine", 2, 3, "Compute"
            ),
            Node(
                "vertex",
                "Vertex AI Gemini",
                "mxgraph.gcp2/Cloud Machine Learning",
                3,
                0,
                "AI",
            ),
            Node("fs", "Firestore", "mxgraph.gcp2/cloud firestore", 3, 1, "Database"),
            Node("bq", "BigQuery", "mxgraph.gcp2/BigQuery", 3, 2, "Database"),
            Node("gcs", "Cloud Storage", "mxgraph.gcp2/Cloud Storage", 3, 3, "Storage"),
            Node(
                "build",
                "Cloud Build",
                "mxgraph.gcp2/Container Builder",
                4,
                1,
                "Operations",
            ),
            Node(
                "ar",
                "Artifact Registry",
                "mxgraph.gcp2/Container Registry",
                4,
                2,
                "Operations",
            ),
            Node(
                "wif", "Workload Identity", "mxgraph.gcp2/Cloud IAM", 4, 3, "Security"
            ),
        ],
        edges=[
            ("browser", "iap", "https"),
            ("iap", "backend", "invoke"),
            ("sa", "backend", "runs as"),
            ("backend", "agent", "/run"),
            ("backend", "dbt", "/api/dbt"),
            ("agent", "vertex", "infer"),
            ("agent", "fs", "sessions"),
            ("backend", "bq", "semantic"),
            ("backend", "gcs", "assets"),
            ("dbt", "bq", "materialise"),
            ("wif", "build", "deploy"),
            ("build", "ar", "push"),
            ("ar", "backend", "image"),
        ],
        groups=[
            Group("project", "Google Cloud project", (1, 0, 4, 3)),
            Group("identity", "Identity", (1, 0, 1, 2), "Security", "project"),
            Group("run", "Cloud Run service", (2, 1, 2, 3), "Compute", "project"),
            Group("datatier", "Data tier", (3, 1, 3, 3), "Database", "project"),
            Group("cicd", "Delivery", (4, 1, 4, 3), "Operations", "project"),
        ],
    ),
    Arch(
        title="Scale-to-zero web app · AWS edge to compute",
        caption=(
            "CloudFront is the only door: Lambda@Edge does the auth, S3 serves the "
            "SPA, and a Fargate task that idles at zero is woken by EventBridge, an "
            "SQS-depth alarm, or a Scheduler tick via the lifecycle Lambda."
        ),
        nodes=[
            Node("browser", "User Browser", "mxgraph.aws4/user", 0, 2, "Networking"),
            Node("r53", "Route 53", "mxgraph.aws4/route 53", 1, 0, "Networking"),
            Node(
                "acm", "ACM cert", "mxgraph.aws4/certificate manager", 1, 1, "Security"
            ),
            Node("cf", "CloudFront", "mxgraph.aws4/cloudfront", 1, 2, "Networking"),
            Node("edge", "Lambda@Edge auth", "mxgraph.aws4/lambda", 1, 3, "Security"),
            Node("s3", "S3 SPA assets", "mxgraph.aws4/s3", 2, 0, "Storage"),
            Node("vpc", "VPC", "mxgraph.aws4/vpc", 2, 1, "Networking"),
            Node("ecs", "Fargate task", "mxgraph.aws4/fargate", 2, 2, "Compute"),
            Node("sqs", "SQS queue", "mxgraph.aws4/sqs", 2, 3, "Integration"),
            Node("ecr", "ECR", "mxgraph.aws4/ecr", 3, 0, "Operations"),
            Node("ssm", "SSM Params", "mxgraph.aws4/systems manager", 3, 1, "Security"),
            Node("logs", "CloudWatch", "mxgraph.aws4/cloudwatch", 3, 2, "Operations"),
            Node("eb", "EventBridge", "mxgraph.aws4/eventbridge", 3, 3, "Integration"),
            Node(
                "iam",
                "IAM roles",
                "mxgraph.aws4/identity and access management",
                4,
                1,
                "Security",
            ),
            Node("ctl", "Lifecycle Lambda", "mxgraph.aws4/lambda", 4, 2, "Compute"),
            Node("sch", "Scheduler", "mxgraph.aws4/cloudwatch", 4, 3, "Integration"),
        ],
        edges=[
            ("browser", "cf", "https"),
            ("r53", "cf", "alias"),
            ("acm", "cf", "TLS"),
            ("cf", "edge", "viewer-req"),
            ("cf", "s3", "/*"),
            ("cf", "ecs", "/api/*"),
            ("ecr", "ecs", "pull"),
            ("ecs", "ssm", "secrets"),
            ("ecs", "logs", "awslogs"),
            ("ecs", "eb", "task-state"),
            ("sqs", "eb", "depth"),
            ("eb", "ctl", "wake"),
            ("sch", "ctl", "tick"),
            ("ctl", "ecs", "desiredCount"),
            ("iam", "ecs", "task role"),
            ("vpc", "ecs", "runs in"),
        ],
        groups=[
            Group("global", "Global edge", (1, 0, 1, 3), "Networking"),
            Group("region", "AWS Region · ap-southeast-2", (2, 0, 4, 3)),
            Group("vpcbox", "VPC · private subnets", (2, 1, 2, 2), "Compute", "region"),
            Group("control", "Control plane", (3, 0, 4, 2), "Operations", "region"),
            Group("events", "Event plane", (2, 3, 4, 3), "Integration", "region"),
        ],
    ),
]

CELL_W, CELL_H = 210, 158
ICON = 52


# ── CSS scoping ────────────────────────────────────────────────────────────
_COMMENT_RE = re.compile(r"/\*.*?\*/", re.DOTALL)

# `@import[^;]+;` is WRONG, and failed silently in two ways:
#
#   1. A Google Fonts URL contains semicolons in its weight list
#      (`wght@400;500;600`), so it truncated mid-URL and emitted a broken rule.
#      The page then fell back to the generic serif — which LOOKS like the real
#      face at a glance, so it survived review.
#   2. It matched the literal word "@import" inside a comment and swallowed prose.
#
# So: strip comments first, then match the url()/string token as a unit, which
# lets semicolons live inside it.
_IMPORT_RE = re.compile(
    r"""@import\s+
        (?: url\( [^)]* \)      # url(...) — semicolons are legal inside
          | "[^"]*"             # "..."
          | '[^']*'             # '...'
        )
        [^;]*                   # media query / layer / supports
        ;""",
    re.IGNORECASE | re.VERBOSE,
)


def split_imports(css: str) -> tuple[str, str]:
    """Separate `@import` rules from the rest.

    `@import` is only legal at the top of a stylesheet, so it cannot survive being
    nested under a brand scope. Hoist it; scope everything else.

    Comments are stripped first — the word "@import" appears in this project's own
    theme.css prose, and matching it there produced a stylesheet of English.
    """
    css = _COMMENT_RE.sub("", css)
    imports = "\n".join(m.group(0) for m in _IMPORT_RE.finditer(css))
    return imports, _IMPORT_RE.sub("", css)


def scope_css(css: str, brand: str) -> str:
    """Confine a theme's CSS to `[data-brand="<brand>"]`.

    The gallery holds every brand at once, so one brand's rules must not leak into
    another's. Selectors are prefixed rather than wrapped, because `@scope` and
    nesting are not safe to assume in every browser this may be opened in.
    """
    css = _COMMENT_RE.sub("", css)
    prefix = f':root[data-brand="{brand}"]'
    out: list[str] = []
    for block in re.finditer(r"([^{}]+)\{([^{}]*)\}", css):
        selectors, body = block.group(1).strip(), block.group(2).strip()
        if not selectors or not body:
            continue
        scoped = ", ".join(
            _scope_selector(s.strip(), prefix) for s in selectors.split(",")
        )
        out.append(f"{scoped} {{ {body} }}")
    return "\n".join(out)


# A selector whose first compound is the document root: `:root`, `html`, or either
# qualified (`:root[data-theme=dark]`, `html.dark`). Group 1 is the qualifier.
_ROOT_COMPOUND_RE = re.compile(r"^(?::root|html)(?![\w-])(\S*)")


def _scope_selector(selector: str, prefix: str) -> str:
    """Scope one selector. A root compound merges INTO the scope, never below it.

    `:root[data-theme=dark]` becomes `<prefix>[data-theme=dark]`: the same element,
    further qualified. Prefixed as a descendant it would ask for a root inside the
    root, which never matches, so a brand's dark-mode variables would silently
    never apply.
    """
    root = _ROOT_COMPOUND_RE.match(selector)
    if root:
        return prefix + root.group(1) + selector[root.end() :]
    return f"{prefix} {selector}"


# ── Stencil architecture → editable SVG ────────────────────────────────────
# Both renderings share one pixel frame: the SVG's, padded by PAD.
PAD = 34
# A group sits this far inside its cells, plus one step per nesting level, so a
# nested group's border and title clear its parent's.
GROUP_INSET, GROUP_STEP_SIDE, GROUP_STEP_TOP = 4, 12, 24


def _parent_of(group: Group, by_id: dict[str, Group]) -> Group:
    """A group's parent, which must exist and hold every cell of the group."""
    parent = by_id.get(group.parent or "")
    if parent is None:
        raise SystemExit(
            f"error: unknown parent group {group.parent!r} on {group.id!r}"
        )
    px0, py0, px1, py1 = parent.cells
    x0, y0, x1, y1 = group.cells
    if not (px0 <= x0 <= x1 <= px1 and py0 <= y0 <= y1 <= py1):
        raise SystemExit(f"error: group {group.id!r} spills out of {parent.id!r}")
    return parent


def _group_depths(arch: Arch) -> dict[str, int]:
    """Each group's nesting depth. An unknown parent, category or a group that
    spills out of its parent fails the build."""
    by_id = {g.id: g for g in arch.groups}
    depths: dict[str, int] = {}
    for g in arch.groups:
        if g.category is not None and g.category not in CATEGORIES:
            raise SystemExit(
                f"error: unknown category {g.category!r} on group {g.id!r}"
            )
        depth, cur = 0, g
        while cur.parent is not None:
            depth, cur = depth + 1, _parent_of(cur, by_id)
            if depth > len(arch.groups):
                raise SystemExit(f"error: group {g.id!r} nests inside itself")
        depths[g.id] = depth
    return depths


def _group_rect(g: Group, depth: int) -> tuple[float, float, float, float]:
    """A group's `(x, y, w, h)` in the shared pixel frame."""
    x0, y0, x1, y1 = g.cells
    side = GROUP_INSET + GROUP_STEP_SIDE * depth
    top = GROUP_INSET + GROUP_STEP_TOP * depth
    return (
        x0 * CELL_W + PAD + side,
        y0 * CELL_H + PAD + top,
        (x1 - x0 + 1) * CELL_W - 2 * side,
        (y1 - y0 + 1) * CELL_H - top - side,
    )


def _node_groups(arch: Arch, depths: dict[str, int]) -> dict[str, str]:
    """Node id to the innermost group whose cells hold it."""
    owner: dict[str, str] = {}
    for n in arch.nodes:
        holding = [
            g
            for g in arch.groups
            if g.cells[0] <= n.x <= g.cells[2] and g.cells[1] <= n.y <= g.cells[3]
        ]
        if holding:
            owner[n.id] = max(holding, key=lambda g: depths[g.id]).id
    return owner


def _centre(n: Node) -> tuple[float, float]:
    return (n.x * CELL_W + CELL_W / 2 + PAD, n.y * CELL_H + CELL_H / 2 + PAD)


def _group_style(g: Group) -> str:
    """A drawio container. Colours are `rd:` references, resolved to the current
    brand's hex by the showcase when the file is downloaded."""
    if g.category is None:
        colours = "fillColor=none;strokeColor=rd:edge;dashed=1;"
    else:
        slot = CATEGORIES.index(g.category) + 1
        colours = f"fillColor=rd:cat-{slot}-wash;strokeColor=rd:cat-{slot};"
    return (
        "rounded=1;arcSize=4;absoluteArcSize=1;html=1;whiteSpace=wrap;container=1;"
        "collapsible=0;recursiveResize=0;verticalAlign=top;align=left;spacingLeft=10;"
        f"fontStyle=1;fontSize=11;fontColor=rd:foreground;{colours}"
    )


def _drawio_xml(arch: Arch) -> str:
    """The mxfile source drawio needs to re-open the diagram as editable shapes.

    Each group is a real drawio container cell, emitted parents first; a node's
    geometry is relative to the innermost group holding it, so the containers
    move, resize and select as groups in diagrams.net.
    """
    depths = _group_depths(arch)
    owner = _node_groups(arch, depths)
    origin: dict[str, tuple[float, float]] = {"1": (0.0, 0.0)}
    cells: list[str] = []
    for g in sorted(arch.groups, key=lambda g: depths[g.id]):
        x, y, w, h = _group_rect(g, depths[g.id])
        parent = g.parent or "1"
        ox, oy = origin[parent]
        origin[g.id] = (x, y)
        cells.append(
            f'<mxCell id="g-{g.id}" value={quoteattr(g.label)} style="{_group_style(g)}" '
            f'vertex="1" parent="{"g-" + parent if g.parent else "1"}">'
            f'<mxGeometry x="{x - ox:.0f}" y="{y - oy:.0f}" width="{w:.0f}" '
            f'height="{h:.0f}" as="geometry"/></mxCell>'
        )
    for n in arch.nodes:
        dotted = n.icon.replace("/", ".")
        # Provider-aware round-trip: AWS stencils are the `resourceIcon` shape with a
        # `resIcon`; GCP (and any non-AWS) stencils are referenced as their own shape,
        # so each re-opens in diagrams.net as a first-class shape of its own provider.
        if n.icon.startswith("mxgraph.aws4/"):
            style = (
                "sketch=0;outlineConnect=0;fontColor=#232F3E;gradientColor=none;"
                "fillColor=#232F3E;strokeColor=none;dashed=0;verticalLabelPosition=bottom;"
                "verticalAlign=top;align=center;html=1;fontSize=12;fontStyle=0;"
                f"aspect=fixed;shape=mxgraph.aws4.resourceIcon;resIcon={dotted};"
            )
        else:
            style = (
                "sketch=0;outlineConnect=0;html=1;fontSize=12;verticalLabelPosition=bottom;"
                f"verticalAlign=top;align=center;aspect=fixed;strokeColor=none;shape={dotted};"
            )
        group = owner.get(n.id)
        ox, oy = origin[group] if group else (0.0, 0.0)
        cx, cy = _centre(n)
        cells.append(
            f'<mxCell id="{n.id}" value={quoteattr(n.label)} style="{style}" '
            f'vertex="1" parent="{"g-" + group if group else "1"}">'
            f'<mxGeometry x="{cx - ICON / 2 - ox:.0f}" y="{cy - ICON / 2 - oy:.0f}" '
            f'width="{ICON}" height="{ICON}" as="geometry"/></mxCell>'
        )
    for i, (src, dst, label) in enumerate(arch.edges):
        cells.append(
            f'<mxCell id="e{i}" value={quoteattr(label)} '
            'style="edgeStyle=orthogonalEdgeStyle;rounded=0;html=1;fontSize=10;" '
            f'edge="1" parent="1" source="{src}" target="{dst}">'
            '<mxGeometry relative="1" as="geometry"/></mxCell>'
        )
    return (
        '<mxfile host="app.diagrams.net">'
        f'<diagram name={quoteattr(arch.title)} id="d1">'
        '<mxGraphModel dx="800" dy="600" grid="1" gridSize="10" page="1" '
        'pageWidth="1169" pageHeight="827" math="0" shadow="0">'
        f'<root><mxCell id="0"/><mxCell id="1" parent="0"/>{"".join(cells)}</root>'
        "</mxGraphModel></diagram></mxfile>"
    )


def _group_svg(g: Group, depth: int) -> str:
    """A group as a rounded container with its title inside the top-left corner."""
    x, y, w, h = _group_rect(g, depth)
    if g.category is None:
        paint = 'fill="none" stroke="var(--sc-edge)" stroke-dasharray="6 4"'
    else:
        slot = CATEGORIES.index(g.category) + 1
        cat = f"var(--cat-{slot}, var(--sc-icon))"
        # The 16% wash every categorical container wears, over the page surface.
        paint = f'fill="{cat}" fill-opacity="0.16" stroke="{cat}"'
    return (
        f'<g class="sc-group" data-group="{g.id}">'
        f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="10" '
        f'{paint} stroke-width="1.5"/>'
        f'<text x="{x + 10:.1f}" y="{y + 15:.1f}" font-size="10.5" font-weight="700" '
        'letter-spacing="0.04em" fill="var(--sc-foreground)" font-family="var(--font-sans)">'
        f"{html.escape(g.label)}</text></g>"
    )


def compose_architecture_svg(arch: Arch, stencils: dict[str, dict[str, Any]]) -> str:
    """Render one architecture as an SVG that drawio can re-open and edit.

    Icons are the real vendored stencils. Everything else (groups, labels,
    connectors, arrowheads) is painted with CSS custom properties, so ONE SVG
    serves every brand and both modes, with no re-generation on theme switch.
    """
    nodes = {n.id: n for n in arch.nodes}
    depths = _group_depths(arch)
    cols = max(n.x for n in arch.nodes) + 1
    rows = max(n.y for n in arch.nodes) + 1
    w, h = cols * CELL_W + 2 * PAD, rows * CELL_H + 2 * PAD
    r = ICON / 2

    def port(
        a: tuple[float, float], b: tuple[float, float]
    ) -> tuple[float, float, float, float]:
        """Point on a's boundary facing b, plus the outward unit direction. Edges
        leave and arrive on the side that points at the other node, so they never
        stab through the icon's face."""
        ax, ay = a
        dx, dy = b[0] - ax, b[1] - ay
        if abs(dx) >= abs(dy):
            s = 1.0 if dx > 0 else -1.0
            return ax + (r + 7) * s, ay, s, 0.0
        s = 1.0 if dy > 0 else -1.0
        return ax, ay + (r + 7) * s, 0.0, s

    # Groups first, outermost first: every container sits under its contents.
    parts: list[str] = [
        _group_svg(g, depths[g.id])
        for g in sorted(arch.groups, key=lambda g: depths[g.id])
    ]
    labels: list[tuple[float, float, str]] = []

    # Edges next (they sit UNDER the halos + icons), as smooth curves that depart
    # and arrive along the correct side. A halo behind every icon means the rare
    # edge that passes behind one reads cleanly instead of tangling with it.
    for src, dst, label in arch.edges:
        c1, c2 = _centre(nodes[src]), _centre(nodes[dst])
        sx, sy, sdx, sdy = port(c1, c2)
        tx, ty, tdx, tdy = port(c2, c1)
        k = 52.0
        d = (
            f"M {sx:.1f} {sy:.1f} C {sx + sdx * k:.1f} {sy + sdy * k:.1f}, "
            f"{tx + tdx * k:.1f} {ty + tdy * k:.1f}, {tx:.1f} {ty:.1f}"
        )
        parts.append(
            f'<path d="{d}" fill="none" stroke="var(--sc-edge)" stroke-width="1.4" '
            'opacity="0.85" marker-end="url(#sc-arrow)"/>'
        )
        # Label near the curve's midpoint (average of endpoints and control handles).
        lx = (sx + tx) / 4 + (sx + sdx * k + tx + tdx * k) / 4
        ly = (sy + ty) / 4 + (sy + sdy * k + ty + tdy * k) / 4
        labels.append((lx, ly, label))

    # Label plates on top of the lines, so overlapping labels stay individually legible.
    for lx, ly, label in labels:
        plate_w = len(label) * 5.6 + 10
        parts.append(
            f'<rect x="{lx - plate_w / 2:.1f}" y="{ly - 8:.1f}" width="{plate_w:.1f}" '
            'height="14" rx="3" fill="var(--card)" opacity="0.9"/>'
        )
        parts.append(
            f'<text x="{lx:.1f}" y="{ly + 2.5:.1f}" text-anchor="middle" font-size="9.5" '
            'fill="var(--sc-muted-foreground)" font-family="var(--font-mono)">'
            f"{html.escape(label)}</text>"
        )

    for n in arch.nodes:
        cx, cy = _centre(n)
        entry = stencils.get(n.icon)
        if entry is None:  # a typo must fail the BUILD, not render an empty box
            raise SystemExit(f"error: stencil not found: {n.icon!r}")
        if n.category not in CATEGORIES:
            raise SystemExit(f"error: unknown category {n.category!r} on {n.id!r}")
        slot = CATEGORIES.index(n.category) + 1
        ew, eh = float(entry["w"]), float(entry["h"])
        scale = ICON / max(ew, eh)
        parts.append(
            f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r + 8:.1f}" fill="var(--card)"/>'
        )
        parts.append(
            f'<g transform="translate({cx - ew * scale / 2:.1f},{cy - eh * scale / 2:.1f}) '
            f'scale({scale:.4f})" color="var(--cat-{slot}, var(--sc-icon))">'
            f"{entry['svg']}</g>"
        )
        parts.append(
            f'<text x="{cx}" y="{cy + ICON / 2 + 16}" text-anchor="middle" font-size="11.5" '
            'font-weight="600" fill="var(--sc-foreground)" font-family="var(--font-sans)">'
            f"{html.escape(n.label)}</text>"
        )

    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" '
        f'width="100%" class="sc-arch" content={quoteattr(_drawio_xml(arch))}>'
        '<defs><marker id="sc-arrow" viewBox="0 0 10 10" refX="8" refY="5" '
        'markerWidth="6" markerHeight="6" orient="auto-start-reverse">'
        '<path d="M 0 0 L 10 5 L 0 10 z" fill="var(--sc-edge)"/></marker></defs>'
        f"{''.join(parts)}</svg>"
    )


# ── Assembly ───────────────────────────────────────────────────────────────
def _load_embeddings(path: Path) -> dict[str, Any]:
    """Load a precomputed 3D embedding and attach a tooltip label per point.

    The fixture's baked RGB colours are dropped: topics and clusters are
    categories, so the page colours them from the brand's palette (RD-015).
    """
    data: dict[str, Any] = json.loads(path.read_text(encoding="utf-8"))
    data.pop("clusterColors", None)
    # `topics` maps name -> baked colour; keep only the names, in fixture order,
    # which is the order the topics take palette slots.
    data["topics"] = list(data.get("topics", {}))
    for p in data.get("points", []):
        p.pop("color", None)
        text = p.get("text", "")
        p["label"] = (
            p.get("topic", "") + " · " + (text[:64] + ("…" if len(text) > 64 else ""))
        )
    return data


def seed_path(theme: Theme) -> Path:
    """The seed.css a brand's theme.css was built from: the file beside it."""
    assert theme.path is not None  # every loader records where its theme.css lives
    seed = theme.path.parent / SEED_FILE
    if not seed.is_file():
        raise SystemExit(
            f"error: brand {theme.name!r} has no {SEED_FILE} at {seed}; the theme "
            f"construction is built from the seed.css beside {theme.path}"
        )
    return seed


def build_construction(seed: Path) -> dict[str, Any]:
    """One seed's construction, per mode, from the design-profiles skill (RD-024)."""
    if not PRODUCER.is_file():
        raise SystemExit(
            f"error: the theme construction needs the design-profiles skill installed "
            f"beside richdocs; {PRODUCER} does not exist"
        )
    run = subprocess.run(
        ["bun", str(PRODUCER), "construction", str(seed)],
        capture_output=True,
        text=True,
        check=False,
    )
    if run.returncode:
        raise SystemExit(
            f"error: design-profiles could not build {seed}:\n{run.stderr.strip()}"
        )
    built: dict[str, Any] = json.loads(run.stdout)
    return built


def brand_values(theme: Theme) -> dict[str, dict[str, str]]:
    """Every theme.css colour as hex, per mode, canvas surfaces aside."""
    return {
        mode: {
            key: css_hex(value)
            for key, value in values.items()
            if is_colour(value) and not key.startswith(tuple(f"{s}-" for s in SURFACES))
        }
        for mode, values in theme_vars(theme).items()
    }


def brand_construction(theme: Theme) -> dict[str, Any]:
    """A brand's construction, rebuilt from its seed.css and held to its theme.css.

    Every colour the rebuild writes must equal the brand's theme.css colour in
    both modes; anything else means theme.css was not built from this seed.
    """
    seed = seed_path(theme)
    built = build_construction(seed)
    shipped = brand_values(theme)
    for mode, data in built.items():
        stale = sorted(
            role
            for role, hex_ in data["values"].items()
            if shipped[mode].get(role) != css_hex(hex_)
        )
        if stale:
            raise SystemExit(
                f"error: {theme.path} is stale for its seed.css ({seed}); rebuild "
                f"with design-profiles. {mode} differs at: {', '.join(stale[:8])}"
                + (f" and {len(stale) - 8} more" if len(stale) > 8 else "")
            )
    return built


def brand_constructions(themes: list[Theme]) -> dict[str, Any]:
    """Each shown brand's construction, by brand name; a brand without one fails."""
    return {t.name: brand_construction(t) for t in themes}


def build_payload(
    themes: list[Theme], *, build_id: str, single: bool
) -> dict[str, object]:
    """Everything the showcase bundle needs, as one JSON block (RD-007)."""
    stencils = load_stencils(DEFAULT_ZIP)
    return {
        "buildId": build_id,
        "single": single,
        # The gallery opens on the skill's default brand (RD-011), whose own
        # defaultTheme then picks the mode. A gallery without it opens on the first.
        "defaultBrand": (
            DEFAULT_THEME
            if any(t.name == DEFAULT_THEME for t in themes)
            else themes[0].name
        ),
        "cdn": {
            "mermaid": CDN["mermaid"],
            "cytoscape": CDN["cytoscape"],
            "dagre": CDN["dagre"],
            "cytoscapeDagre": CDN["cytoscape-dagre"],
            "plotly": CDN["plotly"],
            "deckgl": CDN["deckgl"],
            "maplibre": CDN["maplibre"],
            "maplibreCss": CDN["maplibreCss"],
            "duckdb": CDN["duckdb"],
        },
        "categories": CATEGORIES,
        "embeddings": {
            "local": _load_embeddings(EMB_LOCAL),
            "global": _load_embeddings(EMB_GLOBAL),
        },
        "brands": [
            {
                "name": t.name,
                "kind": t.kind,
                # The canvases read the scoped theme.css on the page; the audit
                # sections need both modes at once, so they read these.
                "values": brand_values(t),
            }
            for t in themes
        ],
        "construction": brand_constructions(themes),
        "architectures": [
            {
                "title": a.title,
                "caption": a.caption,
                "svg": compose_architecture_svg(a, stencils),
            }
            for a in ARCHITECTURES
        ],
    }


def _embed_json(value: object) -> str:
    return json.dumps(value).replace("</", "<\\/")


def opening_mode(theme: Theme) -> str:
    """The mode a brand opens in: its theme.css --default-mode, else dark."""
    return default_mode(theme) or "dark"


def build_html(themes: list[Theme], *, build_id: str, single: bool) -> str:
    imports: list[str] = []
    scoped: list[str] = []
    for t in themes:
        imp, rest = split_imports(page_css(t.css))
        if imp:
            imports.append(imp)
        # A single-brand artifact still gets scoped CSS: the scope simply always
        # matches. That keeps one code path, and keeps the two outputs identical
        # in everything but which brands are present.
        scoped.append(scope_css(rest, t.name))

    payload = build_payload(themes, build_id=build_id, single=single)
    opening = next(t for t in themes if t.name == payload["defaultBrand"])
    default_theme = opening_mode(opening)
    subs = {
        "{{TITLE}}": (
            f"{themes[0].name} {'theme ' if themes[0].kind == 'theme' else ''}showcase"
            if single
            else "Theme showcase: all brands"
        ),
        "{{DEFAULT_BRAND}}": html.escape(str(payload["defaultBrand"]), quote=True),
        # The bundle sets the mode again from the same theme.css; this only
        # keeps the first paint from flashing the other mode.
        "{{DEFAULT_THEME}}": "light" if default_theme == "light" else "dark",
        "{{THEME_IMPORTS}}": "\n".join(imports),
        "{{THEME_CSS}}": "\n".join(scoped),
        "{{SHOWCASE_BUNDLE_CSS}}": SHOWCASE_BUNDLE_CSS.read_text(encoding="utf-8"),
        "{{SHOWCASE_BUNDLE_JS}}": _script_safe(
            SHOWCASE_BUNDLE_JS.read_text(encoding="utf-8")
        ),
        "{{PAYLOAD}}": _embed_json(payload),
    }
    out = SHOWCASE_HTML.read_text(encoding="utf-8")
    for k, v in subs.items():
        out = out.replace(k, v)
    return out


# ── CLI ────────────────────────────────────────────────────────────────────
def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="showcase.py",
        description=(
            "Generate a theme showcase: every brand, the brands you name, or one "
            "brand alone."
        ),
    )
    parser.add_argument(
        "--theme",
        action="append",
        default=[],
        help=(
            "Show this theme. Repeatable. One brand alone gets no switcher and "
            "nothing from any other brand. With no --theme or --profile, the page "
            "is a gallery of all installed themes "
            f"(available: {', '.join(available_themes()) or 'none installed'})."
        ),
    )
    parser.add_argument(
        "--profile",
        action="append",
        default=[],
        help=(
            "Show this design profile, as the brand '<name> profile'. Repeatable. "
            "Resolved like md2html.py --profile; a name that resolves nowhere fails."
        ),
    )
    parser.add_argument(
        "--seed-css",
        action="append",
        default=[],
        metavar="NAME=PATH",
        help=(
            "Show a theme.css by path (such as a design-profiles build) as the "
            "brand '<NAME> seed.css'. Its seed.css must sit beside it. Repeatable."
        ),
    )
    parser.add_argument(
        "--all",
        action="store_true",
        help=(
            "Add every installed theme, so each profile sits beside the theme of "
            "the same name."
        ),
    )
    parser.add_argument(
        "--out",
        default=str(DEFAULT_OUT),
        help=f"Output directory (default: {DEFAULT_OUT})",
    )
    return parser


def load_showcase_profile(name: str) -> Theme:
    """A design profile as a showcase brand, named apart from the theme it may mirror."""
    theme = load_profile(name)
    assert theme is not None  # an explicit name either resolves or raises
    return theme._replace(name=f"{name} profile")


def load_seed_css(spec: str) -> Theme:
    """`NAME=PATH`: a theme.css used alone, as the brand '<NAME> seed.css'."""
    name, sep, path = spec.partition("=")
    if not sep or not name or not path:
        print(f"error: --seed-css wants NAME=PATH, got {spec!r}", file=sys.stderr)
        raise SystemExit(1)
    return read_css_file(Path(path), name=f"{name} seed.css", kind="css")


def place_after_namesake(themes: list[Theme], extra: Theme, suffix: str) -> None:
    """Insert a variant after its namesake and any variants already placed there."""
    base = extra.name.removesuffix(suffix)
    at = len(themes)
    for i, t in enumerate(themes):
        if t.name == base or t.name.startswith(base + " "):
            at = i + 1
    themes.insert(at, extra)


def select_brands(args: argparse.Namespace) -> list[Theme]:
    """The brands to show, each profile and seed.css placed after its namesake theme."""
    seeds = getattr(args, "seed_css", [])
    names = list(args.theme)
    if args.all or not (args.theme or args.profile or seeds):
        names += [n for n in available_themes() if n not in names]
    themes = [load_theme(n) for n in gallery_order(names)]
    for profile in map(load_showcase_profile, args.profile):
        place_after_namesake(themes, profile, " profile")
    for seed in map(load_seed_css, seeds):
        place_after_namesake(themes, seed, " seed.css")
    if not themes:
        print(f"error: no themes installed under {THEMES_DIR}", file=sys.stderr)
        raise SystemExit(1)
    return themes


def output_stem(themes: list[Theme], args: argparse.Namespace) -> str:
    """`showcase` or `showcase-profiles` for a gallery, else the brands shown."""
    seeds = getattr(args, "seed_css", [])
    if args.all or not (args.theme or args.profile or seeds):
        return (
            "showcase-compare"
            if seeds
            else "showcase-profiles"
            if args.profile
            else "showcase"
        )
    return "showcase-" + "-".join(t.name.replace(" ", "-") for t in themes)


def main(args: argparse.Namespace) -> None:
    themes = select_brands(args)
    single = len(themes) == 1
    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)
    path = out_dir / f"{output_stem(themes, args)}.html"
    path.write_text(
        build_html(themes, build_id=make_build_id(), single=single),
        encoding="utf-8",
    )
    which = (
        themes[0].name
        if single
        else f"{len(themes)} brands: " + ", ".join(t.name for t in themes)
    )
    print(f"wrote {path} ({which})")
    print("note: self-contained apart from pinned CDN libs — serve it or open it.")


if __name__ == "__main__":  # pragma: no cover
    main(build_parser().parse_args())
