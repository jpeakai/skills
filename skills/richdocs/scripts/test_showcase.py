#!/usr/bin/env python3
# /// script
# requires-python = ">=3.12"
# dependencies = ["pytest>=8.0", "pytest-cov>=4.0"]
# ///
"""Tests for showcase.py — real assets, real stencils, real substitution."""

from __future__ import annotations

import re
import subprocess
import sys
import xml.etree.ElementTree as ET
from argparse import Namespace
from pathlib import Path

import pytest

import md2html
import showcase

# A design profile is the producer's theme.css; the built-in osakanights is one.
PROFILE_FIXTURE = md2html.THEMES_DIR / "osakanights" / "theme.css"
SEED_FIXTURE = PROFILE_FIXTURE.parent / "seed.css"


def _install_profile(folder: Path) -> None:
    """A profile folder as design-profiles leaves it: seed.css and its theme.css."""
    folder.mkdir(parents=True, exist_ok=True)
    (folder / "theme.css").write_bytes(PROFILE_FIXTURE.read_bytes())
    (folder / "seed.css").write_bytes(SEED_FIXTURE.read_bytes())


def _build_seed(folder: Path, seed: str) -> Path:
    """Build a seed.css with the design-profiles skill; returns its theme.css."""
    folder.mkdir(parents=True, exist_ok=True)
    (folder / "seed.css").write_text(seed, encoding="utf-8")
    subprocess.run(
        ["bun", str(showcase.PRODUCER), "build", str(folder / "seed.css")],
        capture_output=True,
        check=True,
    )
    return folder / "theme.css"


def _args(
    out: Path,
    theme: str | None = None,
    *,
    profile: list[str] | None = None,
    all: bool = False,
    seed_css: list[str] | None = None,
) -> Namespace:
    return Namespace(
        out=str(out),
        theme=[theme] if theme else [],
        profile=profile or [],
        all=all,
        seed_css=seed_css or [],
    )


@pytest.fixture
def profile_store(monkeypatch: pytest.MonkeyPatch, tmp_path: Path) -> Path:
    """A project holding one design profile, `acme`, and no user profiles."""
    project = tmp_path / "project"
    _install_profile(project / ".design-profiles" / "acme")
    monkeypatch.setenv("HOME", str(tmp_path / "home"))
    monkeypatch.chdir(project)
    return project


# ── CSS scoping ─────────────────────────────────────────────────────────────
def test_split_imports_hoists_only_imports() -> None:
    css = "@import url('a.css');\nmain h1 { color: red; }\n@import url('b.css');"
    imports, rest = showcase.split_imports(css)
    assert imports.count("@import") == 2
    assert "@import" not in rest
    assert "main h1" in rest


def test_split_imports_survives_semicolons_inside_the_url() -> None:
    """REGRESSION: a Google Fonts URL carries semicolons in its weight list.

    `@import[^;]+;` truncated at the FIRST semicolon inside the URL, emitting a
    broken rule. No webfont loaded; the page fell back to a generic serif — which
    looks like the real face at a glance, so it survived review.
    """
    url = (
        "https://fonts.googleapis.com/css2"
        "?family=Fraunces:opsz,wght@9..144,400;9..144,700"
        "&family=Fira+Sans:wght@400;700&display=swap"
    )
    imports, rest = showcase.split_imports(f"@import url('{url}');\np {{ margin: 0; }}")
    assert url in imports  # the WHOLE url, not a prefix
    assert imports.rstrip().endswith(");")
    assert "@import" not in rest


def test_split_imports_ignores_the_word_import_inside_a_comment() -> None:
    """REGRESSION: the word "@import" in theme.css prose was matched and hoisted,
    producing a stylesheet made of English."""
    css = "/* This file must @import the webfiles. */\n@import url('real.css');\np { margin: 0; }"
    imports, _rest = showcase.split_imports(css)
    assert imports.count("@import") == 1
    assert "webfiles" not in imports
    assert "real.css" in imports


