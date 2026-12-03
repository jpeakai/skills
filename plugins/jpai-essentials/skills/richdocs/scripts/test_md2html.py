#!/usr/bin/env python3
# /// script
# requires-python = ">=3.12"
# dependencies = ["pytest>=8.0", "pytest-cov>=4.0"]
# ///
"""Tests for md2html.py — real files, real template string ops."""

from __future__ import annotations

import json
import re
import subprocess
import sys
from argparse import Namespace
from datetime import UTC, datetime
from pathlib import Path

import pytest

import md2html
import profile_resolver
from md2html import git_context, output_report, serve_commands

DOC_MD = "# Title\n\nSome `</script>` text.\n\n```mermaid\ngraph LR; a-->b\n```\n"

# A minimal theme.css in the producer's shape: one :root, one .dark.
THEME_CSS = (
    '@import url("https://fonts.googleapis.com/css2?family=Inter");\n'
    ":root {\n  --background: #ffffff;\n  --card: oklch(0.97 0 0);\n"
    "  --link: var(--background);\n  --default-mode: dark;\n}\n"
    ".dark {\n  --background: #000000;\n  --card: rgb(17 17 17 / 1);\n}\n"
)


@pytest.fixture(autouse=True)
def _no_user_profiles(monkeypatch: pytest.MonkeyPatch, tmp_path: Path) -> None:
    """A real ~/.design-profiles/.default-profile must never leak into a test."""
    monkeypatch.setenv("HOME", str(tmp_path / "home"))


@pytest.fixture
def doc(tmp_path: Path) -> Path:
    path = tmp_path / "mydoc.md"
    path.write_text(DOC_MD, encoding="utf-8")
    return path


@pytest.fixture
def theme() -> md2html.Theme:
    return md2html.load_theme(md2html.DEFAULT_THEME)


def _args(doc: Path, out: Path, **overrides: object) -> Namespace:
    base: dict[str, object] = {
        "doc": str(doc),
        "out": str(out),
        "inline": False,
        "title": None,
        "serve_hint": False,
        "theme": None,
        "profile": None,
        "lint_config": False,
        "theme_css": None,
    }
    base.update(overrides)
    return Namespace(**base)


def _page(theme: md2html.Theme, markdown: str | None = None) -> str:
    return md2html.build_html(
        build_id="B", title="T", source="doc.md", theme=theme, markdown=markdown
    )


def _bundle_start(html: str) -> int:
    return html.index(
        md2html._script_safe(md2html.VIEWER_BUNDLE_JS.read_text(encoding="utf-8"))
    )


# ── Pure helpers ────────────────────────────────────────────────────────────
def test_make_build_id_format() -> None:
    fixed = datetime(2026, 7, 7, 3, 15, 0, tzinfo=UTC)
    assert md2html.make_build_id(fixed) == "20260707T031500Z"
    assert len(md2html.make_build_id()) == 16


def test_viewer_bundle_has_no_template_placeholders() -> None:
    """RD-007: only the shell carries `{{...}}`; the generated bundle reads #rd-config."""
    js = md2html.VIEWER_BUNDLE_JS.read_text(encoding="utf-8")
    css = md2html.VIEWER_BUNDLE_CSS.read_text(encoding="utf-8")
    assert "{{" not in js
    assert "{{" not in css
    assert "</style" not in css.lower()
    assert "rd-config" in js


def test_viewer_bundle_is_a_classic_script() -> None:
    """md2html inlines the bundle into a classic <script>, so it must be an IIFE."""
    js = md2html.VIEWER_BUNDLE_JS.read_text(encoding="utf-8")
    assert not re.search(r"^\s*(import|export)\s", js, re.MULTILINE)


def test_script_and_style_safe_escape_their_closers() -> None:
    assert md2html._script_safe('x="</SCRIPT>"') == 'x="<\\/SCRIPT>"'
    assert md2html._script_safe("a</b") == "a</b"
    assert md2html._style_safe("a{content:'</style>'}") == "a{content:'<\\/style>'}"


