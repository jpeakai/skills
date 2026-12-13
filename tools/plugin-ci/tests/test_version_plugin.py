"""Version increments and manifest rewrites, without Git."""

from pathlib import Path

import pytest

from plugin_ci.app import main
from plugin_ci.commands.manifests import write_field
from plugin_ci.commands.version_plugin import increment, known_plugins

REPO = Path(__file__).resolve().parents[3]


@pytest.mark.parametrize(("part", "expected"), [("major", "2.0.0"), ("minor", "1.3.0"), ("patch", "1.2.4")])
def test_each_increment(part: str, expected: str) -> None:
    assert increment("1.2.3", part) == expected


def test_rejects_non_semver() -> None:
    with pytest.raises(ValueError, match="not a MAJOR"):
        increment("1.2", "patch")


def test_rewrites_only_the_top_level_version(tmp_path: Path) -> None:
    manifest = tmp_path / "plugin.json"
    manifest.write_text('{\n  "version": "1.0.0",\n  "dep": {\n    "version": "9.9.9"\n  }\n}\n')
    write_field(manifest, "version", "1.1.0")
    assert manifest.read_text() == ('{\n  "version": "1.1.0",\n  "dep": {\n    "version": "9.9.9"\n  }\n}\n')
    manifest.write_text("{}\n")
    with pytest.raises(ValueError, match="0 top-level version fields"):
        write_field(manifest, "version", "1.1.0")


def test_unknown_plugin_lists_composition(capsys: pytest.CaptureFixture[str]) -> None:
    assert main(["--project-dir", str(REPO), "version", "patch", "nope"]) == 1
    error = capsys.readouterr().err
    for plugin in known_plugins(REPO):
        assert plugin in error