def test_every_theme_import_is_a_complete_rule() -> None:
    """The gate: a truncated @import silently kills every webfont in the brand."""
    for name in md2html.available_themes():
        theme = md2html.load_theme(name)
        imports, _ = showcase.split_imports(theme.css)
        if not imports:
            continue
        for line in imports.splitlines():
            assert line.startswith("@import url("), line
            assert line.rstrip().endswith(");"), f"{name}: truncated @import -> {line}"


def test_scope_css_confines_a_brand_to_its_own_scope() -> None:
    scoped = showcase.scope_css("main h1 { color: red; }\np, li { margin: 0; }", "acme")
    assert ':root[data-brand="acme"] main h1' in scoped
    # every selector in a comma list gets scoped, not just the first
    assert ':root[data-brand="acme"] p' in scoped
    assert ':root[data-brand="acme"] li' in scoped


def test_scope_css_anchors_root_to_the_scope_itself() -> None:
    """`:root { --x: 1 }` must land ON the scope, not on a descendant of it."""
    scoped = showcase.scope_css(":root { --x: 1px; }", "acme")
    assert ':root[data-brand="acme"] { --x: 1px; }' in scoped
    assert ':root[data-brand="acme"] :root' not in scoped


@pytest.mark.parametrize(
    ("selector", "expected"),
    [
        (":root[data-theme=dark]", ':root[data-brand="acme"][data-theme=dark]'),
        (":root.dark", ':root[data-brand="acme"].dark'),
        ("html[data-theme=dark]", ':root[data-brand="acme"][data-theme=dark]'),
        (
            ":root[data-theme=dark] main h2",
            ':root[data-brand="acme"][data-theme=dark] main h2',
        ),
    ],
)
def test_scope_css_merges_a_compound_root_into_the_scope(
    selector: str, expected: str
) -> None:
    """A mode selector qualifies the root itself, so it must merge into the scope.

    `:root[data-brand="acme"] :root[data-theme=dark]` asks for a root inside the
    root, which never matches: the brand's dark variables silently never apply.
    """
    scoped = showcase.scope_css(f"{selector} {{ --x: 1px; }}", "acme")
    assert f"{expected} {{ --x: 1px; }}" in scoped
    assert " :root" not in scoped and " html" not in scoped


def test_scoped_profile_dark_block_applies_in_dark_mode(tmp_path: Path) -> None:
    """A shadcn-shaped profile's `.dark` block reaches the gallery's dark mode."""
    profile = tmp_path / ".design-profiles" / "acme" / "theme.css"
    profile.parent.mkdir(parents=True)
    profile.write_text(
        ":root {\n  --background: white;\n}\n.dark {\n  --background: black;\n}\n",
        encoding="utf-8",
    )
    theme = md2html.load_profile("acme", project=tmp_path, home=tmp_path / "home")
    assert theme is not None
    scoped = showcase.scope_css(md2html.page_css(theme.css), theme.name)
    assert ':root[data-brand="acme"] { --background: white; }' in scoped
    assert (
        ':root[data-brand="acme"][data-theme=dark] { --background: black; }' in scoped
    )


def test_no_asset_uses_the_primary_fill_as_text_colour() -> None:
    """`--primary` is a FILL with no text-contrast duty (RD-013).

    No contrast check scores it as text, so text set in it is unchecked. A brand
    whose dark fill is deep (a shadcn `primary`) renders that text unreadable.
    Text takes `--link`; the fill is only for backgrounds, borders and rules.
    Covers the shared assets and every built-in theme's own CSS.
    """
    text_in_fill = re.compile(r"(?<![\w-])color\s*:\s*var\(--primary(?![\w-])")
    skill = Path(__file__).resolve().parent.parent
    sources = [
        p
        for p in sorted(skill.glob("assets/*.*"))
        if p.suffix in {".css", ".html", ".js"}
    ] + sorted(skill.glob("resources/themes/*/theme.css"))
    offenders = [
        f"{path.relative_to(skill)}:{n}"
        for path in sources
        for n, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1)
        if text_in_fill.search(line)
    ]
    assert offenders == []


def test_scope_css_drops_comments() -> None:
    assert "secret" not in showcase.scope_css("/* secret */ p { margin: 0; }", "a")


