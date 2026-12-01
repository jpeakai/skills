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

PROFILE_FIXTURE = (
    Path(__file__).parent / "testdata" / "osakanights" / "design-tokens.json"
)

DOC_MD = "# Title\n\nSome `</script>` text.\n\n```mermaid\ngraph LR; a-->b\n```\n"


@pytest.fixture(autouse=True)
def _no_user_profiles(monkeypatch: pytest.MonkeyPatch, tmp_path: Path) -> None:
    """A real ~/.design-profiles/.default-profile must never leak into a test."""
    monkeypatch.setenv("HOME", str(tmp_path / "home"))


@pytest.fixture
def doc(tmp_path: Path) -> Path:
    path = tmp_path / "mydoc.md"
    path.write_text(DOC_MD, encoding="utf-8")
    return path


def _args(doc: Path, out: Path, **overrides: object) -> Namespace:
    base: dict[str, object] = {
        "doc": str(doc),
        "out": str(out),
        "inline": False,
        "tokens": str(md2html.DEFAULT_TOKENS),
        "title": None,
        "serve_hint": False,
        "theme": None,
        "profile": None,
        "lint_config": False,
        "theme_css": None,
    }
    base.update(overrides)
    return Namespace(**base)


# ── Pure helpers ────────────────────────────────────────────────────────────
def test_make_build_id_format() -> None:
    fixed = datetime(2026, 7, 7, 3, 15, 0, tzinfo=UTC)
    assert md2html.make_build_id(fixed) == "20260707T031500Z"
    assert len(md2html.make_build_id()) == 16


def test_viewer_bundle_has_no_template_placeholders() -> None:
    """ADR-008: only the shell carries `{{...}}`; the generated bundle reads #rd-config."""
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


def test_script_safe_escapes_script_close() -> None:
    assert md2html._script_safe('x="</SCRIPT>"') == 'x="<\\/SCRIPT>"'
    assert md2html._script_safe("a</b") == "a</b"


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
    assert cfg["fallbackTokens"] == md2html.FALLBACK_TOKENS


def test_lint_and_viewer_use_the_same_mermaid_version() -> None:
    # Theme inheritance changes across versions. The lint scores sequence
    # colours with the Mermaid release it pins exactly, so its verdict stands
    # for the rendered colours only when the viewer loads that same release
    # (ADR-026). The lint version is pinned once, as a devDependency, and the
    # lockfile records the Mermaid that version depends on.
    scripts = Path(__file__).parent
    lint = json.loads((scripts / "package.json").read_text())["devDependencies"][
        "@jpeakai/remark-lint-slopstopper"
    ]
    locked = re.search(
        r'^\s*"@jpeakai/remark-lint-slopstopper": \["@jpeakai/remark-lint-slopstopper@([^"]+)".*$',
        (scripts / "bun.lock").read_text(),
        re.MULTILINE,
    )
    assert locked, (
        "bun.lock has no @jpeakai/remark-lint-slopstopper entry: run bun install"
    )
    assert locked.group(1) == lint
    mermaid = re.search(r'"mermaid": "([^"]+)"', locked.group(0))
    assert mermaid, "the locked lint entry names no mermaid dependency"
    assert md2html.CDN["mermaid"].endswith(
        f"mermaid@{mermaid.group(1)}/dist/mermaid.min.js"
    )
    # The mandated gate runs that same lint version, so the check above is
    # about the lint an agent actually runs.
    skill = (scripts.parent / "SKILL.md").read_text()
    assert f"bunx @jpeakai/remark-lint-slopstopper@{lint} SOURCE.md" in skill
    assert not re.search(r"(bunx|npx -y) @jpeakai/remark-lint-slopstopper(?!@)", skill)


# ── Lint canvas: page-backed colours are scored on the brand's page (ADR-027) ──
def test_the_viewer_draws_mermaid_on_the_surface_token() -> None:
    # lint_canvas_config scores on `surface` because this is where the viewer
    # draws a diagram. If the canvas background moves, the flags must move too.
    css = md2html.VIEWER_BUNDLE_CSS.read_text(encoding="utf-8")
    canvas = re.search(r"\.rd-canvas\{([^}]*)\}", css)
    assert canvas, "the viewer bundle CSS has no .rd-canvas rule"
    assert "background:var(--card)" in canvas.group(1)
    js = md2html.VIEWER_BUNDLE_JS.read_text(encoding="utf-8")
    assert "rd-canvas rd-" in js
    assert re.search(r"\[`--card`,\w+\.card\]", js), (
        "the card token no longer sets --card"
    )


