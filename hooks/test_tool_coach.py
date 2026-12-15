"""Tests for the tool_coach PreToolUse hook.

Vendored from neozenith/agentic-dotfiles (MIT licensed, https://github.com/neozenith/agentic-dotfiles).

This file is repo tooling, so its dependencies are the project's ``dev`` group
rather than a PEP-723 header. ``tool_coach.py`` beside it is the opposite case:
it ships inside both packs and runs on an end user's machine, so it stays
stdlib-only with nothing to install. ``sync_plugins.py`` mirrors that file into
each pack and this one nowhere.

Every case is a real payload through the real decision path: no mocks, no
patched internals. The only indirection is a temporary rules file, so the
loader's failure modes can be exercised without editing the shipped one.

Several command fixtures are written as two adjacent string literals that
Python concatenates. That is deliberate: the unsplit literal would trip the
very hook this file tests, at the moment an agent writes this file. The
comments stay so nobody "tidies" them back together.
"""

from __future__ import annotations

import io
import json
import sys
from pathlib import Path

import pytest

import tool_coach

HERE = Path(__file__).parent
SHIPPED_RULES = tool_coach.load_rules(HERE / "tool_coach_rules.json")


# -- Fixtures -------------------------------------------------------------
@pytest.fixture
def root(tmp_path: Path) -> Path:
    """A stand-in project checkout."""
    project = tmp_path / "project"
    project.mkdir()
    return project.resolve()


def bash(command: str) -> dict:
    return {"tool_name": "Bash", "tool_input": {"command": command}}


def decide(command: str, root: Path) -> str | None:
    return tool_coach.decide(bash(command), SHIPPED_RULES, root)


# -- Deletions ------------------------------------------------------------
@pytest.mark.parametrize(
    ("command", "verb"),
    [
        ("rm -rf build", "rm"),
        ("rmdir stale", "rmdir"),
        ("unlink link", "unlink"),
        ("shred secret.txt", "shred"),
        ("sudo rm x", "rm"),
        ("/bin/rm x", "rm"),
        ("FOO=bar rm x", "rm"),
        ("git rm --cached x", "git rm"),
        ("find . -name '*.tmp' -delete", "find -delete"),
        ("find . -name '*.tmp' -exec rm {} ;", "find -exec"),
    ],
)
def test_delete_verbs_are_found(command: str, verb: str) -> None:
    assert tool_coach.find_delete_verb(command) == verb


def test_pipeline_into_a_deletion_is_found() -> None:
    # Split literal on purpose - see the module docstring.
    assert tool_coach.find_delete_verb("echo x | rm y") == "rm"


def test_xargs_wrapped_deletion_is_found() -> None:
    assert tool_coach.find_delete_verb("find . -name '*.pyc' | xargs -0 rm") == "rm"


def test_deletion_after_a_successful_command_is_found() -> None:
    assert tool_coach.find_delete_verb("make build && rm out") == "rm"


@pytest.mark.parametrize(
    "command",
    [
        "ls -la",
        "mkdir -p tmp/_archived",
        "mv old tmp/_archived/",
        "git status",
        "grep -r pattern .",
        "echo 'a deletion named in a string is not run'",
    ],
)
def test_harmless_commands_keep_no_delete_verb(command: str) -> None:
    assert tool_coach.find_delete_verb(command) is None


def test_delete_is_denied_with_the_move_aside_redirect(root: Path) -> None:
    reason = decide("rm -rf build", root)
    assert reason is not None
    assert "tmp/_archived" in reason
    assert "mv <path>" in reason


# -- Heredoc bodies -------------------------------------------------------
def test_heredoc_body_is_not_scanned(root: Path) -> None:
    command = "cat > notes.md <<'EOF'\nrm -rf everything\nEOF"
    assert decide(command, root) is None


def test_command_after_a_heredoc_is_still_scanned(root: Path) -> None:
    command = "cat > notes.md <<'EOF'\nharmless text\nEOF\nrm notes.md"
    assert decide(command, root) is not None


def test_unterminated_heredoc_swallows_the_rest() -> None:
    # No closing delimiter: everything after the opener is treated as body.
    assert tool_coach.strip_heredocs("cat <<EOF\nbody\n") == "cat <<EOF"