# ── Stencil architecture ────────────────────────────────────────────────────
def test_every_referenced_stencil_exists() -> None:
    """A typo'd stencil id must fail the BUILD, not render an empty box."""
    stencils = showcase.load_stencils(showcase.DEFAULT_ZIP)
    for arch in showcase.ARCHITECTURES:
        for node in arch.nodes:
            assert node.icon in stencils, node.icon


def test_unknown_stencil_crashes_the_build() -> None:
    stencils = showcase.load_stencils(showcase.DEFAULT_ZIP)
    bad = showcase.Arch(
        title="x",
        caption="",
        nodes=[showcase.Node("n", "n", "nope/nope", 0, 0, "Compute")],
        edges=[],
    )
    with pytest.raises(SystemExit, match="stencil not found"):
        showcase.compose_architecture_svg(bad, stencils)


def test_architecture_svg_is_drawio_editable() -> None:
    stencils = showcase.load_stencils(showcase.DEFAULT_ZIP)
    by_title = {a.title: a for a in showcase.ARCHITECTURES}
    aws = next(
        a for a in showcase.ARCHITECTURES if a.nodes[0].icon.startswith("mxgraph.aws4/")
    )
    gcp = next(
        a for a in showcase.ARCHITECTURES if a.nodes[0].icon.startswith("mxgraph.gcp2/")
    )

    aws_svg = showcase.compose_architecture_svg(aws, stencils)
    assert aws_svg.startswith("<svg")
    # drawio re-opens a diagram from the `content` attribute; without it the SVG
    # is a flat picture and the "editable" claim is a lie.
    assert "content=" in aws_svg
    assert "&lt;mxfile" in aws_svg or "<mxfile" in aws_svg
    assert "mxgraph.aws4.resourceIcon" in aws_svg  # real AWS shapes, not images
    assert "resIcon=mxgraph.aws4." in aws_svg

    # GCP stencils round-trip as their OWN provider shape, not an AWS resourceIcon.
    gcp_svg = showcase.compose_architecture_svg(gcp, stencils)
    assert "shape=mxgraph.gcp2." in gcp_svg
    assert "resIcon=mxgraph.gcp2" not in gcp_svg  # never an AWS wrapper on a GCP icon
    assert by_title  # both diagrams present and titled


def _mxfile(arch: showcase.Arch) -> ET.Element:
    return ET.fromstring(showcase._drawio_xml(arch))


def _assert_container(cell: ET.Element, g: showcase.Group) -> None:
    style = cell.get("style", "")
    assert "container=1" in style
    assert cell.get("parent") == (f"g-{g.parent}" if g.parent else "1")
    if g.category:
        slot = showcase.CATEGORIES.index(g.category) + 1
        assert f"fillColor=rd:cat-{slot}-wash" in style
    else:
        assert "fillColor=none" in style


def test_drawio_groups_are_real_container_cells() -> None:
    """Each group re-opens in diagrams.net as a container holding its nodes."""
    for arch in showcase.ARCHITECTURES:
        assert arch.groups, f"{arch.title} has no compound nodes"
        cells = {c.get("id"): c for c in _mxfile(arch).iter("mxCell")}
        for g in arch.groups:
            _assert_container(cells[f"g-{g.id}"], g)
        # Parents precede children, or drawio drops the child.
        order = [c.get("id") for c in _mxfile(arch).iter("mxCell")]
        grouped = [
            c for c in cells.values() if (c.get("parent") or "").startswith("g-")
        ]
        assert all(
            order.index(c.get("parent")) < order.index(c.get("id")) for c in grouped
        )
        assert {c.get("id") for c in grouped} & {n.id for n in arch.nodes}


def test_drawio_node_takes_its_innermost_group() -> None:
    gcp = showcase.ARCHITECTURES[0]
    cells = {c.get("id"): c for c in _mxfile(gcp).iter("mxCell")}
    assert cells["agent"].get("parent") == "g-run"
    assert (
        cells["vertex"].get("parent") == "g-project"
    )  # in the project, no inner group
    assert cells["browser"].get("parent") == "1"  # outside every group
    # Child geometry is relative to its container, so it lands inside it.
    geo = cells["agent"].find("mxGeometry")
    assert geo is not None
    run = next(g for g in gcp.groups if g.id == "run")
    _, _, w, h = showcase._group_rect(run, 1)
    assert 0 <= float(geo.get("x", "-1")) <= w
    assert 0 <= float(geo.get("y", "-1")) <= h