@pytest.mark.parametrize("name", md2html.available_themes())
def test_lint_config_name_each_brand_surface(name: str) -> None:
    theme = md2html.load_theme(name)
    tokens = json.loads(theme.tokens_path.read_text(encoding="utf-8"))
    config = md2html.lint_canvas_config(theme.tokens_path)
    plugin, options = config["plugins"][0]
    assert Path(plugin).is_file()
    assert options["options"]["canvas"] == {
        mode: tokens["themes"][mode]["card"] for mode in ("light", "dark")
    }


def test_lint_config_crash_on_a_brandpack_without_a_card(tmp_path: Path) -> None:
    tokens = tmp_path / "design-tokens.json"
    tokens.write_text(
        json.dumps({"themes": {"light": {"background": "#ffffff"}, "dark": {}}})
    )
    with pytest.raises(KeyError, match="card"):
        md2html.lint_canvas_config(tokens)


def test_main_lint_config_prints_the_flags_and_renders_nothing(
    doc: Path, tmp_path: Path, capsys: pytest.CaptureFixture[str]
) -> None:
    md2html.main(_args(doc, tmp_path, theme="osakanights", lint_config=True))
    out = capsys.readouterr().out.strip()
    theme = md2html.load_theme("osakanights")
    assert json.loads(out) == md2html.lint_canvas_config(theme.tokens_path)
    assert not (tmp_path / "mydoc.html").exists()


def test_skill_gate_runs_the_default_brand_canvas() -> None:
    # The mandated gate spells out the default theme's flags, so an agent that
    # renders with no --theme scores on the page the reader sees.
    scripts = Path(__file__).parent
    lint = json.loads((scripts / "package.json").read_text())["devDependencies"][
        "@jpeakai/remark-lint-slopstopper"
    ]
    skill = (scripts.parent / "SKILL.md").read_text()
    assert f"bunx @jpeakai/remark-lint-slopstopper@{lint} SOURCE.md --config" in skill
    assert "--lint-config" in skill
    change = (scripts.parent / "resources" / "change-documents.md").read_text()
    assert "--lint-config" in change


def _bundle_start(html: str) -> int:
    return html.index(
        md2html._script_safe(md2html.VIEWER_BUNDLE_JS.read_text(encoding="utf-8"))
    )


def test_block_renderers_ship_inside_the_bundle() -> None:
    """The viewer uses jpeakai/ui viz/rich-canvas and viz/rich-cytoscape, not the classic globals."""
    html = md2html.build_multi_html(build_id="B", title="T", source="doc.md")
    assert "function rdRenderDeckGL(" not in html
    assert "function rdRenderCytoscape(" not in html
    js = md2html.VIEWER_BUNDLE_JS.read_text(encoding="utf-8")
    assert "rich-canvas-error" in js
    assert "rich-cytoscape-hover" in js


def test_sidebar_and_zoom_ship_inside_the_bundle() -> None:
    """The viewer uses the jpeakai/ui docs components, not the showcase's classic helpers."""
    html = md2html.build_multi_html(build_id="B", title="T", source="doc.md")
    assert html.index('id="rd-config"') < _bundle_start(html)
    assert "function rdInitToc(" not in html
    assert "function rdInitZoom(" not in html
    js = md2html.VIEWER_BUNDLE_JS.read_text(encoding="utf-8")
    assert "richdocs-toc" in js
    assert "diagram-zoom-expand" in js
    # Every page numbers its headings unless the source already does (structure.py).
    assert "data-toc-number" in js


