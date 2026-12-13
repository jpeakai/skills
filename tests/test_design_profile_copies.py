"""The design-profiles theme.css reader and its consumer copies stay in step.

Each consumer carries its own copy of the profile resolver and theme.css reader,
never an import of another skill's code (design-profiles DT-001). Copies drift, so
this suite is the one place that reads across skills and holds them together:

* mermaidjs-diagrams' bundled themes (osakanights, its fallback, and v2ai) are
  the producer's builds of those examples;
* mermaidjs-diagrams' TypeScript reader hands Mermaid exactly the producer's
  `--mermaid-*` variables, in both modes;
* every richdocs prebuilt theme is the producer's build of its example seed.css
  (richdocs RD-010), and ships that seed.css beside it (richdocs RD-024);
* richdocs' Python reader returns exactly what the canonical reader returns, for
  every prebuilt theme, in both modes, resolved and raw (richdocs RD-012);
* scheduliser's fallback theme is the producer's build, and its Python reader is
  a literal copy of richdocs' reader.

    uv run pytest tests/test_design_profile_copies.py
"""

from __future__ import annotations

import importlib.util
import json
import subprocess
from pathlib import Path
from types import ModuleType

import pytest

REPO = Path(__file__).resolve().parent.parent
CANONICAL = REPO / "skills/design-profiles/scripts"
TS_PORT = REPO / "skills/mermaidjs-diagrams/scripts/design_profile.ts"
PY_PORT = REPO / "skills/richdocs/scripts/profile_resolver.py"
RICHDOCS_THEMES = REPO / "skills/richdocs/resources/themes"
PREBUILT = ["osakanights", "v2ai", "freshgreens", "locomotif", "fernline"]
EXAMPLES = REPO / "skills/design-profiles/resources/examples"
MERMAID_THEMES = REPO / "skills/mermaidjs-diagrams/resources/themes"
MERMAID_PREBUILT = ["osakanights", "v2ai"]
SCHEDULISER = REPO / "skills/scheduliser"
CONFIG_KEYS = {"theme", "look", "layout"}


@pytest.fixture(scope="module")
def store(tmp_path_factory: pytest.TempPathFactory) -> Path:
    """The producer's build of every prebuilt example, as the root Makefile makes it."""
    root = tmp_path_factory.mktemp("store")
    for name in PREBUILT:
        for args in (["init", name, "--example", name], ["build", name]):
            subprocess.run(
                ["node", str(CANONICAL / "profiles.ts"), *args, "--store", str(root)],
                capture_output=True, text=True, check=True,
            )
    return root


@pytest.fixture(scope="module")
def built(store: Path) -> Path:
    return store / "osakanights/theme.css"


@pytest.fixture(scope="module")
def py_port() -> ModuleType:
    spec = importlib.util.spec_from_file_location("richdocs_profile_resolver", PY_PORT)
    assert spec and spec.loader
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def canonical_theme(theme: Path, resolve: bool) -> dict[str, dict[str, str]]:
    run = subprocess.run(
        ["node", "--input-type=module", "-e",
         'import {readFileSync} from "node:fs"; '
         'import {read_theme} from "./profile_resolver.ts"; '
         'const t = read_theme(readFileSync(process.argv[1], "utf8"), {resolve: process.argv[2] === "1"}); '
         'console.log(JSON.stringify(t));',
         str(theme), "1" if resolve else "0"],
        cwd=CANONICAL, capture_output=True, text=True, check=True,
    )
    return json.loads(run.stdout)


def canonical_surface(theme: Path, mode: str) -> dict[str, str]:
    run = subprocess.run(
        ["node", "--input-type=module", "-e",
         'import {readFileSync} from "node:fs"; '
         'import {read_theme, surface} from "./profile_resolver.ts"; '
         'const t = read_theme(readFileSync(process.argv[1], "utf8")); '
         'console.log(JSON.stringify(surface(t[process.argv[2]], "mermaid")));',
         str(theme), mode],
        cwd=CANONICAL, capture_output=True, text=True, check=True,
    )
    return json.loads(run.stdout)


def flatten(node: dict[str, object], prefix: str = "") -> dict[str, str]:
    """themeVariables back to `--mermaid-*` names and theme.css text."""
    out: dict[str, str] = {}
    for key, value in node.items():
        name = f"{prefix}{key}"
        if isinstance(value, dict):
            out |= flatten(value, f"{name}-")
        elif isinstance(value, bool):
            out[name] = "true" if value else "false"
        elif isinstance(value, list):
            out[name] = ",".join(value)
        else:
            out[name] = str(value)
    return out


@pytest.mark.parametrize("name", MERMAID_PREBUILT)
def test_mermaid_bundled_theme_matches_producer(name: str, store: Path) -> None:
    assert (MERMAID_THEMES / name / "theme.css").read_bytes() == (store / name / "theme.css").read_bytes()


def test_mermaid_ships_exactly_its_bundled_themes() -> None:
    assert sorted(p.name for p in MERMAID_THEMES.iterdir() if p.is_dir()) == sorted(MERMAID_PREBUILT)


def test_scheduliser_fallback_theme_matches_producer(built: Path) -> None:
    assert (SCHEDULISER / "resources/themes/osakanights/theme.css").read_bytes() == built.read_bytes()


def test_scheduliser_reader_is_a_literal_copy() -> None:
    assert (SCHEDULISER / "scripts/profile_resolver.py").read_bytes() == PY_PORT.read_bytes()