def test_build_config_carries_everything_the_viewer_needs() -> None:
    cfg = md2html.build_config(build_id="B1", source="doc.md", title="Doc")
    assert cfg["buildId"] == "B1"
    assert cfg["source"] == "doc.md"
    assert cfg["title"] == "Doc"  # the React header renders it
    assert set(cfg["cdn"]) == {
        "highlight",
        "cytoscape",
        "dagre",
        "cytoscapeDagre",
        "plotly",
        "deckgl",
        "maplibre",
        "maplibreCss",
        "duckdb",
    }
    # The theme is the page's own theme.css, never a config value (RD-010).
    assert set(cfg) == {"buildId", "source", "title", "cdn"}


def test_viewer_pins_mermaid_12_exactly() -> None:
    # The viewer's Mermaid pin stands on its own (RD-005): an exact release
    # of the IIFE build, which sets the `mermaid` global the viewer reads.
    assert re.fullmatch(
        r"https://cdn\.jsdelivr\.net/npm/mermaid@12\.\d+\.\d+/dist/mermaid\.min\.js",
        md2html.CDN["mermaid"],
    )


def test_lint_commands_never_pin_a_version() -> None:
    # Every instruction runs the published lint unpinned, so agents always
    # get its current rules.
    skill_dir = Path(__file__).parent.parent
    docs = [skill_dir / "SKILL.md", *sorted((skill_dir / "resources").rglob("*.md"))]
    for doc in docs:
        text = doc.read_text(encoding="utf-8")
        assert not re.search(r"remark-lint-slopstopper@\d", text), doc


# ── Colour ──────────────────────────────────────────────────────────────────
@pytest.mark.parametrize(
    ("text", "expected"),
    [
        ("#ABCDEF", "#abcdef"),
        ("#11223344", "#11223344"),
        ("rgb(255 192 0 / 1)", "#ffc000"),
        ("rgb(255, 0, 0)", "#ff0000"),
        ("rgba(0 0 0 / 0.5)", "#00000080"),
        ("rgb(100% 0% 0%)", "#ff0000"),
        ("oklch(1 0 0)", "#ffffff"),
        ("oklch(0 0 0)", "#000000"),
        ("oklch(62.8% 0.2577 29.23)", "#ff0000"),
        ("oklch(0.5 0 0 / 50%)", "#63636380"),
    ],
)
def test_css_hex_converts_theme_css_colours(text: str, expected: str) -> None:
    assert md2html.css_hex(text) == expected
    assert md2html.is_colour(text)


@pytest.mark.parametrize("text", ["base", '"Inter", sans-serif', "8px", "hsl(0 0% 0%)"])
def test_css_hex_refuses_what_is_not_a_theme_css_colour(text: str) -> None:
    assert not md2html.is_colour(text)
    with pytest.raises(ValueError, match="not a theme.css colour"):
        md2html.css_hex(text)


# ── Lint canvas: page-backed colours are scored on the brand's page (RD-017) ──
def test_the_viewer_draws_diagrams_on_the_card_variable() -> None:
    # lint_canvas_config scores on `--card` because this is where the viewer
    # draws a diagram. If the canvas background moves, the flags must move too.
    css = md2html.VIEWER_BUNDLE_CSS.read_text(encoding="utf-8")
    canvas = re.search(r"\.rd-canvas\{([^}]*)\}", css)
    assert canvas, "the viewer bundle CSS has no .rd-canvas rule"
    assert "background:var(--card)" in canvas.group(1)
    js = md2html.VIEWER_BUNDLE_JS.read_text(encoding="utf-8")
    assert "rd-canvas rd-" in js


@pytest.mark.parametrize("name", md2html.available_themes())
def test_lint_config_names_each_brand_card(name: str) -> None:
    theme = md2html.load_theme(name)
    modes = profile_resolver.read_theme(theme.css)
    plugin, options = md2html.lint_canvas_config(theme)["plugins"][0]
    assert Path(plugin).is_file()
    assert options["options"]["canvas"] == {
        mode: md2html.css_hex(modes[mode]["card"]) for mode in ("light", "dark")
    }


def test_lint_config_crashes_on_a_theme_without_a_card() -> None:
    bare = md2html.Theme(name="bare", css=":root { --background: #fff; }")
    with pytest.raises(KeyError, match="card"):
        md2html.lint_canvas_config(bare)