@pytest.mark.parametrize("inline", [False, True])
def test_every_output_mode_ships_the_sidebar_shell(inline: bool) -> None:
    """The sidebar is generated, never post-processed, in both output modes."""
    if inline:
        html = md2html.build_inline_html(
            "# A\n## B\n### C\n",
            md2html.FALLBACK_TOKENS,
            build_id="B",
            title="T",
            source="d.md",
        )
    else:
        html = md2html.build_multi_html(build_id="B", title="T", source="d.md")
    assert '<nav id="rd-toc" aria-label="Contents">' in html
    # The React header renders the toggle into this mount; web/richdocs-ui's
    # Header test pins its id and aria-controls.
    assert '<div id="rd-header-root"></div>' in html
    # The header is sticky; a sticky box only sticks inside its parent, so the
    # mount must drop out of the box tree or the header scrolls away with it.
    assert "#rd-header-root{display:contents}" in html
    assert html.index('id="rd-header-root"') < html.index('id="rd-toc"')
    assert html.index('id="rd-toc"') < html.index('id="rd-article"')
    # The sidebar and fold styles arrive with the bundle CSS (ADR-022).
    assert ".toc-sidebar-fold-body[hidden]" in html
    assert 'class="rd-layout toc-sidebar-layout"' in html
    assert "{{" not in html.split("<body>", 1)[1].split('id="rd-config"', 1)[0]


def test_embed_json_escapes_script_close() -> None:
    embedded = md2html._embed_json("x</script><script>alert(1)")
    assert "</script" not in embedded
    assert "<\\/script" in embedded


def test_build_multi_html_has_no_unresolved_tokens() -> None:
    html = md2html.build_multi_html(build_id="B", title="T", source="doc.md")
    assert "{{" not in html
    assert '"source": "doc.md"' in html  # now arrives via the #rd-config block
    assert "__DOC_MD__ =" not in html
    for url in md2html.CDN.values():
        assert url in html


@pytest.mark.parametrize(
    ("tokens", "expected"),
    [
        ({"defaultTheme": "dark"}, "dark"),
        ({"defaultTheme": "light"}, "light"),
        ({"defaultTheme": "midnight"}, ""),  # invalid -> fall through
        ({}, ""),  # unset -> prefers-color-scheme
        (None, ""),
    ],
)
def test_resolve_default_theme(tokens: dict[str, object] | None, expected: str) -> None:
    assert md2html.resolve_default_theme(tokens) == expected


def test_default_theme_is_baked_into_the_pre_paint_script() -> None:
    """A brandpack may pin the initial theme; it must land before first paint."""
    html = md2html.build_multi_html(
        build_id="B", title="T", source="doc.md", default_theme="dark"
    )
    assert 't = "dark";' in html
    assert "{{DEFAULT_THEME}}" not in html

    # Unset leaves the placeholder empty, so the prefers-color-scheme branch runs.
    plain = md2html.build_multi_html(build_id="B", title="T", source="doc.md")
    assert 't = "";' in plain
    assert "prefers-color-scheme" in plain


def test_build_inline_html_embeds_doc_and_tokens() -> None:
    tokens = {"themes": {"light": {}}, "note": "</script>"}
    html = md2html.build_inline_html(
        "hello </script> world", tokens, build_id="B", title="T", source="s.md"
    )
    assert "window.__DOC_MD__ = " in html
    assert "window.__DOC_TOKENS__ = " in html
    assert "hello <\\/script> world" in html
    # No raw </script> from embedded payloads may appear before the real closer.
    # The bundle is set aside first: React's DOM code holds an unclosed
    # "<script" string literal, which opens no tag.
    page = html.replace(
        md2html._script_safe(md2html.VIEWER_BUNDLE_JS.read_text(encoding="utf-8")), ""
    )
    assert page.count("</script>") == page.count("<script")
    assert "</script" not in html[_bundle_start(html) :].split("</script>", 1)[0]


def test_fallback_tokens_are_the_default_brandpack() -> None:
    """ADR-008 retires the ADR-004 hand-sync hazard: one source, not two copies."""
    compiled = md2html.brandpack_from_profile(
        json.loads(md2html.PREBUILT_PROFILE.read_text(encoding="utf-8"))
    )
    assert md2html.FALLBACK_TOKENS == compiled
    assert {"fonts", "themes", "canvas"} <= set(md2html.FALLBACK_TOKENS)


def test_assembled_html_inlines_every_asset() -> None:
    html = md2html.build_multi_html(build_id="B", title="T", source="doc.md")
    assert md2html.VIEWER_BUNDLE_CSS.read_text(encoding="utf-8") in html
    assert (
        md2html._script_safe(md2html.VIEWER_BUNDLE_JS.read_text(encoding="utf-8"))
        in html
    )
    assert '<script type="application/json" id="rd-config">' in html


