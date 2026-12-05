"""Increment one plugin's version across its three manifests, relative to origin/main."""

from __future__ import annotations

import json
import re
from pathlib import Path

from ruamel.yaml import YAML

from .plugin_mirrors import git
from .validate_plugins import validate

PARTS = ("major", "minor", "patch")
BASE = "origin/main"
MANIFESTS = (".claude-plugin/plugin.json", ".codex-plugin/plugin.json", "plugin.json")
SEMVER = re.compile(r"^(\d+)\.(\d+)\.(\d+)$")
# Two-space indent marks the top-level key, leaving nested "version" fields untouched.
TOP_LEVEL_VERSION = re.compile(r'^(  "version":\s*")([^"]*)(")', re.MULTILINE)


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
    manifest = git(root, "show", f"{BASE}:plugins/{plugin}/{MANIFESTS[0]}")
    return str(json.loads(manifest)["version"])


def write_version(path: Path, version: str) -> None:
    text = path.read_text(encoding="utf-8")
    updated, count = TOP_LEVEL_VERSION.subn(rf"\g<1>{version}\g<3>", text)
    if count != 1:
        raise ValueError(f"{path} has {count} top-level version fields; expected 1")
    path.write_text(updated, encoding="utf-8")


def commit_manifests(root: Path, paths: list[Path], plugin: str, version: str) -> None:
    relative = [str(path.relative_to(root)) for path in paths]
    if not git(root, "status", "--porcelain", "--", *relative):
        print(f"{plugin} manifests already committed at {version}.")
        return
    message = f"chore({plugin}): bump to {version}"
    git(root, "commit", "-m", message, "--", *relative)
    print(f"Committed: {message}")


def version(root: Path, part: str, plugin: str, commit: bool, push: bool) -> int:
    plugins = known_plugins(root)
    if plugin not in plugins:
        raise ValueError(f"Unknown plugin {plugin!r}; choose one of: {', '.join(plugins)}")
    if push and git(root, "branch", "--show-current").strip() in {"", "main"}:
        raise RuntimeError("Push version increments from a PR branch, not main or detached HEAD.")
    base = base_version(root, plugin)
    target = increment(base, part)
    paths = [root / "plugins" / plugin / manifest for manifest in MANIFESTS]
    for path in paths:
        write_version(path, target)
    print(f"{plugin}: {base} ({BASE}) -> {target}")
    status = validate(root)
    if status:
        print("Validation failed; nothing committed or pushed.")
        return status
    if commit or push:
        commit_manifests(root, paths, plugin, target)
    if push:
        git(root, "push", "-u", "origin", "HEAD")
        print("Pushed.")
    return 0