def test_main_lint_config_prints_the_flags_and_renders_nothing(
    doc: Path, tmp_path: Path, capsys: pytest.CaptureFixture[str], theme: md2html.Theme
) -> None:
    md2html.main(_args(doc, tmp_path, theme="osakanights", lint_config=True))
    out = capsys.readouterr().out.strip()
    assert json.loads(out) == md2html.lint_canvas_config(theme)
    assert not (tmp_path / "mydoc.html").exists()


def test_skill_gate_runs_the_default_brand_canvas() -> None:
    # The mandated gate spells out the default theme's flags, so an agent that
    # renders with no --theme scores on the page the reader sees.
    scripts = Path(__file__).parent
    skill = (scripts.parent / "SKILL.md").read_text()
    assert "bunx @jpeakai/remark-lint-slopstopper SOURCE.md --config" in skill
    assert "--lint-config" in skill
    change = (scripts.parent / "resources" / "change-documents.md").read_text()
    assert "--lint-config" in change


# ── Page assembly ───────────────────────────────────────────────────────────
def test_block_renderers_ship_inside_the_bundle(theme: md2html.Theme) -> None:
    """The viewer uses jpeakai/ui viz/rich-canvas and viz/rich-cytoscape, not the classic globals."""
    html = _page(theme)
    assert "function rdRenderDeckGL(" not in html
    assert "function rdRenderCytoscape(" not in html
    js = md2html.VIEWER_BUNDLE_JS.read_text(encoding="utf-8")
    assert "rich-canvas-error" in js
    assert "rich-cytoscape-hover" in js


def test_sidebar_and_zoom_ship_inside_the_bundle(theme: md2html.Theme) -> None:
    """The viewer uses the jpeakai/ui docs components, not the showcase's classic helpers."""
    html = _page(theme)
    assert html.index('id="rd-config"') < _bundle_start(html)
    assert "function rdInitToc(" not in html
    assert "function rdInitZoom(" not in html
    js = md2html.VIEWER_BUNDLE_JS.read_text(encoding="utf-8")
    assert "richdocs-toc" in js
    assert "diagram-zoom-expand" in js
    # Every page numbers its headings unless the source already does (structure.py).
    assert "data-toc-number" in js


@pytest.mark.parametrize("inline", [False, True])
def test_every_output_mode_ships_the_sidebar_shell(
    inline: bool, theme: md2html.Theme
) -> None:
    """The sidebar is generated, never post-processed, in both output modes."""
    html = _page(theme, "# A\n## B\n### C\n" if inline else None)
    assert '<nav id="rd-toc" aria-label="Contents">' in html
    # The React header renders the toggle into this mount; web/richdocs-ui's
    # Header test pins its id and aria-controls.
    assert '<div id="rd-header-root"></div>' in html
    # The header is sticky; a sticky box only sticks inside its parent, so the
    # mount must drop out of the box tree or the header scrolls away with it.
    assert "#rd-header-root{display:contents}" in html
    assert html.index('id="rd-header-root"') < html.index('id="rd-toc"')
    assert html.index('id="rd-toc"') < html.index('id="rd-article"')
    # The sidebar and fold styles arrive with the bundle CSS (RD-020).
    assert ".toc-sidebar-fold-body[hidden]" in html
    assert 'class="rd-layout toc-sidebar-layout"' in html
    assert "{{" not in html.split("<body>", 1)[1].split('id="rd-config"', 1)[0]


def test_embed_json_escapes_script_close() -> None:
    embedded = md2html._embed_json("x</script><script>alert(1)")
    assert "</script" not in embedded
    assert "<\\/script" in embedded


def test_multi_file_page_fetches_its_markdown(theme: md2html.Theme) -> None:
    html = _page(theme)
    assert "{{" not in html
    assert '"source": "doc.md"' in html  # arrives via the #rd-config block
    assert "__DOC_MD__ =" not in html
    for url in md2html.CDN.values():
        assert url in html


def test_inline_page_embeds_the_markdown_safely(theme: md2html.Theme) -> None:
    html = _page(theme, "hello </script> world")
    assert "window.__DOC_MD__ = " in html
    assert "__DOC_TOKENS__" not in html
    assert "hello <\\/script> world" in html
    # No raw </script> from embedded payloads may appear before the real closer.
    # The bundle is set aside first: React's DOM code holds an unclosed
    # "<script" string literal, which opens no tag.
    page = html.replace(
        md2html._script_safe(md2html.VIEWER_BUNDLE_JS.read_text(encoding="utf-8")), ""
    )
    assert page.count("</script>") == page.count("<script")
    assert "</script" not in html[_bundle_start(html) :].split("</script>", 1)[0]


