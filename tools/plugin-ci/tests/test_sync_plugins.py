"""Plugin generation excludes development evals, tests and Makefiles, including stale copies."""

import shutil
import subprocess
import sys
from pathlib import Path


def test_sync_removes_maintenance_files_and_preserves_canonical_sources(tmp_path: Path) -> None:
    plugins = tmp_path / "plugins"
    plugins.mkdir()
    (plugins / "composition.yaml").write_text("plugins:\n  example:\n    skills: [example]\n    hooks: false\n")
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
    source = tmp_path / "skills/example"
    (source / "scripts").mkdir(parents=True)
    (source / "SKILL.md").write_text("Runtime guidance\n")
    (source / "scripts/tool.py").write_text("print()\n")
    destination = plugins / "example/skills/example"
    shutil.copytree(source, destination)
    caches = (".audit_cache/py-tools.py", ".future_cache/state.json")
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