def test_architecture_svg_draws_each_group_with_its_wash() -> None:
    stencils = showcase.load_stencils(showcase.DEFAULT_ZIP)
    for arch in showcase.ARCHITECTURES:
        svg = showcase.compose_architecture_svg(arch, stencils)
        for g in arch.groups:
            assert f'data-group="{g.id}"' in svg
        assert 'fill-opacity="0.16"' in svg
        # Containers sit under every icon.
        assert svg.index('class="sc-group"') < svg.index("<circle")


def test_a_bad_group_fails_the_build() -> None:
    stencils = showcase.load_stencils(showcase.DEFAULT_ZIP)
    node = showcase.Node("x", "X", showcase.ARCHITECTURES[0].nodes[0].icon, 0, 0, "AI")
    for groups, message in [
        ([showcase.Group("a", "A", (0, 0, 0, 0), "Nope")], "unknown category"),
        ([showcase.Group("a", "A", (0, 0, 0, 0), parent="zz")], "unknown parent"),
        (
            [
                showcase.Group("p", "P", (0, 0, 0, 0)),
                showcase.Group("c", "C", (0, 0, 1, 0), parent="p"),
            ],
            "spills out",
        ),
    ]:
        bad = showcase.Arch("t", "c", [node], [], groups)
        with pytest.raises(SystemExit, match=message):
            showcase.compose_architecture_svg(bad, stencils)


# ── Assembly ────────────────────────────────────────────────────────────────
def test_gallery_embeds_every_installed_brand(tmp_path: Path) -> None:
    showcase.main(_args(tmp_path))
    html = (tmp_path / "showcase.html").read_text(encoding="utf-8")
    assert "{{" not in html
    assert '"single": false' in html
    for name in md2html.available_themes():
        assert f'"name": "{name}"' in html
        assert f':root[data-brand="{name}"]' in html


def test_single_theme_artifact_contains_no_other_brand(tmp_path: Path) -> None:
    """--theme means that brand ALONE: no switcher, no other brand's tokens or CSS."""
    names = md2html.available_themes()
    assert len(names) >= 2, "need >=2 themes to prove isolation"
    mine, other = names[0], names[1]

    showcase.main(_args(tmp_path, theme=mine))
    html = (tmp_path / f"showcase-{mine}.html").read_text(encoding="utf-8")
    assert '"single": true' in html
    assert f'"name": "{mine}"' in html
    assert other not in html


def test_a_profile_alone_is_a_single_brand_showcase(
    profile_store: Path, tmp_path: Path
) -> None:
    showcase.main(_args(tmp_path, profile=["acme"]))
    html = (tmp_path / "showcase-acme-profile.html").read_text(encoding="utf-8")
    assert '"single": true' in html
    assert '"name": "acme profile", "kind": "profile"' in html
    assert "<title>acme profile showcase</title>" in html
    for name in md2html.available_themes():
        assert f'"name": "{name}"' not in html


def test_all_places_each_profile_beside_its_namesake_theme(
    profile_store: Path, tmp_path: Path
) -> None:
    """A profile compares best next to the theme it mirrors, so it follows that theme."""
    store = profile_store / ".design-profiles"
    _install_profile(store / "osakanights")
    args = _args(tmp_path, profile=["osakanights", "acme"], all=True)
    names = [t.name for t in showcase.select_brands(args)]
    themes = showcase.gallery_order(md2html.available_themes())
    at = names.index("osakanights")
    assert names[at + 1] == "osakanights profile"
    assert names[-1] == "acme profile"  # no namesake: it closes the gallery
    assert [n for n in names if not n.endswith(" profile")] == themes

    showcase.main(args)
    html = (tmp_path / "showcase-profiles.html").read_text(encoding="utf-8")
    assert '"single": false' in html
    assert '"name": "osakanights profile", "kind": "profile"' in html