def test_the_default_mode_is_baked_into_the_pre_paint_script() -> None:
    """A theme.css --default-mode pins the initial theme before first paint."""
    dark = md2html.Theme(name="d", css=THEME_CSS)
    assert md2html.default_mode(dark) == "dark"
    assert 't = "dark";' in _page(dark)
    # Unset leaves the placeholder empty, so the prefers-color-scheme branch runs.
    plain = md2html.Theme(name="p", css=":root { --default-mode: dusk; }")
    assert md2html.default_mode(plain) == ""
    html = _page(plain)
    assert 't = "";' in html
    assert "prefers-color-scheme" in html


def test_theme_css_follows_the_bundle_css_with_dark_on_data_theme() -> None:
    theme = md2html.Theme(name="t", css=THEME_CSS)
    html = _page(theme)
    css = md2html.page_css(THEME_CSS)
    assert ":root[data-theme=dark] {\n  --background: #000000;" in css
    assert ".dark {" not in css
    assert html.index(
        md2html.VIEWER_BUNDLE_CSS.read_text(encoding="utf-8")
    ) < html.index(css)
    # The webfont @import is the first rule of its own <style>, so it applies.
    assert "<style>" + css in html


def test_assembled_html_inlines_every_asset(theme: md2html.Theme) -> None:
    html = _page(theme)
    assert md2html.VIEWER_BUNDLE_CSS.read_text(encoding="utf-8") in html
    assert (
        md2html._script_safe(md2html.VIEWER_BUNDLE_JS.read_text(encoding="utf-8"))
        in html
    )
    assert '<script type="application/json" id="rd-config">' in html


# ── Named themes ────────────────────────────────────────────────────────────
def test_available_themes_are_the_prebuilt_theme_css_files() -> None:
    themes = md2html.available_themes()
    assert themes == sorted(
        ["fernline", "freshgreens", "locomotif", "osakanights", "v2ai"]
    )
    for name in themes:
        folder = md2html.THEMES_DIR / name
        # theme.css, and the seed.css it was built from for the showcase (RD-024).
        assert sorted(p.name for p in folder.iterdir()) == ["seed.css", "theme.css"], (
            name
        )


def test_every_built_in_theme_carries_what_the_viewer_reads() -> None:
    """Chrome, fonts and every canvas surface, in both modes (design-profiles DT-007, DT-017)."""
    for name in md2html.available_themes():
        theme = md2html.load_theme(name)
        assert theme.kind == "theme"
        assert "@import url(" in theme.css, f"{name} loads no web font"
        for mode, vars_ in md2html.theme_vars(theme).items():
            for key in (
                "background",
                "foreground",
                "card",
                "primary",
                "link",
                "border",
                "font-sans",
                "font-heading",
                "font-mono",
                "radius",
            ):
                assert key in vars_, f"{name}/{mode} has no --{key}"
            for surface in ("plotly", "cytoscape", "deckgl", "mermaid"):
                assert profile_resolver.surface(vars_, surface), (
                    f"{name}/{mode} has no {surface}"
                )


def test_themes_are_real_files_not_symlinks() -> None:
    """A built-in theme is self-contained (RD-010): never a link out of the skill."""
    for name in md2html.available_themes():
        css = md2html.THEMES_DIR / name / "theme.css"
        assert not css.is_symlink(), f"{name} theme.css is a symlink"


def test_load_theme_unknown_name_crashes_loudly() -> None:
    """escalators-not-stairs: a typo'd theme must fail, never silently fall back."""
    with pytest.raises(SystemExit) as excinfo:
        md2html.load_theme("nope")
    assert "unknown theme" in str(excinfo.value)
    assert "osakanights" in str(excinfo.value)  # lists what IS available


def test_default_theme_is_osakanights_and_installed() -> None:
    assert md2html.DEFAULT_THEME == "osakanights"
    assert "osakanights" in md2html.available_themes()


