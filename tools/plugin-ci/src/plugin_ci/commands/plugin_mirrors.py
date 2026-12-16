from __future__ import annotations

import subprocess
from pathlib import Path

from .manifests import DERIVED


def git(repo: Path, *args: str) -> str:
    result = subprocess.run(["git", "-C", str(repo), *args], text=True, capture_output=True, check=False)
    if result.returncode:
        raise RuntimeError(result.stderr.strip())
    return result.stdout


def changed_paths(repo: Path) -> list[str]:
    staged = git(repo, "diff", "--cached", "--no-renames", "--name-only", "-z")
    unstaged = git(repo, "diff", "--no-renames", "--name-only", "-z")
    untracked = git(repo, "ls-files", "--others", "--exclude-standard", "-z")
    return sorted(set((staged + unstaged + untracked).split("\0")) - {""})


GENERATED_PATH_PARTS = 4


def is_generated(path: str) -> bool:
    parts = Path(path).parts
    if len(parts) < GENERATED_PATH_PARTS or parts[0] != "plugins":
        return False
    # Sync writes each derived manifest's fields from the authored plugin.json.
    return parts[2] in {"skills", "hooks"} or "/".join(parts[2:]) in DERIVED


def check_worktree(repo: Path) -> list[str]:
    paths = changed_paths(repo)
    authored = [path for path in paths if not is_generated(path)]
    if authored:
        raise RuntimeError("Authored files have uncommitted changes:\n" + "\n".join(authored))
    return paths


def require_clean(repo: Path) -> None:
    """Local checks write nothing tracked, so any change to a generated copy is a stray write."""
    generated = check_worktree(repo)
    if generated:
        raise RuntimeError(
            "Generated plugin copies have uncommitted changes; only the workflow on main writes them.\n"
            "Restore them from HEAD and delete any untracked ones:\n" + "\n".join(generated)
        )


def commit_mirrors(repo: Path, push: bool) -> None:
    if git(repo, "branch", "--show-current").strip() != "main":
        raise RuntimeError("Generated plugin commits must be made on main.")
    if git(repo, "diff", "--cached", "--name-only"):
        raise RuntimeError("The index must be empty before committing generated plugins.")
    paths = check_worktree(repo)
    if paths:
        git(repo, "add", "-A", "--", *paths)
        git(
            repo,
            "commit",
            "--no-gpg-sign",
            "-m",
            "chore: sync generated plugin mirrors",
        )
        print("Committed generated plugin mirrors.")
    else:
        print("Generated plugins have no changes to commit.")
    if push:
        git(repo, "push", "origin", "HEAD:refs/heads/main")