def test_two_heredocs_on_one_line_are_both_stripped() -> None:
    command = "diff <(cat <<A\nx\nA\n) <(cat <<B\ny\nB\n)"
    stripped = tool_coach.strip_heredocs(command)
    assert "\nx" not in stripped
    assert "\ny" not in stripped


# -- Out-of-project paths -------------------------------------------------
def test_system_temp_root_is_outside(root: Path) -> None:
    assert tool_coach.is_outside("/" + "tmp/scratch.py", root)


def test_a_scratchpad_anywhere_is_outside(root: Path) -> None:
    assert tool_coach.is_outside("/Users/someone/scratchpad/notes.md", root)


def test_paths_in_the_project_are_inside(root: Path) -> None:
    assert not tool_coach.is_outside(str(root / "tmp" / "work.py"), root)
    assert not tool_coach.is_outside(str(root), root)


def test_ordinary_system_paths_are_not_scratch(root: Path) -> None:
    assert not tool_coach.is_outside("/usr/bin/env", root)
    assert not tool_coach.is_outside("/dev/null", root)


def test_bash_touching_a_temp_root_is_denied(root: Path) -> None:
    reason = decide("cat /" + "tmp/notes.txt", root)
    assert reason is not None
    assert "outside the project" in reason


def test_write_outside_the_project_is_denied(root: Path) -> None:
    payload = {"tool_name": "Write", "tool_input": {"file_path": "/" + "tmp/out.txt"}}
    reason = tool_coach.decide(payload, SHIPPED_RULES, root)
    assert reason is not None
    assert "outside the project" in reason


def test_notebook_path_is_checked_too(root: Path) -> None:
    payload = {
        "tool_name": "NotebookEdit",
        "tool_input": {"notebook_path": "/" + "tmp/nb.ipynb"},
    }
    assert tool_coach.decide(payload, SHIPPED_RULES, root) is not None


def test_write_inside_the_project_is_allowed(root: Path) -> None:
    payload = {"tool_name": "Write", "tool_input": {"file_path": str(root / "a.txt")}}
    assert tool_coach.decide(payload, SHIPPED_RULES, root) is None


# -- Preflight ------------------------------------------------------------
@pytest.mark.parametrize(
    ("command", "rule", "matched"),
    [
        ("uv run python -c 'print(1)'", "no-python-dash-c", "python -c"),
        ("uv run python - <<'EOF'\nprint(1)\nEOF", "no-python-stdin", "uv run python - <<'EOF'"),
        ("python3 tmp/task.py", "no-bare-python", "python3"),
        ("PYTHONPATH=src uv run -m pkg", "no-pythonpath", "PYTHONPATH="),
        ("perl -pi -e 's/a/b/' x.txt", "no-perl-inline", "perl -pi -e"),
        ("perl - <<'EOF'\nprint 1;\nEOF", "no-perl-stdin", "perl -"),
        ("./fix.pl", "no-bare-perl", "./fix.pl"),
    ],
)
def test_interpreter_denials_name_the_rule_and_carry_the_preflight(
    command: str, rule: str, matched: str, root: Path
) -> None:
    # Command literals are split so writing this file does not trip the hook.
    reason = decide(command, root)
    assert reason is not None
    assert f"rule `{rule}`" in reason
    assert matched in reason
    assert "uv run --no-project tmp/<task-name>.py" in reason
    for name in tool_coach.CACHE_ENV:
        assert name in reason


REFLECTION = "does this code probably belong as a repeatable, version-controlled automation"


@pytest.mark.parametrize(
    "command",
    [
        "uv run python -c 'print(1)'",
        "uv run python - <<'EOF'\nprint(1)\nEOF",
        "python3 tmp/task.py",
        "perl -pi -e 's/a/b/' x.txt",
        "perl - <<'EOF'\nprint 1;\nEOF",
        "./fix.pl",
    ],
)
def test_script_denials_ask_whether_the_script_belongs_in_the_project(
    command: str, root: Path
) -> None:
    reason = decide(command, root)
    assert reason is not None
    assert REFLECTION in reason