# ── Named themes ────────────────────────────────────────────────────────────
def test_available_themes_finds_the_installed_brandpacks() -> None:
    themes = md2html.available_themes()
    assert "osakanights" in themes
    for name in themes:
        assert (md2html.THEMES_DIR / name / "design-tokens.json").is_file()


def test_load_theme_returns_tokens_and_css() -> None:
    theme = md2html.load_theme("osakanights")
    assert theme.name == "osakanights"
    assert theme.tokens_path.is_file()
    assert "Fraunces" in theme.css  # theme.css is what actually loads the webfont


def test_installed_brandpacks_declare_a_display_face() -> None:
    """A typeface is a brand value; it belongs in the pack, not only in CSS."""
    for name in md2html.available_themes():
        tokens = json.loads(
            md2html.load_theme(name).tokens_path.read_text(encoding="utf-8")
        )
        assert "heading" in tokens["fonts"], f"{name} has no fonts.heading"


def test_themes_are_real_files_not_symlinks() -> None:
    """The skill must be portable: copy .claude/ anywhere and themes still resolve.

    A symlink out to a project directory is a co-dependency, not a theme.
    """
    for name in md2html.available_themes():
        pack = md2html.THEMES_DIR / name / "design-tokens.json"
        assert not pack.is_symlink(), f"{name} brandpack is a symlink"
        css = md2html.THEMES_DIR / name / "theme.css"
        assert not css.is_symlink(), f"{name} theme.css is a symlink"


def test_two_themed_docs_in_one_dir_keep_their_own_brand(tmp_path: Path) -> None:
    """REGRESSION: a shared design-tokens.json let one doc clobber another's brand.

    Rendering doc B with --theme v2ai overwrote the pack that doc A (--theme
    osakanights) fetches at runtime, so BOTH pages loaded V2's palette and fonts.
    The brandpack is now paired with the doc, like the markdown already was.
    """
    out = tmp_path / "out"
    for stem, theme in [("alpha", "osakanights"), ("beta", "v2ai")]:
        src = tmp_path / f"{stem}.md"
        src.write_text(f"# {stem}\n", encoding="utf-8")
        md2html.main(_args(src, out, theme=theme))

    alpha = json.loads((out / "alpha.tokens.json").read_text(encoding="utf-8"))
    beta = json.loads((out / "beta.tokens.json").read_text(encoding="utf-8"))
    assert "Fraunces" in alpha["fonts"]["heading"]
    assert "Outfit" in beta["fonts"]["heading"]

    # and each page must fetch ITS OWN pack, not a shared filename
    assert '"tokensSource": "alpha.tokens.json"' in (out / "alpha.html").read_text(
        encoding="utf-8"
    )
    assert '"tokensSource": "beta.tokens.json"' in (out / "beta.html").read_text(
        encoding="utf-8"
    )


def test_load_theme_unknown_name_crashes_loudly() -> None:
    """escalators-not-stairs: a typo'd theme must fail, never silently fall back."""
    with pytest.raises(SystemExit) as excinfo:
        md2html.load_theme("nope")
    assert "unknown theme" in str(excinfo.value)
    assert "osakanights" in str(excinfo.value)  # lists what IS available


def test_theme_css_is_injected_after_the_bundle_css() -> None:
    theme = md2html.load_theme("osakanights")
    html = md2html.build_multi_html(
        build_id="B", title="T", source="d.md", theme_css=theme.css
    )
    assert theme.css in html
    assert html.index(
        md2html.VIEWER_BUNDLE_CSS.read_text(encoding="utf-8")
    ) < html.index(theme.css)


def test_main_theme_supersedes_tokens(
    doc: Path, tmp_path: Path, capsys: pytest.CaptureFixture[str]
) -> None:
    md2html.main(_args(doc, tmp_path, theme="osakanights"))
    out = capsys.readouterr().out
    assert "theme: osakanights" in out
    html = (tmp_path / "mydoc.html").read_text(encoding="utf-8")
    assert "Fraunces" in html


# ── Default theme + project overrides (ADR-018) ──────────────────────────────
def test_default_theme_is_osakanights_and_installed() -> None:
    assert md2html.DEFAULT_THEME == "osakanights"
    assert md2html.DEFAULT_THEME in md2html.available_themes()