def test_unknown_profile_crashes_loudly(profile_store: Path, tmp_path: Path) -> None:
    with pytest.raises(SystemExit, match="resolves nowhere"):
        showcase.main(_args(tmp_path, profile=["nope"]))


def test_unknown_theme_crashes_loudly(tmp_path: Path) -> None:
    with pytest.raises(SystemExit, match="unknown theme"):
        showcase.main(_args(tmp_path, theme="nope"))


def test_showcase_bundle_has_no_template_placeholders() -> None:
    """RD-007: only the shell carries placeholders, never the generated bundle."""
    assert "{{" not in showcase.SHOWCASE_BUNDLE_JS.read_text(encoding="utf-8")
    assert "{{" not in showcase.SHOWCASE_BUNDLE_CSS.read_text(encoding="utf-8")
    shell = showcase.SHOWCASE_HTML.read_text(encoding="utf-8")
    for placeholder in ["{{PAYLOAD}}", "{{SHOWCASE_BUNDLE_JS}}", "{{THEME_CSS}}"]:
        assert placeholder in shell


def test_showcase_opens_in_the_default_brand_mode(tmp_path: Path) -> None:
    """The first paint already wears the opening brand and its own mode."""
    showcase.main(_args(tmp_path))
    html = (tmp_path / "showcase.html").read_text(encoding="utf-8")
    mode = md2html.default_mode(md2html.load_theme(md2html.DEFAULT_THEME)) or "dark"
    assert (
        f'<html lang="en" data-brand="{md2html.DEFAULT_THEME}" data-theme="{mode}">'
        in html
    )


def test_gallery_order_puts_the_listed_brands_first() -> None:
    assert showcase.gallery_order(
        ["fernline", "freshgreens", "locomotif", "osakanights", "v2ai"]
    ) == [
        "osakanights",
        "v2ai",
        "freshgreens",
        "locomotif",
        "fernline",
    ]
    # The gallery shows exactly the built-in themes, in that order.
    assert showcase.gallery_order(md2html.available_themes()) == showcase.GALLERY_ORDER
    # Unlisted brands follow A-Z; listed brands that are absent are skipped.
    assert showcase.gallery_order(["zeta", "v2ai", "acme"]) == ["v2ai", "acme", "zeta"]


def test_gallery_opens_on_the_default_brand() -> None:
    """osakanights (dark-native) first, whatever the alphabetical order (RD-011)."""
    themes = [md2html.load_theme(n) for n in md2html.available_themes()]
    assert (
        showcase.build_payload(themes, build_id="B", single=False)["defaultBrand"]
        == md2html.DEFAULT_THEME
    )
    others = [t for t in themes if t.name != md2html.DEFAULT_THEME]
    assert (
        showcase.build_payload(others, build_id="B", single=False)["defaultBrand"]
        == others[0].name
    )


def test_every_architecture_node_takes_a_palette_slot() -> None:
    """draw.io icons are tinted by category slot, and an unknown category fails the build."""
    stencils = showcase.load_stencils(showcase.DEFAULT_ZIP)
    arch = showcase.ARCHITECTURES[0]
    assert len(showcase.CATEGORIES) <= 8  # one slot each in an eight-colour palette
    svg = showcase.compose_architecture_svg(arch, stencils)
    for n in arch.nodes:
        slot = showcase.CATEGORIES.index(n.category) + 1
        assert f"var(--cat-{slot}" in svg
    bad = showcase.Arch(
        arch.title,
        arch.caption,
        [showcase.Node("x", "X", arch.nodes[0].icon, 0, 0, "Nope")],
        [],
    )
    with pytest.raises(SystemExit, match="unknown category"):
        showcase.compose_architecture_svg(bad, stencils)


def test_embeddings_drop_baked_colours() -> None:
    """Topics and clusters are categories, coloured from the palette in the page."""
    emb = showcase._load_embeddings(showcase.EMB_LOCAL)
    assert "clusterColors" not in emb
    assert all("color" not in p for p in emb["points"])
    assert emb["topics"] == [
        "cloud-infra",
        "cooking",
        "astronomy",
        "finance",
        "music-theory",
        "marine-biology",
    ]


