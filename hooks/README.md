# hooks/

A `PreToolUse` guardrail hook, wired once and shared by both ecosystems this repo publishes a plugin for: **Claude Code** and **Codex CLI**.
**Kiro** runs the same script through `--harness kiro`, wired from [kiro-conf/](../kiro-conf/README.md) because a Kiro power cannot carry hooks.

## What it does

**`tool_coach.py`** reads the PreToolUse event on stdin.
When a tool call breaks one of this repo's working agreements, it returns a `deny` decision.
The *reason* on that decision is a coaching message saying what to do instead.
A plain "permission denied" teaches nothing and invites the model to retry near-miss variants; a redirect ends the loop in one turn.

| Check | Kind | Applies to |
|-------|------|------------|
| No deletions | structural | Bash |
| No out-of-project scratch space | structural | Bash, Write, Edit, NotebookEdit, Read |
| One question at a time, recommendation first, an `Other:` option, notes on every option | structural | AskUserQuestion |
| Tool-choice coaching (inline Python `-c` and Perl `-e` snippets, interpreters fed code on stdin, bare interpreters and `.pl` scripts, manual `PYTHONPATH`, the `timeout` binary) | pattern rules in `tool_coach_rules.json` | Bash |

Every denial opens with the rule it applied and the exact command line or path that tripped it.
A Python or Perl rule, or an out-of-project path, in a Bash command also appends the **preflight**: one complete, project-local setup for the next retry.

- **Setup:** directory creation and environment exports keep temporary files and package caches under `node_modules/.cache/`.
  Paths are absolute, and the syntax follows `$SHELL` (fish gets `set -gx`).
- **Diagnostics:** each of those variables as the hook sees it, marked in or outside the project.
  The Bun, uv and npm cache inspection commands confirm the paths actually used.
  Only those four variables are read, so no credential can leak.
- **Python recipe:** a named file under `tmp/`, run with `uv run --no-project`.
- **Scope:** explicit `--cache` arguments override the exports, fresh shells may not inherit them, and workers need the same setup.
- **Optional:** uv tool, tool-binary and Python-install directories are configured separately for managed installs.

Without it a model fixes the one restriction it was told about and hits the next a turn later.
Each parallel worker then repeats the same walk.
The hook is stateless, so every relevant denial carries the preflight rather than only the first.
Set `"preflight": true` on a pattern rule to attach it.

Every rule whose message mentions a script also asks the model whether that script belongs as a repeatable, version-controlled automation for the project rather than a one-off file under `tmp/`.
Set `"reflect": true` on such a rule to attach the question; a test fails when a script rule lacks it.

```mermaid
flowchart LR
    T["Tool call<br/>Bash / file tools / AskUserQuestion"]:::input
    H["tool_coach.py<br/>PreToolUse"]:::proc
    S["Structural checks<br/>argv-parsed"]:::check
    P["Pattern rules<br/>editable JSON"]:::check
    A["allow<br/>call proceeds"]:::ok
    D["deny + coaching<br/>do this instead"]:::deny

    T --> H
    H --> S
    H --> P
    S --> D
    P --> D
    S --> A
    P --> A

    classDef input fill:#2563eb,stroke:#bfdbfe,color:#ffffff,stroke-width:2px
    classDef proc  fill:#7c3aed,stroke:#ddd6fe,color:#ffffff,stroke-width:2px
    classDef check fill:#92400e,stroke:#fde68a,color:#ffffff,stroke-width:2px
    classDef ok    fill:#065f46,stroke:#a7f3d0,color:#ffffff,stroke-width:2px
    classDef deny  fill:#be123c,stroke:#fecdd3,color:#ffffff,stroke-width:2px
```

*A denial carries a redirect, not a dead end.* Same shape in both agents.

<details>
<summary>📋 Complete diagram — the checks, the wire format, and both harnesses</summary>