@pytest.mark.parametrize(
    "theme_arg,tokens_arg,expect_name",
    [
        (None, None, "osakanights"),  # plain run → default brand
        ("v2ai", None, "v2ai"),  # explicit theme wins
        ("v2ai", "whatever.json", "v2ai"),  # theme beats tokens
    ],
)
def test_resolve_brand_picks_the_right_named_theme(
    theme_arg: str | None, tokens_arg: str | None, expect_name: str
) -> None:
    theme = md2html.resolve_brand(theme_arg, tokens_arg)
    assert theme is not None
    assert theme.name == expect_name


def test_resolve_brand_explicit_tokens_is_the_raw_escape_hatch() -> None:
    """An explicit --tokens with no --theme opts out of themed CSS (returns None)."""
    assert md2html.resolve_brand(None, str(md2html.DEFAULT_TOKENS)) is None


def test_argparse_defaults_realize_the_default_theme() -> None:
    """The CLI leaves --theme/--tokens unset; resolve_brand supplies the default."""
    args = md2html.build_parser().parse_args(["doc.md"])
    assert args.theme is None
    assert args.tokens is None
    brand = md2html.resolve_brand(args.theme, args.tokens)
    assert brand is not None
    assert brand.name == "osakanights"


def test_main_with_no_flags_renders_the_default_theme(
    doc: Path, tmp_path: Path, capsys: pytest.CaptureFixture[str]
) -> None:
    md2html.main(_args(doc, tmp_path, theme=None, tokens=None))
    assert "profile: osakanights" in capsys.readouterr().out
    assert "Fraunces" in (tmp_path / "mydoc.html").read_text(encoding="utf-8")


def _write_override_theme(root: Path, name: str, marker: str) -> None:
    d = root / name
    d.mkdir(parents=True)
    (d / "design-tokens.json").write_text(
        json.dumps(
            {"fonts": {"heading": marker}, "themes": {"light": {}}, "canvas": {}}
        ),
        encoding="utf-8",
    )
    (d / "theme.css").write_text(f"/* {marker} */", encoding="utf-8")


def test_project_override_shadows_the_builtin_of_the_same_name(tmp_path: Path) -> None:
    """A project theme dir supersedes the skill's built-in of the same name (ADR-018)."""
    _write_override_theme(tmp_path, "osakanights", "OVERRIDDEN")
    theme = md2html.load_theme("osakanights", project_dir=tmp_path)
    assert theme.tokens_path == tmp_path / "osakanights" / "design-tokens.json"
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
    assert md2html.available_themes(project_dir=absent) == md2html.available_themes(
        project_dir=absent
    )
    assert "osakanights" in md2html.available_themes(project_dir=absent)


# ── Output writers ──────────────────────────────────────────────────────────
def test_write_multi_outputs(doc: Path, tmp_path: Path) -> None:
    out_dir = tmp_path / "out"
    html_path = md2html.write_multi(
        doc, out_dir, md2html.DEFAULT_TOKENS, title="My Doc", build_id="B123"
    )
    assert html_path == out_dir / "mydoc.html"
    assert (out_dir / "mydoc.md").read_text(encoding="utf-8") == DOC_MD
    copied = json.loads((out_dir / "mydoc.tokens.json").read_text(encoding="utf-8"))
    assert {"fonts", "themes", "canvas"} <= set(copied)
    html = html_path.read_text(encoding="utf-8")
    assert '"buildId": "B123"' in html  # the React header renders it from #rd-config
    assert "<title>My Doc</title>" in html


def test_write_inline_output(doc: Path, tmp_path: Path) -> None:
    out_dir = tmp_path / "out"
    html_path = md2html.write_inline(
        doc, out_dir, md2html.DEFAULT_TOKENS, title="T", build_id="B"
    )
    html = html_path.read_text(encoding="utf-8")
    assert "window.__DOC_MD__ = " in html
    assert "graph LR" in html
    # The tokens are inlined, carrying the one categorical palette and no second
    # category map (ADR-023).
    assert '"series"' in html
    assert "categoryColours" not in html
    assert not (out_dir / "mydoc.tokens.json").exists()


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
    assert (out_dir / "mydoc.html").is_file()