def _write_override_theme(root: Path, name: str, marker: str) -> None:
    d = root / name
    d.mkdir(parents=True)
    (d / "theme.css").write_text(f"/* {marker} */\n{THEME_CSS}", encoding="utf-8")


def test_project_override_shadows_the_builtin_of_the_same_name(tmp_path: Path) -> None:
    """A project theme dir supersedes the skill's built-in of the same name (RD-011)."""
    _write_override_theme(tmp_path, "osakanights", "OVERRIDDEN")
    theme = md2html.load_theme("osakanights", project_dir=tmp_path)
    assert theme.path == tmp_path / "osakanights" / "theme.css"
    assert "OVERRIDDEN" in theme.css


def test_project_only_theme_is_discoverable_and_loadable(tmp_path: Path) -> None:
    _write_override_theme(tmp_path, "projectbrand", "PROJECT")
    names = md2html.available_themes(project_dir=tmp_path)
    assert "projectbrand" in names  # project-only theme surfaces
    assert "osakanights" in names  # built-ins still present
    assert (
        md2html.load_theme("projectbrand", project_dir=tmp_path).name == "projectbrand"
    )


def test_missing_override_dir_leaves_only_builtins(tmp_path: Path) -> None:
    """With no override dir the search collapses to the built-in set — self-contained."""
    absent = tmp_path / "nope"
    assert md2html.theme_search_dirs(project_dir=absent) == [md2html.THEMES_DIR]
    assert "osakanights" in md2html.available_themes(project_dir=absent)


def test_load_theme_refuses_retired_css_variables(tmp_path: Path) -> None:
    """A project theme.css still on `--rd-*` names fails with the rename (RD-013)."""
    theme = tmp_path / "acme"
    theme.mkdir()
    (theme / "theme.css").write_text(
        "h2 { color: var(--rd-link); border-color: var(--rd-border); }",
        encoding="utf-8",
    )
    with pytest.raises(SystemExit) as err:
        md2html.load_theme("acme", tmp_path)
    message = str(err.value)
    assert "--rd-link -> --link" in message
    assert "--rd-border -> --border" in message


def test_no_shipped_css_reads_retired_variables() -> None:
    """Nothing defines `--rd-*` any more, so no built-in theme or asset may read one."""
    skill = Path(__file__).resolve().parent.parent
    sources = [
        p
        for p in sorted(skill.glob("assets/*.*"))
        if p.suffix in {".css", ".html", ".js"}
    ] + sorted(skill.glob("resources/themes/*/theme*.css"))
    offenders = [
        str(p.relative_to(skill))
        for p in sources
        if md2html.LEGACY_CSS_VAR.search(p.read_text(encoding="utf-8"))
    ]
    assert offenders == []


# ── Theme resolution: --theme-css, --profile, --theme, default ───────────────
def _store_profile(root: Path, name: str = "brand") -> Path:
    target = root / ".design-profiles" / name
    target.mkdir(parents=True)
    (target / "theme.css").write_text(THEME_CSS, encoding="utf-8")
    return target / "theme.css"


def test_resolve_theme_precedence(tmp_path: Path) -> None:
    project, home = tmp_path / "project", tmp_path / "home"
    kw = {"project": project, "home": home}
    # Nothing asked for and no default profile: the default brand.
    fallback = md2html.resolve_theme(**kw)
    assert (fallback.name, fallback.kind) == ("osakanights", "theme")
    _store_profile(project)
    (project / ".design-profiles" / ".default-profile").write_text(
        "brand\n", encoding="utf-8"
    )
    default = md2html.resolve_theme(**kw)
    assert (default.name, default.kind) == ("brand", "profile")
    # An explicit theme is a choice the default profile never overrides.
    assert md2html.resolve_theme(theme="v2ai", **kw).name == "v2ai"
    # An explicit profile wins over a theme, and a theme.css path over both.
    assert md2html.resolve_theme(profile="brand", theme="v2ai", **kw).kind == "profile"
    css = project / ".design-profiles" / "brand" / "theme.css"
    picked = md2html.resolve_theme(theme_css=str(css), profile="brand", **kw)
    assert (picked.kind, picked.path) == ("css", css)
    with pytest.raises(profile_resolver.ProfileError, match="resolves nowhere"):
        md2html.resolve_theme(profile="ghost", **kw)


