"""Plugin generation excludes development evals, tests and Makefiles, including stale copies."""

import json
import shutil
import subprocess
import sys
from pathlib import Path

import pytest

from plugin_ci.commands.manifests import AUTHORED, DERIVED
from plugin_ci.commands.sync_plugins import sync


def write_manifests(plugin: Path, authored: str, derived: str) -> None:
    plugin.mkdir(parents=True, exist_ok=True)
    fields = {"name": plugin.name, "version": authored, "description": f'Says "{authored}" \\ more'}
    (plugin / AUTHORED).write_text(json.dumps(fields, indent=2))
    for name in DERIVED:
        manifest = plugin / name
        manifest.parent.mkdir(exist_ok=True)
        stale = {"version": derived, "description": f'Says "{derived}" \\ more'}
        manifest.write_text(json.dumps({**fields, **stale, "keep": "authored"}, indent=2))


def minimal_repo(tmp_path: Path) -> Path:
    (tmp_path / "plugins").mkdir()
    (tmp_path / "plugins/composition.yaml").write_text(
        "plugins:\n  example:\n    skills: [example]\n    hooks: false\n"
    )
    (tmp_path / "skills/example").mkdir(parents=True)
    (tmp_path / "skills/example/SKILL.md").write_text("Runtime guidance\n")
    return tmp_path


def test_sync_derives_harness_versions_and_descriptions_from_the_authored_manifest(tmp_path: Path) -> None:
    repo = minimal_repo(tmp_path)
    plugin = repo / "plugins/example"
    write_manifests(plugin, "1.1.0", "1.0.0")
    assert sync(True, repo) == 1
    assert sync(False, repo) == 0
    for name in DERIVED:
        data = json.loads((plugin / name).read_text())
        assert data == {
            "name": "example",
            "version": "1.1.0",
            "description": 'Says "1.1.0" \\ more',
            "keep": "authored",
        }
    assert json.loads((plugin / AUTHORED).read_text())["version"] == "1.1.0"
    assert sync(True, repo) == 0


@pytest.mark.parametrize("missing", [AUTHORED, *DERIVED])
def test_sync_fails_when_a_manifest_is_missing(tmp_path: Path, missing: str) -> None:
    repo = minimal_repo(tmp_path)
    write_manifests(repo / "plugins/example", "1.0.0", "1.0.0")
    (repo / "plugins/example" / missing).unlink()
    assert sync(False, repo) == 1


def test_sync_removes_maintenance_files_and_preserves_canonical_sources(tmp_path: Path) -> None:
    plugins = tmp_path / "plugins"
    plugins.mkdir()
    (plugins / "composition.yaml").write_text("plugins:\n  example:\n    skills: [example]\n    hooks: false\n")
    write_manifests(plugins / "example", "1.0.0", "1.0.0")
    source = tmp_path / "skills/example"
    source.mkdir(parents=True)
    (source / "SKILL.md").write_text("Runtime guidance\n")
    for relative in ("evals", "vendor/example/evals"):
        directory = source / relative
        directory.mkdir(parents=True)
        (directory / "case.py").write_text("assert True\n")
    (source / "scripts").mkdir()
    (source / "scripts/Makefile").write_text("include ../../../make/ci.mk\n")
    (source / "scripts/tool.py").write_text("print()\n")
    tests = ("test_tool.py", "conftest.py", "tool.test.ts", "testdata/case.json")
    (source / "scripts/testdata").mkdir()
    for relative in tests:
        (source / "scripts" / relative).write_text("{}\n")
    destination = plugins / "example/skills/example"
    shutil.copytree(source, destination)

    def run(*args: str) -> subprocess.CompletedProcess[str]:
        return subprocess.run(
            [sys.executable, "-m", "plugin_ci", "--project-dir", str(tmp_path), "sync", *args],
            check=False,
            capture_output=True,
            text=True,
        )

    assert run("--check").returncode == 1
    assert run().returncode == 0
    assert (destination / "SKILL.md").read_text() == "Runtime guidance\n"
    assert not list(destination.rglob("evals"))
    assert not list(destination.rglob("Makefile"))
    assert not [relative for relative in tests if (destination / "scripts" / relative).exists()]
    assert not (destination / "scripts/testdata").exists()
    assert all((source / "scripts" / relative).exists() for relative in tests)
    assert (destination / "scripts/tool.py").read_text() == "print()\n"
    assert (source / "scripts/Makefile").exists()
    assert len(list(source.rglob("case.py"))) == 2
    assert run("--check").returncode == 0


def test_sync_never_publishes_a_tool_cache_left_by_a_skill_ci_run(tmp_path: Path) -> None:
    plugins = tmp_path / "plugins"
    plugins.mkdir()
    (plugins / "composition.yaml").write_text("plugins:\n  example:\n    skills: [example]\n    hooks: false\n")
    write_manifests(plugins / "example", "1.0.0", "1.0.0")
    source = tmp_path / "skills/example"
    (source / "scripts").mkdir(parents=True)
    (source / "SKILL.md").write_text("Runtime guidance\n")
    (source / "scripts/tool.py").write_text("print()\n")
    destination = plugins / "example/skills/example"
    shutil.copytree(source, destination)
    caches = (".ruff_cache/CACHEDIR.TAG", ".future_cache/state.json")
    for relative in caches:
        (source / "scripts" / relative).parent.mkdir(parents=True)
        (source / "scripts" / relative).write_text("{}\n")

    def run(*args: str) -> subprocess.CompletedProcess[str]:
        return subprocess.run(
            [sys.executable, "-m", "plugin_ci", "--project-dir", str(tmp_path), "sync", *args],
            check=False,
            capture_output=True,
            text=True,
        )

    assert run("--check").returncode == 0
    assert run().returncode == 0
    assert not [relative for relative in caches if (destination / "scripts" / relative).exists()]


def test_sync_removes_a_published_makefile_when_nothing_else_differs(tmp_path: Path) -> None:
    plugins = tmp_path / "plugins"
    plugins.mkdir()
    (plugins / "composition.yaml").write_text("plugins:\n  example:\n    skills: [example]\n    hooks: false\n")
    write_manifests(plugins / "example", "1.0.0", "1.0.0")
    source = tmp_path / "skills/example"
    (source / "scripts").mkdir(parents=True)
    (source / "SKILL.md").write_text("Runtime guidance\n")
    (source / "scripts/Makefile").write_text("include ../../../make/ci.mk\n")
    (source / "scripts/tool.py").write_text("print()\n")
    destination = plugins / "example/skills/example"
    shutil.copytree(source, destination)

    def run(*args: str) -> subprocess.CompletedProcess[str]:
        return subprocess.run(
            [sys.executable, "-m", "plugin_ci", "--project-dir", str(tmp_path), "sync", *args],
            check=False,
            capture_output=True,
            text=True,
        )

    assert run("--check").returncode == 1
    assert run().returncode == 0
    assert not (destination / "scripts/Makefile").exists()
    assert (destination / "scripts/tool.py").read_text() == "print()\n"
    assert run("--check").returncode == 0