def test_main_inline(
    doc: Path, tmp_path: Path, capsys: pytest.CaptureFixture[str]
) -> None:
    out_dir = tmp_path / "out"
    md2html.main(_args(doc, out_dir, inline=True, title="Custom"))
    assert "self-contained" in capsys.readouterr().out
    assert "<title>Custom</title>" in (out_dir / "mydoc.html").read_text(
        encoding="utf-8"
    )


def test_main_missing_doc_exits_1(
    tmp_path: Path, capsys: pytest.CaptureFixture[str]
) -> None:
    with pytest.raises(SystemExit) as excinfo:
        md2html.main(_args(tmp_path / "nope.md", tmp_path))
    assert excinfo.value.code == 1
    assert "markdown file not found" in capsys.readouterr().err


def test_main_missing_tokens_exits_1(
    doc: Path, tmp_path: Path, capsys: pytest.CaptureFixture[str]
) -> None:
    with pytest.raises(SystemExit) as excinfo:
        md2html.main(_args(doc, tmp_path, tokens=str(tmp_path / "nope.json")))
    assert excinfo.value.code == 1
    assert "design tokens file not found" in capsys.readouterr().err


def test_build_parser_defaults() -> None:
    args = md2html.build_parser().parse_args(["doc.md"])
    assert args.doc == "doc.md"
    assert args.out == str(md2html.DEFAULT_OUT)
    assert args.inline is False
    # --theme/--tokens both unset by default; resolve_brand supplies DEFAULT_THEME.
    assert args.theme is None
    assert args.tokens is None
    assert args.title is None
    assert args.serve_hint is False


def test_write_multi_same_dir_source(tmp_path: Path) -> None:
    """Doc already living in the out dir must not be copied onto itself."""
    doc = tmp_path / "inplace.md"
    doc.write_text("# hi\n", encoding="utf-8")
    html_path = md2html.write_multi(
        doc, tmp_path, md2html.DEFAULT_TOKENS, title="T", build_id="B"
    )
    assert html_path.is_file()
    assert doc.read_text(encoding="utf-8") == "# hi\n"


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


# ── Design profiles (DT-TOOL-1) ─────────────────────────────────────────────
def _profile_doc() -> dict[str, object]:
    doc: dict[str, object] = json.loads(PROFILE_FIXTURE.read_text(encoding="utf-8"))
    return doc


def _key_paths(node: object, prefix: str = "") -> set[str]:
    if isinstance(node, dict):
        return {p for k, v in node.items() for p in _key_paths(v, f"{prefix}.{k}")}
    return {prefix}


def _store_profile(root: Path, name: str = "brand") -> Path:
    target = root / ".design-profiles" / name
    target.mkdir(parents=True)
    (target / "design-tokens.json").write_text(
        PROFILE_FIXTURE.read_text(encoding="utf-8"), encoding="utf-8"
    )
    return target


def test_brandpack_from_profile_is_a_rename_of_the_profile_tokens() -> None:
    doc = _profile_doc()
    pack = md2html.brandpack_from_profile(doc)
    dark = profile_resolver.read_tokens(doc, "dark")
    themes = pack["themes"]
    assert isinstance(themes, dict)
    assert themes["dark"]["background"] == dark["color.surface"]
    assert themes["dark"]["primary"] == dark["color.background.brand.bold"]
    assert themes["dark"]["link"] == dark["color.link"]
    canvas = pack["canvas"]
    assert isinstance(canvas, dict)
    plotly = canvas["plotly"]["dark"]
    assert plotly["series"] == [
        dark[f"color.chart.categorical.{i:02d}"]
        for i in range(1, len(plotly["series"]) + 1)
    ]
    assert len(plotly["series"]) >= 10
    assert (
        canvas["cytoscape"]["dark"]["nodeFill"]
        == dark["color.background.brand.subtlest"]
    )
    assert canvas["deckgl"]["dark"]["warn"] == dark["color.text.warning"]
    status = pack["status"]
    assert isinstance(status, dict)
    assert status["dark"]["colours"]["serious"] == status["dark"]["colours"]["critical"]
    assert pack["defaultTheme"] == "dark"
    assert "Fira Sans" in str(pack["fonts"])
    assert "categoryColours" not in pack  # one categorical palette (ADR-023)