@pytest.mark.parametrize("name", PREBUILT)
def test_richdocs_prebuilt_theme_matches_producer(name: str, store: Path) -> None:
    assert (RICHDOCS_THEMES / name / "theme.css").read_bytes() == (store / name / "theme.css").read_bytes()


@pytest.mark.parametrize("name", PREBUILT)
def test_richdocs_prebuilt_theme_ships_its_example_seed(name: str) -> None:
    assert (RICHDOCS_THEMES / name / "seed.css").read_bytes() == (EXAMPLES / name / "seed.css").read_bytes()


def test_richdocs_ships_exactly_the_prebuilt_themes() -> None:
    assert sorted(p.name for p in RICHDOCS_THEMES.iterdir() if p.is_dir()) == sorted(PREBUILT)


@pytest.mark.parametrize("resolve", [True, False])
@pytest.mark.parametrize("name", PREBUILT)
def test_python_port_reads_theme_css_like_the_canonical_reader(
    name: str, resolve: bool, store: Path, py_port: ModuleType,
) -> None:
    theme = store / name / "theme.css"
    expected = canonical_theme(theme, resolve)
    assert py_port.read_theme(theme.read_text(encoding="utf-8"), resolve=resolve) == expected
    for mode in ("light", "dark"):
        assert py_port.surface(expected[mode], "plotly")


def test_python_port_resolves_fallbacks_and_refuses_cycles(tmp_path: Path, py_port: ModuleType) -> None:
    css = tmp_path / "theme.css"
    css.write_text(
        "/* :root { --x: 0 } */\n:root { --a: var(--b, #fff); --c: \"x;y\"; --d: var(--a); }\n"
        ".dark { --a: #000; }\n",
        encoding="utf-8",
    )
    expected = canonical_theme(css, True)
    assert py_port.read_theme(css.read_text(encoding="utf-8")) == expected
    assert expected["light"]["d"] == "#fff" and expected["dark"]["d"] == "#000"
    with pytest.raises(SystemExit, match="cycle"):
        py_port.read_theme(":root { --a: var(--b); --b: var(--a); }")
    with pytest.raises(SystemExit, match="not defined"):
        py_port.read_theme(":root { --a: var(--zz); }")


def test_python_port_resolves_profiles_like_the_canonical_resolver(tmp_path: Path, py_port: ModuleType) -> None:
    project, home = tmp_path / "project", tmp_path / "home"
    assert py_port.resolve_profile(None, "richdocs", project, home) is None
    target = home / ".claude/skills/richdocs/resources/profile/acme/theme.css"
    target.parent.mkdir(parents=True)
    target.write_text(":root {}", encoding="utf-8")
    (project / ".design-profiles").mkdir(parents=True)
    (project / ".design-profiles/.default-profile").write_text("acme\n", encoding="utf-8")
    assert py_port.resolve_profile(None, "richdocs", project, home) == target
    run = subprocess.run(
        ["node", "--input-type=module", "-e",
         'import {resolve_profile} from "./profile_resolver.ts"; '
         'console.log(resolve_profile(null, "richdocs", process.argv[1], process.argv[2]));',
         str(project), str(home)],
        cwd=CANONICAL, capture_output=True, text=True, check=True,
    )
    assert run.stdout.strip() == str(target)
    (project / ".design-profiles/.default-profile").write_text("  \n", encoding="utf-8")
    with pytest.raises(SystemExit, match="empty"):
        py_port.resolve_profile(None, "richdocs", project, home)
    with pytest.raises(SystemExit, match="resolves nowhere"):
        py_port.resolve_profile("ghost", "richdocs", project, home)


FENCE_CONFIG = ("look", "layout", "fontFamily")
FENCE_VARIABLES = ("dropShadow", "nodeShadow", "useGradient")


def test_typescript_port_hands_the_fence_what_holds_in_both_modes(built: Path, tmp_path: Path) -> None:
    """A published diagram serves both modes, so mermaid-config pins no theme and takes no --mode.

    It carries each fence key the producer gives the same value in light and dark.
    """
    store = tmp_path / ".design-profiles/osakanights"
    store.mkdir(parents=True)
    (store / "theme.css").write_bytes(built.read_bytes())
    run = subprocess.run(
        ["bun", "run", str(TS_PORT), "mermaid-config", "--design-profile", "osakanights", "--diagram", "erDiagram"],
        cwd=tmp_path, capture_output=True, text=True, check=True,
    )
    config = json.loads(run.stdout)
    light, dark = canonical_surface(built, "light"), canonical_surface(built, "dark")
    shared = {k: light[k] for k in (*FENCE_CONFIG, *FENCE_VARIABLES) if k in light and light[k] == dark.get(k)}
    assert "theme" not in config
    assert {k: config[k] for k in FENCE_CONFIG if k in config} == {k: v for k, v in shared.items() if k in FENCE_CONFIG}
    assert flatten(config["themeVariables"]) == {k: v for k, v in shared.items() if k in FENCE_VARIABLES}
    moded = subprocess.run(
        ["bun", "run", str(TS_PORT), "mermaid-config", "--design-profile", "osakanights", "--diagram", "erDiagram", "--mode", "dark"],
        cwd=tmp_path, capture_output=True, text=True, check=False,
    )
    assert moded.returncode != 0
    assert "takes no --mode" in moded.stderr