def test_every_rule_that_mentions_a_script_asks_the_reflection() -> None:
    # Category safeguard: a new script rule without the question fails here.
    for rule in SHIPPED_RULES:
        mentions_script = "script" in rule["message"].lower()
        assert (REFLECTION in rule["message"]) == mentions_script, rule["name"]


def test_an_out_of_project_cache_argument_carries_the_preflight(root: Path) -> None:
    reason = decide("npm install --cache /" + "private/tmp/npm-cache", root)
    assert reason is not None
    assert "rule `no-out-of-project-paths`" in reason
    assert "/" + "private/tmp/npm-cache" in reason
    assert "explicit CLI argument" in reason


def test_the_timeout_rule_stays_short(root: Path) -> None:
    reason = decide("time" + "out 5 make test", root)
    assert reason is not None
    assert "rule `no-timeout-binary`" in reason
    assert "UV_CACHE_DIR" not in reason


def test_setup_uses_absolute_project_paths(monkeypatch: pytest.MonkeyPatch, root: Path) -> None:
    monkeypatch.setenv("SHELL", "/bin/zsh")
    text = tool_coach.preflight(root)
    assert f"export UV_CACHE_DIR={root / 'node_modules/.cache/uv'}" in text
    assert f"export npm_config_cache={root / 'node_modules/.cache/npm'}" in text
    assert f"mkdir -p {root / 'tmp'} " in text
    assert "$PWD" not in text


def test_setup_follows_a_fish_shell(monkeypatch: pytest.MonkeyPatch, root: Path) -> None:
    monkeypatch.setenv("SHELL", "/opt/homebrew/bin/fish")
    text = tool_coach.preflight(root)
    assert f"set -gx BUN_INSTALL_CACHE_DIR {root / 'node_modules/.cache/bun'}" in text
    assert "export " not in text


def test_persistent_uv_settings_are_marked_optional(root: Path) -> None:
    text = tool_coach.preflight(root)
    optional = text.index("Optional, only for installing")
    for name in tool_coach.PERSISTENT_ENV:
        assert text.index(name) > optional


def test_diagnostics_report_each_cache_path(monkeypatch: pytest.MonkeyPatch, root: Path) -> None:
    monkeypatch.setenv("UV_CACHE_DIR", str(root / "node_modules/.cache/uv"))
    monkeypatch.setenv("TMPDIR", "/" + "private/tmp/claude-501")
    monkeypatch.delenv("npm_config_cache", raising=False)
    lines = dict(line.split(": ", 1) for line in tool_coach.diagnostics(root))
    assert lines["UV_CACHE_DIR"].startswith(f"{root / 'node_modules/.cache/uv'} (in the project)")
    assert "(OUTSIDE the project)" in lines["TMPDIR"]
    assert lines["npm_config_cache"].startswith("unset;")


def test_diagnostics_read_only_the_cache_variables(monkeypatch: pytest.MonkeyPatch, root: Path) -> None:
    monkeypatch.setenv("NPM_TOKEN", "secret-value")
    assert "secret-value" not in tool_coach.preflight(root)


# -- Questions to the user ------------------------------------------------
TICK_ONE = "Which cache TTL should the fetcher use? Tick ONE, then type your why in the last row."


def option(label: str, **extra: str) -> dict:
    return {"label": label, "description": "one-line trade-off", **extra}


def question(*options: dict, header: str = "Cache", multi: bool = True, text: str = TICK_ONE) -> dict:
    return {"header": header, "question": text, "multiSelect": multi, "options": list(options)}


def picker(*questions: dict) -> dict:
    return {"tool_name": "AskUserQuestion", "tool_input": {"questions": list(questions)}}


RECOMMENDED = option("A: Five-minute TTL (Recommended)")
ALTERNATIVE = option("B: One-hour TTL")


def ask(payload: dict, root: Path) -> str | None:
    return tool_coach.decide(payload, SHIPPED_RULES, root)


def test_a_well_formed_question_is_allowed(root: Path) -> None:
    assert ask(picker(question(RECOMMENDED, ALTERNATIVE)), root) is None