@pytest.mark.parametrize(
    "value,unit,expected", [(0.45, "rem", "0.45rem"), (0, "px", "0px")]
)
def test_profile_radius_reaches_chrome_tokens(
    value: float, unit: str, expected: str
) -> None:
    doc = _profile_doc()
    for context in doc["modifiers"]["mode"]["contexts"].values():
        context.append(
            {
                "dimension": {
                    "radius": {
                        "$type": "dimension",
                        "$value": {"value": value, "unit": unit},
                    }
                }
            }
        )
    pack = md2html.brandpack_from_profile(doc)
    assert pack["themes"]["light"]["radius"] == expected
    assert pack["themes"]["dark"]["radius"] == expected


def test_legacy_profile_keeps_default_radius() -> None:
    pack = md2html.brandpack_from_profile(_profile_doc())
    assert pack["themes"]["dark"]["radius"] == "12px"


def test_brandpack_from_profile_covers_every_key_a_built_in_theme_has() -> None:
    pack = md2html.brandpack_from_profile(_profile_doc())
    builtin = json.loads(
        (md2html.THEMES_DIR / "osakanights" / "design-tokens.json").read_text(
            encoding="utf-8"
        )
    )
    del builtin["waivers"]
    missing = _key_paths(builtin) - _key_paths(pack)
    # seriesAlt is optional in the viewer; a profile has one categorical walk.
    assert {p for p in missing if "seriesAlt" not in p} == set()


def test_profile_css_imports_the_web_fonts_only() -> None:
    doc = _profile_doc()
    assert md2html.profile_css(doc).startswith(
        "@import url('https://fonts.googleapis.com/"
    )
    mode = doc["modifiers"]
    assert isinstance(mode, dict)
    mode["mode"]["$extensions"] = {}
    assert md2html.profile_css(doc) == ""


def test_profile_css_loads_body_and_heading_stylesheets() -> None:
    doc = _profile_doc()
    meta = doc["modifiers"]["mode"]["$extensions"][profile_resolver.EXT]
    meta["fontStylesheets"] = [
        "https://example.org/body.css",
        "https://example.org/heading.css",
        "https://example.org/body.css",
    ]
    assert md2html.profile_css(doc) == (
        "@import url('https://example.org/body.css');\n"
        "@import url('https://example.org/heading.css');\n"
    )


def test_load_profile_writes_a_brandpack_theme(tmp_path: Path) -> None:
    theme = md2html.load_profile(PROFILE_FIXTURE, tmp_path)
    assert theme.kind == "profile"
    assert theme.name == "osakanights"
    assert theme.tokens_path == tmp_path / "osakanights" / "design-tokens.json"
    assert json.loads(theme.tokens_path.read_text(encoding="utf-8"))["themes"]["light"]
    assert "plugins" in md2html.lint_canvas_config(theme.tokens_path)


def test_resolve_profile_theme_precedence(tmp_path: Path) -> None:
    project, home, out = tmp_path / "p", tmp_path / "h", tmp_path / "out"
    kw = {"project": project, "home": home, "out_root": out}
    fallback = md2html.resolve_profile_theme(None, None, None, **kw)
    assert (
        fallback is not None
        and fallback.kind == "profile"
        and fallback.name == "osakanights"
    )
    assert "--categorical-01:" in fallback.css
    assert ":root[data-theme=dark]" in fallback.css
    _store_profile(project)
    (project / ".design-profiles" / ".default-profile").write_text(
        "brand", encoding="utf-8"
    )
    default = md2html.resolve_profile_theme(None, None, None, **kw)
    assert default is not None and default.name == "brand"
    # An explicit theme or tokens file is a choice the default profile never overrides.
    assert md2html.resolve_profile_theme(None, "v2ai", None, **kw) is None
    assert md2html.resolve_profile_theme(None, None, "x.json", **kw) is None
    # An explicit profile wins over both.
    assert md2html.resolve_profile_theme("brand", "v2ai", "x.json", **kw) is not None
    with pytest.raises(profile_resolver.ProfileError, match="resolves nowhere"):
        md2html.resolve_profile_theme("ghost", None, None, **kw)


def test_main_renders_with_a_profile_and_says_so(
    doc: Path,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
) -> None:
    monkeypatch.chdir(tmp_path)
    _store_profile(tmp_path)
    out = tmp_path / "out"
    md2html.main(_args(doc, out, tokens=None, profile="brand"))
    report = capsys.readouterr().out
    assert "profile: brand (design profile" in report
    html = (out / "mydoc.html").read_text(encoding="utf-8")
    assert "fonts.googleapis.com" in html
    pack = json.loads((out / "mydoc.tokens.json").read_text(encoding="utf-8"))
    assert pack["defaultTheme"] == "dark"