def test_theme_css_missing_file_exits_1(doc: Path, tmp_path: Path) -> None:
    with pytest.raises(SystemExit) as excinfo:
        md2html.main(_args(doc, tmp_path, theme_css=str(tmp_path / "nope.css")))
    assert excinfo.value.code == 1


# ── Output writers ──────────────────────────────────────────────────────────
def test_write_page_multi_file(doc: Path, tmp_path: Path, theme: md2html.Theme) -> None:
    out_dir = tmp_path / "out"
    html_path = md2html.write_page(
        doc, out_dir, theme, inline=False, title="My Doc", build_id="B123"
    )
    assert html_path == out_dir / "mydoc.html"
    assert sorted(p.name for p in out_dir.iterdir()) == ["mydoc.html", "mydoc.md"]
    assert (out_dir / "mydoc.md").read_text(encoding="utf-8") == DOC_MD
    html = html_path.read_text(encoding="utf-8")
    assert '"buildId": "B123"' in html  # the React header renders it from #rd-config
    assert "<title>My Doc</title>" in html


def test_write_page_inline(doc: Path, tmp_path: Path, theme: md2html.Theme) -> None:
    out_dir = tmp_path / "out"
    html_path = md2html.write_page(
        doc, out_dir, theme, inline=True, title="T", build_id="B"
    )
    html = html_path.read_text(encoding="utf-8")
    assert "window.__DOC_MD__ = " in html
    assert "graph LR" in html
    assert [p.name for p in out_dir.iterdir()] == ["mydoc.html"]


def test_write_page_same_dir_source(tmp_path: Path, theme: md2html.Theme) -> None:
    """Doc already living in the out dir must not be copied onto itself."""
    doc = tmp_path / "inplace.md"
    doc.write_text("# hi\n", encoding="utf-8")
    html_path = md2html.write_page(
        doc, tmp_path, theme, inline=False, title="T", build_id="B"
    )
    assert html_path.is_file()
    assert doc.read_text(encoding="utf-8") == "# hi\n"


def test_two_themed_docs_in_one_dir_keep_their_own_brand(tmp_path: Path) -> None:
    """REGRESSION: a shared theme file once let one doc clobber another's brand.

    Each page now carries its own theme.css inline, so nothing is shared.
    """
    out = tmp_path / "out"
    for stem, name in (("alpha", "osakanights"), ("beta", "v2ai")):
        src = tmp_path / f"{stem}.md"
        src.write_text("# x\n", encoding="utf-8")
        md2html.main(_args(src, out, theme=name))
    alpha = (out / "alpha.html").read_text(encoding="utf-8")
    beta = (out / "beta.html").read_text(encoding="utf-8")
    assert "Fraunces" in alpha and "Fraunces" not in beta
    assert "Outfit" in beta and "Outfit" not in alpha


# ── main() ──────────────────────────────────────────────────────────────────
def test_main_multi_prints_worktree_report(
    doc: Path, tmp_path: Path, capsys: pytest.CaptureFixture[str]
) -> None:
    out_dir = tmp_path / "out"
    md2html.main(_args(doc, out_dir))
    out = capsys.readouterr().out
    assert "── richdoc output" in out
    assert "slug     : mydoc" in out
    assert "file:// blocks fetch" in out
    assert "serve.py" in out
    assert "python3 -m http.server" in out
    assert str((out_dir / "mydoc.html").resolve()) in out
    assert "theme: osakanights (" in out
    assert "Fraunces" in (out_dir / "mydoc.html").read_text(encoding="utf-8")


def test_main_inline(
    doc: Path, tmp_path: Path, capsys: pytest.CaptureFixture[str]
) -> None:
    out_dir = tmp_path / "out"
    md2html.main(_args(doc, out_dir, inline=True, title="Custom"))
    assert "self-contained" in capsys.readouterr().out
    assert "<title>Custom</title>" in (out_dir / "mydoc.html").read_text(
        encoding="utf-8"
    )