```mermaid
flowchart TB
    subgraph agents["Either agent"]
        CC["Claude Code<br/>plugin hooks.json"]:::host
        CX["Codex<br/>manifest hooks path"]:::host
    end

    EV["PreToolUse event JSON<br/>tool_name, tool_input, cwd"]:::input
    HD["Heredoc bodies stripped<br/>docs about a command are safe"]:::proc
    H["tool_coach.py"]:::proc

    subgraph checks["Checks"]
        ND["No deletions<br/>rm, git rm, find -delete"]:::check
        NS["No scratch outside project"]:::check
        QS["One question at a time<br/>Other option, notes everywhere"]:::check
        TR["tool_coach_rules.json<br/>inline -c, stdin, bare interpreters"]:::check
    end

    OUT["hookSpecificOutput<br/>permissionDecision + reason"]:::proc
    A["allow"]:::ok
    D["deny with the fix"]:::deny
    ERR["Malformed rules<br/>exit 1, fail loud"]:::deny

    CC --> EV
    CX --> EV
    EV --> HD --> H
    H --> ND
    H --> NS
    H --> QS
    H --> TR
    ND & NS & QS & TR --> OUT
    OUT --> A
    OUT --> D
    H -.-> ERR

    classDef host  fill:#334155,stroke:#cbd5e1,color:#ffffff,stroke-width:2px
    classDef input fill:#2563eb,stroke:#bfdbfe,color:#ffffff,stroke-width:2px
    classDef proc  fill:#7c3aed,stroke:#ddd6fe,color:#ffffff,stroke-width:2px
    classDef check fill:#92400e,stroke:#fde68a,color:#ffffff,stroke-width:2px
    classDef ok    fill:#065f46,stroke:#a7f3d0,color:#ffffff,stroke-width:2px
    classDef deny  fill:#be123c,stroke:#fecdd3,color:#ffffff,stroke-width:2px
```

Both agents send the same event shape and read the same decision back, which is why one script serves both.
Failure is loud: a broken rules file exits 1 rather than silently allowing the call.

</details>

Structural checks parse the command into argv with `shlex`.
That catches forms a regex misses: elevated commands, argument expansion, absolute executable paths, environment prefixes, pipelines and deletion commands.
Pattern rules live in the JSON file and need no code change to add.
Heredoc bodies are stripped before any check runs, so writing *documentation about* a blocked command is never itself blocked.
Full behaviour and rationale are in the module docstrings of `tool_coach.py` and `tool_coach_rules.json`.

The implementation uses only Python standard-library modules.
There is nothing to install and no virtualenv to resolve, on every call in either agent.

## What's portable, and why

This directory is the plugin-facing, ecosystem-agnostic core: two stdlib Python scripts and a JSON rules file.
Neither reads a Claude-specific or Codex-specific API.
They only read the hook's stdin JSON and print a JSON decision to stdout.
Inbound they read:

- `tool_name`
- `tool_input`
- `cwd`

Outbound they write `hookSpecificOutput.{hookEventName,permissionDecision,permissionDecisionReason}`.
That is the *same* wire shape in both agents for `PreToolUse` today.
That's the "portable" part.

The wiring is `hooks/hooks.json`, one file registering the script against the `PreToolUse` event with a matcher.
It, too, is shared verbatim:

```jsonc
// hooks/hooks.json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash|Write|Edit|NotebookEdit|Read|AskUserQuestion",
        "hooks": [
          {
            "type": "command",
            "command": "python3 \"${CLAUDE_PLUGIN_ROOT}/hooks/tool_coach.py\"",
            "timeout": 10,
            "statusMessage": "Checking the call against this project's working agreements…"
          }
        ]
      }
    ]
  }
}
```

### Claude Code