def test_main_without_a_profile_uses_the_prebuilt_profile(
    doc: Path, tmp_path: Path, capsys: pytest.CaptureFixture[str]
) -> None:
    md2html.main(_args(doc, tmp_path, tokens=None))
    assert "profile: osakanights" in capsys.readouterr().out
    md2html.main(_args(doc, tmp_path))
    assert "tokens: " in capsys.readouterr().out


if __name__ == "__main__":  # pragma: no cover
    script_dir = str(Path(__file__).parent.resolve())
    base_args = [__file__, "-v", "--rootdir", script_dir, "-o", "addopts="]
    sys.exit(pytest.main(base_args + sys.argv[1:]))


def test_read_brandpack_refuses_pre_adr_033_key_names(tmp_path: Path) -> None:
    """Old names fail loudly: `accent` and `muted` meant something else in shadcn."""
    pack = tmp_path / "design-tokens.json"
    pack.write_text(
        json.dumps(
            {
                "fonts": {"display": "x", "mono": "y"},
                "themes": {"light": {"accent": "#123456", "muted": "#777777"}},
            }
        ),
        encoding="utf-8",
    )
    with pytest.raises(SystemExit) as err:
        md2html.read_brandpack(pack)
    message = str(err.value)
    assert "themes.<mode>.accent -> primary" in message
    assert "themes.<mode>.muted -> mutedForeground" in message
    assert "fonts.display -> heading" in message


def test_load_theme_refuses_retired_css_variables(tmp_path: Path) -> None:
    """A project theme.css still on `--rd-*` names fails with the rename (ADR-036)."""
    theme = tmp_path / "acme"
    theme.mkdir()
    (theme / "design-tokens.json").write_text(
        md2html.DEFAULT_TOKENS.read_text(encoding="utf-8"), encoding="utf-8"
    )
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


def test_every_built_in_brandpack_uses_shadcn_key_names() -> None:
    for name in md2html.available_themes():
        tokens = md2html.read_brandpack(md2html.load_theme(name).tokens_path)
        for mode in ("light", "dark"):
            assert {"background", "foreground", "primary", "card"} <= set(
                tokens["themes"][mode]
            ), name


# ── --theme-css prototype (design-profiles DT-SEED-2) ──────────────────────
THEME_CSS = ":root {\n  --background: #ffffff;\n  --default-mode: dark;\n}\n.dark {\n  --background: #000000;\n}\n"


@pytest.mark.parametrize("inline", [False, True])
def test_theme_css_alone_themes_the_page_and_canvases_read_it(
    doc: Path, tmp_path: Path, inline: bool, capsys: pytest.CaptureFixture[str]
) -> None:
    css = tmp_path / "theme.css"
    css.write_text(THEME_CSS, encoding="utf-8")
    out_dir = tmp_path / "out"
    md2html.main(_args(doc, out_dir, inline=inline, theme_css=str(css)))
    html = (out_dir / "mydoc.html").read_text(encoding="utf-8")
    assert '"themeSource": "css"' in html
    assert ":root[data-theme=dark] {\n  --background: #000000;" in html
    assert 't = "dark"; }' in html
    assert not list(out_dir.glob("*.tokens.json"))
    assert (out_dir / "mydoc.md").is_file() is not inline
    assert "canvases read its variables" in capsys.readouterr().out


def test_theme_css_missing_file_exits_1(doc: Path, tmp_path: Path) -> None:
    with pytest.raises(SystemExit) as excinfo:
        md2html.main(_args(doc, tmp_path, theme_css=str(tmp_path / "nope.css")))
    assert excinfo.value.code == 1


def test_theme_css_without_default_mode_leaves_the_fallback(
    doc: Path, tmp_path: Path
) -> None:
    css = tmp_path / "theme.css"
    css.write_text(":root { --background: #fff; }\n", encoding="utf-8")
    md2html.main(_args(doc, tmp_path / "out", theme_css=str(css)))
    assert '"themeSource": "css"' in (tmp_path / "out" / "mydoc.html").read_text(
        encoding="utf-8"
    )