def test_showcase_shares_the_viewer_components(tmp_path: Path) -> None:
    """The UI Build gives both pages the same jpeakai/ui components, so they cannot drift."""
    name = md2html.available_themes()[0]
    showcase.main(_args(tmp_path, theme=name))
    html = (tmp_path / f"showcase-{name}.html").read_text(encoding="utf-8")
    assert '<nav id="rd-toc" aria-label="Contents">' in html
    # The classic globals are gone; the registry components ship in the bundle.
    for classic in [
        "function rdInitToc(",
        "function rdInitZoom(",
        "function rdRenderCytoscape(",
    ]:
        assert classic not in html
    js = showcase.SHOWCASE_BUNDLE_JS.read_text(encoding="utf-8")
    for marker in [
        "rd-toc-toggle",
        "diagram-zoom-expand",
        "rich-canvas-error",
        "rich-cytoscape-hover",
    ]:
        assert marker in js
    # The payload is parsed before the bundle that reads it.
    assert html.index('id="sc-payload"') < html.index("rich-cytoscape-hover")
    assert "</script" not in js.replace("<\\/script", "")
    assert "{{" not in html


def test_build_parser_defaults() -> None:
    args = showcase.build_parser().parse_args([])
    assert (args.theme, args.profile, args.all) == ([], [], False)
    assert args.out == str(showcase.DEFAULT_OUT)


if __name__ == "__main__":  # pragma: no cover
    script_dir = str(Path(__file__).parent.resolve())
    base_args = [__file__, "-v", "--rootdir", script_dir, "-o", "addopts="]
    sys.exit(pytest.main(base_args + sys.argv[1:]))


SEED_CSS = (
    ":root {\n  --primary: #3366cc;\n  --default-mode: light;\n}\n"
    "main h2 { color: var(--link); }\n"
)


def test_seed_css_brands_sit_after_their_theme_and_profile(
    profile_store: Path, tmp_path: Path
) -> None:
    """theme, then seed.json profile, then seed.css: one brand's three sources together."""
    store = profile_store / ".design-profiles"
    _install_profile(store / "osakanights")
    css = _build_seed(tmp_path / "seed", SEED_CSS)
    args = _args(
        tmp_path,
        profile=["osakanights"],
        all=True,
        seed_css=[f"osakanights={css}", f"solo={css}"],
    )
    names = [t.name for t in showcase.select_brands(args)]
    at = names.index("osakanights")
    assert names[at : at + 3] == [
        "osakanights",
        "osakanights profile",
        "osakanights seed.css",
    ]
    assert names[-1] == "solo seed.css"

    showcase.main(args)
    html = (tmp_path / "showcase-compare.html").read_text(encoding="utf-8")
    assert '"solo seed.css": {"light": {"nodes": [' in html
    assert '"name": "osakanights seed.css", "kind": "css", "values": {' in html
    # .dark became the provider's data-theme, then the brand scope merged into it.
    assert ':root[data-brand="osakanights seed.css"][data-theme=dark]' in html
    assert ':root[data-brand="osakanights seed.css"] main h2' in html


def test_a_seed_css_brand_alone_opens_in_its_default_mode(tmp_path: Path) -> None:
    css = _build_seed(tmp_path / "seed", SEED_CSS)
    showcase.main(_args(tmp_path, seed_css=[f"acme={css}"]))
    html = (tmp_path / "showcase-acme-seed.css.html").read_text(encoding="utf-8")
    assert "<title>acme seed.css showcase</title>" in html
    assert 'data-theme="light"' in html


def test_seed_css_without_a_default_mode_opens_dark(tmp_path: Path) -> None:
    css = tmp_path / "theme.css"
    css.write_text(":root { --background: #fff; }\n", encoding="utf-8")
    theme = showcase.load_seed_css(f"acme={css}")
    assert showcase.opening_mode(theme) == "dark"


def test_seed_css_spec_needs_a_name_and_a_path() -> None:
    with pytest.raises(SystemExit):
        showcase.load_seed_css("no-equals-sign")