def test_main_renders_with_a_profile_and_says_so(
    doc: Path,
    tmp_path: Path,
    capsys: pytest.CaptureFixture[str],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.chdir(tmp_path)
    _store_profile(tmp_path)
    out = tmp_path / "out"
    md2html.main(_args(doc, out, profile="brand"))
    assert "profile: brand (" in capsys.readouterr().out
    html = (out / "mydoc.html").read_text(encoding="utf-8")
    assert "fonts.googleapis.com/css2?family=Inter" in html
    assert 't = "dark";' in html


def test_main_theme_css_renders_with_that_file(
    doc: Path, tmp_path: Path, capsys: pytest.CaptureFixture[str]
) -> None:
    css = tmp_path / "brand" / "theme.css"
    css.parent.mkdir()
    css.write_text(THEME_CSS, encoding="utf-8")
    md2html.main(_args(doc, tmp_path / "out", theme_css=str(css)))
    assert "css: brand (" in capsys.readouterr().out
    html = (tmp_path / "out" / "mydoc.html").read_text(encoding="utf-8")
    assert ":root[data-theme=dark] {\n  --background: #000000;" in html


def test_main_missing_doc_exits_1(
    tmp_path: Path, capsys: pytest.CaptureFixture[str]
) -> None:
    with pytest.raises(SystemExit) as excinfo:
        md2html.main(_args(tmp_path / "nope.md", tmp_path))
    assert excinfo.value.code == 1
    assert "markdown file not found" in capsys.readouterr().err


def test_build_parser_defaults() -> None:
    args = md2html.build_parser().parse_args(["doc.md"])
    assert args.doc == "doc.md"
    assert args.out == str(md2html.DEFAULT_OUT)
    assert args.inline is False
    # Theme inputs are unset by default; resolve_theme supplies DEFAULT_THEME.
    assert args.theme is None and args.profile is None and args.theme_css is None
    assert args.title is None
    assert args.serve_hint is False
    with pytest.raises(SystemExit):
        md2html.build_parser().parse_args(["doc.md", "--tokens", "x.json"])


# ── Worktree-aware output report ────────────────────────────────────────────
def test_git_context_reports_worktree_root_and_branch(tmp_path: Path) -> None:
    subprocess.run(["git", "-C", str(tmp_path), "init", "-q"], check=True)
    subprocess.run(
        ["git", "-C", str(tmp_path), "checkout", "-q", "-b", "feature-x"], check=True
    )
    # A real worktree has at least one commit; an unborn branch has no resolvable
    # HEAD, so seed an identity + empty commit to mirror the live case.
    subprocess.run(
        [
            "git",
            "-C",
            str(tmp_path),
            "-c",
            "user.email=t@t",
            "-c",
            "user.name=t",
            "commit",
            "-q",
            "--allow-empty",
            "-m",
            "init",
        ],
        check=True,
    )
    html = tmp_path / "doc.html"
    html.write_text("x", encoding="utf-8")
    root, branch = git_context(html)
    assert root is not None and Path(root).resolve() == tmp_path.resolve()
    assert branch == "feature-x"


def test_git_context_returns_none_outside_a_git_worktree(tmp_path: Path) -> None:
    html = tmp_path / "doc.html"
    html.write_text("x", encoding="utf-8")
    assert git_context(html) == (None, None)


def test_output_report_has_slug_absolute_paths_and_serve_commands(
    tmp_path: Path,
) -> None:
    source = tmp_path / "a.md"
    source.write_text("# a", encoding="utf-8")
    out = tmp_path / "out"
    out.mkdir()
    html = out / "a.html"
    html.write_text("x", encoding="utf-8")
    report = output_report(
        source=source, html_path=html, extras=[out / "a.md"], slug="a", mode_note="test"
    )
    assert "slug     : a" in report
    assert str(html.resolve()) in report
    assert str(source.resolve()) in report
    assert "python3 -m http.server" in report
    assert "--directory" in report


def test_serve_commands_point_at_the_absolute_dir_and_slug(tmp_path: Path) -> None:
    cmds = serve_commands(tmp_path, "mydoc", port=9001)
    joined = "\n".join(cmds)
    assert str(tmp_path.resolve()) in joined
    assert "http://localhost:9001/mydoc.html" in joined


if __name__ == "__main__":  # pragma: no cover
    script_dir = str(Path(__file__).parent.resolve())
    base_args = [__file__, "-v", "--rootdir", script_dir, "-o", "addopts="]
    sys.exit(pytest.main(base_args + sys.argv[1:]))
