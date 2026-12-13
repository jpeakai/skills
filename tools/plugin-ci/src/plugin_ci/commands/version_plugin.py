"""Increment one plugin's authored version, relative to origin/main; sync derives the rest."""

from __future__ import annotations

import json
import re
from pathlib import Path

from ruamel.yaml import YAML

from .manifests import AUTHORED, write_field
from .plugin_mirrors import git
from .sync_plugins import sync
from .validate_plugins import validate

PARTS = ("major", "minor", "patch")
BASE = "origin/main"
SEMVER = re.compile(r"^(\d+)\.(\d+)\.(\d+)$")


def known_plugins(root: Path) -> list[str]:
    composition = YAML(typ="safe").load((root / "plugins/composition.yaml").read_text("utf-8"))
    return sorted(composition["plugins"])


def increment(version: str, part: str) -> str:
    match = SEMVER.match(version)
    if not match:
        raise ValueError(f"{version!r} is not a MAJOR.MINOR.PATCH version")
    major, minor, patch = (int(group) for group in match.groups())
    if part == "major":
        return f"{major + 1}.0.0"
    if part == "minor":
        return f"{major}.{minor + 1}.0"
    return f"{major}.{minor}.{patch + 1}"


def base_version(root: Path, plugin: str) -> str:
    git(root, "fetch", "--no-tags", "origin", "main")
    manifest = git(root, "show", f"{BASE}:plugins/{plugin}/{AUTHORED}")
    return str(json.loads(manifest)["version"])


def commit_manifest(root: Path, path: Path, plugin: str, version: str) -> None:
    relative = str(path.relative_to(root))
    if not git(root, "status", "--porcelain", "--", relative):
        print(f"{plugin} manifest already committed at {version}.")
        return
    message = f"chore({plugin}): bump to {version}"
    git(root, "commit", "-m", message, "--", relative)
    print(f"Committed: {message}")


def version(root: Path, part: str, plugin: str, commit: bool, push: bool) -> int:
    plugins = known_plugins(root)
    if plugin not in plugins:
        raise ValueError(f"Unknown plugin {plugin!r}; choose one of: {', '.join(plugins)}")
    if push and git(root, "branch", "--show-current").strip() in {"", "main"}:
        raise RuntimeError("Push version increments from a PR branch, not main or detached HEAD.")
    base = base_version(root, plugin)
    target = increment(base, part)
    path = root / "plugins" / plugin / AUTHORED
    write_field(path, "version", target)
    print(f"{plugin}: {base} ({BASE}) -> {target}")
    # Sync derives the harness manifests and mirrors locally so validation sees the
    # published shape; only the authored manifest is committed.
    status = sync(False, root) or validate(root)
    if status:
        print("Validation failed; nothing committed or pushed.")
        return status
    if commit or push:
        commit_manifest(root, path, plugin, target)
    if push:
        git(root, "push", "-u", "origin", "HEAD")
        print("Pushed.")
    return 0