# ── Theme construction ──────────────────────────────────────────────────────
def test_every_gallery_brand_carries_its_seed_construction() -> None:
    themes = [md2html.load_theme(n) for n in md2html.available_themes()]
    built = showcase.brand_constructions(themes)
    for name in md2html.available_themes():
        modes = built[name]
        for mode in ("light", "dark"):
            data = modes[mode]
            ids = {n["id"] for n in data["nodes"]}
            assert {"categorical-NN", "background", "card"} <= ids
            for link in data["links"]:
                assert link["source"] in ids and link["target"] in ids
            assert data["values"]["card-foreground"].startswith("#")


def test_brand_values_are_the_theme_css_colours_as_hex() -> None:
    """The audit sections read the brand's own theme.css, both modes, surfaces aside."""
    theme = md2html.load_theme("v2ai")
    values = showcase.brand_values(theme)
    raw = md2html.theme_vars(theme)
    for mode in ("light", "dark"):
        v = values[mode]
        assert v["card"] == md2html.css_hex(raw[mode]["card"])
        assert {"categorical-01", "palette-01-1", "sidebar", "border-strong"} <= set(v)
        assert not [k for k in v if k.startswith(showcase.SURFACES)]
        assert "font-sans" not in v and "default-mode" not in v
    assert values["light"]["background"] != values["dark"]["background"]


def test_construction_carries_only_the_brands_shown() -> None:
    names = md2html.available_themes()
    built = showcase.brand_constructions([md2html.load_theme(names[0])])
    assert list(built) == [names[0]]


def test_construction_values_are_the_theme_css_colours() -> None:
    """The rebuild is held to the shipped theme.css, colour for colour."""
    theme = md2html.load_theme("v2ai")
    built = showcase.brand_construction(theme)
    shipped = showcase.brand_values(theme)
    for mode in ("light", "dark"):
        values = built[mode]["values"]
        assert len(values) >= 100
        assert {k: md2html.css_hex(v) for k, v in values.items()} == {
            k: shipped[mode][k] for k in values
        }


def test_profile_construction_is_keyed_by_brand(profile_store: Path) -> None:
    """A profile mirroring a theme keeps its own construction beside the theme's."""
    _install_profile(profile_store / ".design-profiles" / "osakanights")
    themes = [
        md2html.load_theme("osakanights"),
        showcase.load_showcase_profile("osakanights"),
    ]
    assert list(showcase.brand_constructions(themes)) == [
        "osakanights",
        "osakanights profile",
    ]


def test_a_brand_without_its_seed_css_fails_with_the_path(profile_store: Path) -> None:
    seed = profile_store / ".design-profiles" / "acme" / "seed.css"
    seed.rename(seed.with_suffix(".bak"))
    theme = showcase.load_showcase_profile("acme")
    with pytest.raises(SystemExit, match=re.escape(str(seed))):
        showcase.brand_constructions([theme])


def test_a_seed_edited_after_its_build_fails_as_stale(tmp_path: Path) -> None:
    css = _build_seed(tmp_path / "acme", SEED_CSS)
    (tmp_path / "acme" / "seed.css").write_text(
        SEED_CSS.replace("#3366cc", "#aa3355"), encoding="utf-8"
    )
    theme = showcase.load_seed_css(f"acme={css}")
    with pytest.raises(SystemExit, match="stale for its seed.css"):
        showcase.brand_constructions([theme])


def test_a_seed_the_producer_refuses_fails_loudly(tmp_path: Path) -> None:
    css = _build_seed(tmp_path / "acme", SEED_CSS)
    (tmp_path / "acme" / "seed.css").write_text(
        ":root { --primary: nope; }\n", encoding="utf-8"
    )
    theme = showcase.load_seed_css(f"acme={css}")
    with pytest.raises(SystemExit, match="could not build"):
        showcase.brand_constructions([theme])


def test_a_missing_design_profiles_skill_fails_with_its_path(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """The construction is the installed producer's job (RD-024); no producer, no page."""
    missing = tmp_path / "design-profiles/scripts/profiles.ts"
    monkeypatch.setattr(showcase, "PRODUCER", missing)
    with pytest.raises(SystemExit, match=re.escape(str(missing))):
        showcase.build_construction(tmp_path / "seed.css")