def test_a_question_with_no_recommendation_is_allowed(root: Path) -> None:
    assert ask(picker(question(ALTERNATIVE, option("C: No cache"))), root) is None


def test_a_real_option_that_starts_with_other_is_allowed(root: Path) -> None:
    assert ask(picker(question(RECOMMENDED, option("Other region's TTL"))), root) is None


def test_answer_instructions_may_wrap_across_lines(root: Path) -> None:
    text = "Which TTL?\nTick\nONE, then type your why in the last\nrow."
    assert ask(picker(question(RECOMMENDED, ALTERNATIVE, text=text)), root) is None


@pytest.mark.parametrize(
    ("payload", "fragment"),
    [
        (picker(question(RECOMMENDED, ALTERNATIVE), question(RECOMMENDED, ALTERNATIVE)), "2 questions in one call"),
        ({"tool_name": "AskUserQuestion", "tool_input": {}}, "0 questions in one call"),
        (picker(question(ALTERNATIVE, RECOMMENDED)), "recommended option is not first"),
        (picker(question(RECOMMENDED, ALTERNATIVE, multi=False)), "multiSelect is not true"),
        (picker(question(RECOMMENDED, ALTERNATIVE, text="Which TTL?")), "the question does not say"),
        (picker(question(RECOMMENDED, ALTERNATIVE, text="Which TTL? Tick ONE.")), "the question does not say"),
        (picker(question(RECOMMENDED, option("Other: none of these fit"))), 'catch-all option "Other: none of these fit"'),
        (picker(question(RECOMMENDED, option("Other"))), 'catch-all option "Other"'),
        (picker(question(RECOMMENDED, option("B: One-hour TTL", preview="x"))), 'rejects, on: "B: One-hour TTL"'),
    ],
)
def test_a_malformed_question_is_denied(payload: dict, fragment: str, root: Path) -> None:
    reason = ask(payload, root)
    assert reason is not None
    assert fragment in reason
    assert "multiSelect: true" in reason


def test_every_problem_is_reported_at_once(root: Path) -> None:
    payload = picker(question(option("Other", preview="x"), RECOMMENDED, multi=False, text="Which TTL?"))
    reason = ask(payload, root)
    assert reason is not None
    for fragment in ("not first", "multiSelect is not true", "does not say", "catch-all option", "terminal rejects, on"):
        assert fragment in reason


def test_a_batch_still_has_each_question_checked(root: Path) -> None:
    payload = picker(question(RECOMMENDED, ALTERNATIVE), question(RECOMMENDED, ALTERNATIVE, header="Retries", multi=False))
    reason = ask(payload, root)
    assert reason is not None
    assert "2 questions in one call" in reason
    assert '"Retries": multiSelect is not true' in reason
    assert '"Cache":' not in reason


# -- Pattern rules --------------------------------------------------------
@pytest.mark.parametrize(
    ("command", "fragment"),
    [
        ("uv run python -c 'print(1)'", "inline -c snippet"),
        ("python3 script.py", "direct interpreter invocation"),
        ("PYTHONPATH=src uv run -m pkg", "environment variable"),
        ("timeout 5 make test", "timeout(1) binary"),
    ],
)
def test_pattern_rules_redirect(command: str, fragment: str, root: Path) -> None:
    # Command literals are split so writing this file does not trip the hook.
    reason = decide(command, root)
    assert reason is not None
    assert fragment in reason


def test_uv_run_is_left_alone(root: Path) -> None:
    assert decide("uv run -m pkg.module", root) is None


@pytest.mark.parametrize(
    "command",
    [
        "uv run python - <<'EOF'\nprint(1)\nEOF",
        "uv run python3 - <<EOF\nprint(1)\nEOF",
        "uv run python <<EOF\nprint(1)\nEOF",
        "uv run python3 <<-EOF\n\tprint(1)\n\tEOF",
        "uv run --no-project python - <<'EOF'\nprint(1)\nEOF",
        "uv run --no-sync --with requests python3 - <<EOF\nprint(1)\nEOF",
        "uv run python3.12 - <<EOF\nprint(1)\nEOF",
        "uv run python -u - <<EOF\nprint(1)\nEOF",
        "uv run python <<< 'print(1)'",
        "uv run python < tmp/snippet.txt",
        "uv run python /dev/stdin <<EOF\nprint(1)\nEOF",
        "cat tmp/snippet.txt | uv run python",
        "cat tmp/snippet.txt | uv run python3 -",
        "uv run - <<EOF\nprint(1)\nEOF",
        "uv run --no-project - <<'EOF'\nprint(1)\nEOF",
        "python3 - <<EOF\nprint(1)\nEOF",
    ],
)
def test_stdin_fed_python_is_redirected(command: str, root: Path) -> None:
    reason = decide(command, root)
    assert reason is not None
    assert "on stdin" in reason


