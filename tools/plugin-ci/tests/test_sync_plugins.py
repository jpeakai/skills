"""Plugin generation excludes development evals and gates, including stale copies."""

import shutil
import subprocess
import sys
from pathlib import Path


def test_sync_removes_evals_and_gates_and_preserves_canonical_sources(tmp_path: Path) -> None:
    plugins = tmp_path / "plugins"
    plugins.mkdir()
    (plugins / "composition.yaml").write_text(
        "plugins:\n  example:\n    skills: [example]\n    hooks: false\n"
    )
    source = tmp_path / "skills/example"
    source.mkdir(parents=True)
    (source / "SKILL.md").write_text("Runtime guidance\n")
    for relative in ("evals", "vendor/example/evals"):
        directory = source / relative
        directory.mkdir(parents=True)
        (directory / "case.py").write_text("assert True\n")
    (source / "scripts").mkdir()
    (source / "scripts/Makefile").write_text("include ../../../make/gate.mk\n")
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
    assert (destination / "SKILL.md").read_text() == "Runtime guidance\n"
    assert not list(destination.rglob("evals"))
    assert not list(destination.rglob("Makefile"))
    assert (destination / "scripts/tool.py").read_text() == "print()\n"
    assert (source / "scripts/Makefile").exists()
    assert len(list(source.rglob("case.py"))) == 2
    assert run("--check").returncode == 0


def test_sync_removes_a_published_makefile_when_nothing_else_differs(tmp_path: Path) -> None:
    plugins = tmp_path / "plugins"
    plugins.mkdir()
    (plugins / "composition.yaml").write_text(
        "plugins:\n  example:\n    skills: [example]\n    hooks: false\n"
    )
    source = tmp_path / "skills/example"
    (source / "scripts").mkdir(parents=True)
    (source / "SKILL.md").write_text("Runtime guidance\n")
    (source / "scripts/Makefile").write_text("include ../../../make/gate.mk\n")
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