This is the documented plugin convention.
A plugin's `hooks/hooks.json` is auto-discovered at the plugin root and merged into the session's hook config when the plugin is enabled.
No reference from `plugin.json` is needed, the same way `skills/` is auto-discovered. `${CLAUDE_PLUGIN_ROOT}` resolves to this plugin's install directory.
(Confirmed against [Claude Code plugin docs](https://code.claude.com/docs/en/plugins) and [hooks reference](https://code.claude.com/docs/en/hooks), September 2026.)

### Codex CLI

Codex CLI ships its own hooks engine in the hooks, plugin and configuration modules of [`openai/codex`](https://github.com/openai/codex).
It mirrors Claude Code's `PreToolUse` contract closely enough to be wire-compatible:

- Same event name (`PreToolUse`) and command-handler shape.
  Handlers declare their type, command, timeout and status message.
- Same output shape: the hook-specific event name, permission decision and reason.
  The decision permits, denies or asks about the tool call.
  This was verified against Codex's own generated JSON Schema fixture (`codex-rs/hooks/schema/generated/pre-tool-use.command.output.schema.json` at commit `1e66885a`).
- Codex's hook-command executor explicitly sets **`CLAUDE_PLUGIN_ROOT`** in the child process environment, alongside its own `PLUGIN_ROOT`.
  The code comment reads *"For OOTB compat with existing plugins that use this env var"* (`codex-rs/hooks/src/engine/*`).
  That is a deliberate interoperability decision on Codex's side, not an assumption made here.
- The plugin manifest loader (`codex-rs/core-plugins/src/manifest.rs`, `RawPluginManifestHooks`) accepts a `hooks` field in `.codex-plugin/plugin.json`.
  It takes a bare path string, an array of path strings, or an inline hooks object.
  The skills, apps and MCP-server fields also accept a bare string in this file.

  Its own unit test parses `"hooks": "./hooks.json"` (a bare string) into a resolved hook file path.
  A second fixture (`core-plugins/src/marketplace_tests.rs`) uses the array form, `"hooks": ["./hooks/session.json"]`.
  Both resolve to the same `PluginManifestHooks::Paths`.
  The loader reads it with `serde_json::from_str::<HooksFile>` (`core-plugins/src/loader.rs`), as plain JSON, the encoding Claude Code's plugin `hooks/hooks.json` also uses.

`.codex-plugin/plugin.json` in this repo declares `"hooks": "./hooks/hooks.json"`, the bare-string form exercised by that first unit test.
So the one file above wires the one script into both agents.

**Provenance note.** All of the above came from reading Codex's own source, not from stable public documentation.
The source read was the `openai/codex` repository at commit `c9c7b73c`, September 2026.
The evidence covers its hooks, plugin, core-plugin and hook-configuration modules, plus unit tests for the manifest shape used here.
Public docs were not an option, because `developers.openai.com/codex` was unreachable from the environment used for this research.

So treat the citations above as confirmed by reading the shipped source and its tests, not as guaranteed stable across future Codex releases.
This is a fast-moving part of that codebase.
One sign of it is the `plugin-creator` sample skill in the same checkout.
It ships a stricter scaffold-only validator (`codex-rs/skills/src/assets/samples/plugin-creator/scripts/validate_plugin.py`) whose `allowed_keys` for `plugin.json` does not yet list `hooks`.
That script is not the plugin loader and does not gate what Codex will run, but it suggests the surface was added recently.

If a future Codex build stops reading the `hooks` field, this hook simply will not be wired for Codex until that is fixed.
Nothing else in this repo depends on it, and the standalone install path below never depends on plugin-manifest support either way.

### What is Claude-only

Nothing in the *hook itself* is Claude-only, which was the point of vendoring stdlib-only scripts with no framework calls.
Today the wiring is not Claude-only either.
Both the Claude Code plugin convention and Codex's manifest loader pick up `hooks/hooks.json` the same way, per the source citations above.
The only real risk is drift over time in a part of Codex's codebase that is still actively changing.
See the provenance note.

## Install

### As part of this repo's plugins (recommended)

Already wired: see the root [README](../README.md#installing).
Installing `jpai-essentials`, in Claude Code or Codex, brings this hook with it.

This directory is canonical.
The sync script mirrors the hook wiring, implementation, pattern rules and this README into packs that enable hooks.
The tests stay here and are not published.
Edit the files here, then re-run the sync.
Never edit the copy inside a pack.

### Standalone, in any other project

Claude Code (`.claude/settings.json`, or a project's own `hooks/hooks.json` if it's itself a plugin):

```jsonc
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash|Write|Edit|NotebookEdit|Read|AskUserQuestion",
        "hooks": [
          {
            "type": "command",
            "command": "python3 \"$CLAUDE_PROJECT_DIR/.claude/hooks/tool_coach.py\"",
            "timeout": 10,
            "statusMessage": "Checking the call against this project's working agreements…"
          }
        ]
      }
    ]
  }
}
```

Copy `tool_coach.py` and `tool_coach_rules.json` to `.claude/hooks/` in the target repo (adjust the path in `command` to match).

### Kiro

Kiro is not wire-compatible, so the script takes `--harness kiro`.

- **Tool names are mapped.** `execute_bash`/`shell` get the Bash checks; `fs_write`/`write` and `fs_read`/`read` get the path check.
- **Every read path is checked.** A Kiro read can name several paths in `operations`; any one outside the project denies the call.
- **A denial is stderr plus exit 2.** Kiro ignores the JSON decision body and reads exit codes.
- **No `AskUserQuestion` check.** Kiro has no equivalent tool.

The wiring is [kiro-conf/hooks/tool_coach.json](../kiro-conf/hooks/tool_coach.json), installed by `make kiro-setup`.

## Failure behaviour

Fail **loud**, never open.
A missing or malformed rules file prints one line to stderr and exits 1.
The hook contract treats that as a non-blocking error.
The model sees the message, the call proceeds, and the breakage stays visible until it is fixed.
Kiro blocks the call on any non-zero exit, so under `--harness kiro` a broken rules file fails closed instead.

## Tests

Pytest comes from this repo's `dev` dependency group, so `uv run` resolves it with nothing to install first.

```sh
uv run pytest hooks/test_tool_coach.py --cov=tool_coach --cov-report=term-missing
```

The run reports the case count and the line coverage of `tool_coach.py`; read them there rather than here.
A bare `pytest hooks/test_tool_coach.py` works only if pytest is already on your path; `uv run` is the path that needs no setup.

No mocks: every case is a real payload through the real decision path.