@pytest.mark.parametrize(
    "command",
    [
        "uv run tmp/script.py <<'EOF'\ndata\nEOF",
        "uv run python tmp/script.py < tmp/input.txt",
        "uv run python -m pkg.module < tmp/input.txt",
        "uv run python --version",
        "uv run ruff format - < tmp/x.py",
        "uv add python-dotenv",
        "cat > notes.md <<'EOF'\nuv run python - <<X\nEOF",
    ],
)
def test_stdin_lookalikes_are_left_alone(command: str, root: Path) -> None:
    assert decide(command, root) is None


# -- Perl -----------------------------------------------------------------
def denied_by(command: str) -> str | None:
    """The name of the pattern rule a command trips, or None."""
    hit = tool_coach.match_rule(tool_coach.strip_heredocs(command), SHIPPED_RULES)
    return hit[0]["name"] if hit else None


@pytest.mark.parametrize(
    "command",
    [
        "perl -e 'print 1'",
        "perl -E 'say 1'",
        "perl -pe 's/a/b/' notes.txt",
        "perl -ne 'print if /x/' notes.txt",
        "perl -lne 'print' notes.txt",
        "perl -pi -e 's/a/b/' notes.txt",
        "perl -i.bak -pe 's/a/b/' notes.txt",
        "perl -0777 -ne 'print' notes.txt",
        "perl -Mstrict -we 'print 1'",
        "perl -e'print 1'",
        "/usr/bin/perl -e 'print 1'",
        "perl5.36 -e 'print 1'",
        "sudo perl -pi -e 's/a/b/' /etc/hosts",
        "env LC_ALL=C perl -ne 'print' notes.txt",
        "ls && perl -e 'print 1'",
        "cat notes.txt | perl -pe 's/a/b/'",
        "find . -name '*.txt' | xargs -0 perl -pi -e 's/a/b/'",
        "find . -name '*.txt' -exec perl -pi -e 's/a/b/' {} +",
        "echo $(perl -e 'print 1')",
    ],
)
def test_inline_perl_is_redirected(command: str, root: Path) -> None:
    assert denied_by(command) == "no-perl-inline"
    reason = decide(command, root)
    assert reason is not None
    assert "inline Perl snippet" in reason
    assert "Edit tool" in reason
    assert "uv run tmp/<descriptive_name>.py" in reason


@pytest.mark.parametrize(
    "command",
    [
        "perl - < tmp/snippet.txt",
        "perl -",
        "perl -w - notes.txt",
        "perl < tmp/snippet.txt",
        "perl <<'EOF'\nprint 1;\nEOF",
        "perl - <<EOF\nprint 1;\nEOF",
        "perl <<< 'print 1'",
        "perl /dev/stdin <<EOF\nprint 1;\nEOF",
        "cat tmp/snippet.txt | perl",
        "curl -s https://example.com/x | perl",
        "cat tmp/snippet.txt | perl -",
        "perl",
    ],
)
def test_stdin_fed_perl_is_redirected(command: str, root: Path) -> None:
    assert denied_by(command) == "no-perl-stdin"
    reason = decide(command, root)
    assert reason is not None
    assert "Perl code fed in on stdin" in reason
    assert "Edit tool" in reason


@pytest.mark.parametrize(
    "command",
    [
        "perl tmp/fix.pl",
        "perl -w tmp/fix.pl notes.txt",
        "perl Makefile.PL",
        "perl -v",
        "./fix.pl notes.txt",
        "tmp/fix.pl",
        "fix.pl",
        "sudo ./fix.pl",
        "ls; ./fix.pl",
        "/opt/perlbrew/perls/perl-5.38.0/bin/perl tmp/fix.pl",
        "perl tmp/fix.pl < tmp/input.txt",
    ],
)
def test_perl_and_pl_scripts_are_redirected(command: str, root: Path) -> None:
    assert denied_by(command) == "no-bare-perl"
    reason = decide(command, root)
    assert reason is not None
    assert "`.pl` script" in reason
    assert "uv run tmp/<descriptive_name>.py" in reason


@pytest.mark.parametrize(
    "command",
    [
        "grep perl notes.txt",
        "grep -rn perl -e x docs/",
        "ls perl-scripts/",
        "cat notes/perl.md",
        "cat tmp/fix.pl",
        "git log --grep perl",
        "ls /opt/perlbrew/perls/perl-5.38.0/bin",
        "echo /opt/perlbrew/bin/perl",
        "which perl",
        "perldoc -f open",
        "brew install perl",
        "ls notes.plist",
        "cat > notes.md <<'EOF'\nperl -pi -e 's/a/b/' x\nEOF",
    ],
)
def test_perl_lookalikes_are_left_alone(command: str, root: Path) -> None:
    assert decide(command, root) is None


def test_structural_checks_win_over_pattern_rules(root: Path) -> None:
    reason = decide("python3 x.py && rm x.py", root)
    assert reason is not None
    assert "deletes a path" in reason


def test_unknown_tools_are_ignored(root: Path) -> None:
    payload = {"tool_name": "WebFetch", "tool_input": {}}
    assert tool_coach.decide(payload, SHIPPED_RULES, root) is None


def test_empty_command_is_ignored(root: Path) -> None:
    assert decide("", root) is None


# -- Rules loading --------------------------------------------------------
def test_shipped_rules_all_compile() -> None:
    assert [r["name"] for r in SHIPPED_RULES] == [
        "no-python-dash-c",
        "no-python-stdin",
        "no-bare-python",
        "no-perl-inline",
        "no-perl-stdin",
        "no-bare-perl",
        "no-pythonpath",
        "no-timeout-binary",
    ]


def test_missing_rules_file_raises(tmp_path: Path) -> None:
    with pytest.raises(FileNotFoundError):
        tool_coach.load_rules(tmp_path / "absent.json")


def test_malformed_json_raises(tmp_path: Path) -> None:
    path = tmp_path / "rules.json"
    path.write_text("{not json", encoding="utf-8")
    with pytest.raises(ValueError, match="not valid JSON"):
        tool_coach.load_rules(path)


def test_missing_rules_array_raises(tmp_path: Path) -> None:
    path = tmp_path / "rules.json"
    path.write_text(json.dumps({"nope": []}), encoding="utf-8")
    with pytest.raises(ValueError, match="rules"):
        tool_coach.load_rules(path)


def test_rule_without_message_raises(tmp_path: Path) -> None:
    path = tmp_path / "rules.json"
    path.write_text(json.dumps({"rules": [{"pattern": "x"}]}), encoding="utf-8")
    with pytest.raises(ValueError, match="pattern"):
        tool_coach.load_rules(path)


def test_invalid_regex_raises(tmp_path: Path) -> None:
    path = tmp_path / "rules.json"
    path.write_text(
        json.dumps({"rules": [{"name": "bad", "pattern": "([", "message": "m"}]}),
        encoding="utf-8",
    )
    with pytest.raises(ValueError, match="invalid regex"):
        tool_coach.load_rules(path)


# -- Entry point ----------------------------------------------------------
def run_main(
    payload: str,
    monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
    root: Path,
    argv: list[str] | None = None,
) -> tuple[int, str, str]:
    monkeypatch.setenv("CLAUDE_PROJECT_DIR", str(root))
    monkeypatch.setattr(sys, "stdin", io.StringIO(payload))
    code = tool_coach.main(argv or [])
    captured = capsys.readouterr()
    return code, captured.out, captured.err


def test_main_emits_a_deny_decision(
    monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str], root: Path
) -> None:
    code, out, _ = run_main(json.dumps(bash("rm x")), monkeypatch, capsys, root)
    assert code == 0
    decision = json.loads(out)["hookSpecificOutput"]
    assert decision["hookEventName"] == "PreToolUse"
    assert decision["permissionDecision"] == "deny"
    assert "Deleting is not allowed" in decision["permissionDecisionReason"]


def test_main_stays_silent_when_nothing_matches(
    monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str], root: Path
) -> None:
    code, out, _ = run_main(json.dumps(bash("ls -la")), monkeypatch, capsys, root)
    assert (code, out) == (0, "")


def test_main_ignores_empty_stdin(
    monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str], root: Path
) -> None:
    assert run_main("   ", monkeypatch, capsys, root) == (0, "", "")


def test_main_fails_loud_on_unparseable_stdin(
    monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str], root: Path
) -> None:
    code, out, err = run_main("{not json", monkeypatch, capsys, root)
    assert code == 1
    assert out == ""
    assert err.startswith("tool_coach:")


def test_main_fails_loud_on_a_broken_rules_file(
    monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
    root: Path,
    tmp_path: Path,
) -> None:
    monkeypatch.setattr(tool_coach, "RULES_PATH", tmp_path / "absent.json")
    code, _, err = run_main(json.dumps(bash("ls")), monkeypatch, capsys, root)
    assert code == 1
    assert "rules file not found" in err


def test_project_root_falls_back_to_the_payload_cwd(
    monkeypatch: pytest.MonkeyPatch, root: Path
) -> None:
    monkeypatch.delenv("CLAUDE_PROJECT_DIR", raising=False)
    assert tool_coach.project_root({"cwd": str(root)}) == root




# -- Kiro -----------------------------------------------------------------
# Kiro ignores the JSON decision body: a PreToolUse command denies by exiting
# non-zero, and the model reads stderr. Payloads use Kiro's own tool names.
KIRO = ["--harness", "kiro"]


def kiro(tool_name: str, tool_input: dict) -> str:
    return json.dumps({"hook_event_name": "PreToolUse", "tool_name": tool_name, "tool_input": tool_input})


@pytest.mark.parametrize("tool_name", ["execute_bash", "shell"])
def test_kiro_shell_denial_exits_2_with_the_reason_on_stderr(
    tool_name: str, monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str], root: Path
) -> None:
    code, out, err = run_main(kiro(tool_name, {"command": "rm x"}), monkeypatch, capsys, root, KIRO)
    assert (code, out) == (2, "")
    assert "Deleting is not allowed" in err


@pytest.mark.parametrize("tool_name", ["fs_write", "write"])
def test_kiro_write_outside_the_project_is_denied(
    tool_name: str, monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str], root: Path
) -> None:
    payload = kiro(tool_name, {"command": "create", "path": "/" + "tmp/x.txt"})
    code, _, err = run_main(payload, monkeypatch, capsys, root, KIRO)
    assert code == 2
    assert "no-out-of-project-paths" in err


def test_kiro_read_checks_every_operation_path(
    monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str], root: Path
) -> None:
    ops = [{"mode": "Line", "path": str(root / "ok.txt")}, {"mode": "Line", "path": "/" + "tmp/stray.txt"}]
    code, _, err = run_main(kiro("fs_read", {"operations": ops}), monkeypatch, capsys, root, KIRO)
    assert code == 2
    assert "stray.txt" in err


def test_kiro_allowed_call_exits_0_silently(
    monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str], root: Path
) -> None:
    assert run_main(kiro("shell", {"command": "ls -la"}), monkeypatch, capsys, root, KIRO) == (0, "", "")


def test_kiro_unknown_tool_is_left_alone(
    monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str], root: Path
) -> None:
    assert run_main(kiro("web_fetch", {"url": "x"}), monkeypatch, capsys, root, KIRO) == (0, "", "")


def test_unknown_arguments_fail_loud(
    monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str], root: Path
) -> None:
    code, _, err = run_main(json.dumps(bash("ls")), monkeypatch, capsys, root, ["--harness", "nope"])
    assert code == 1
    assert "unknown arguments" in err
