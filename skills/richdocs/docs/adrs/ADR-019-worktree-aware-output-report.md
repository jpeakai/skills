# ADR-019: the output report is worktree-aware and prints absolute paths

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-09-06 |
| **Provenance** | ADR-019 in the richdocs ADR log (resources/adr-log.md), 2026-09-06 |
| **Relates to** | - |
| **Enforced in** | `scripts/md2html.py` |

## Decision

### The lens

#### Given

Docs are generated across a multi-worktree checkout; the source `.md` frequently sits in a different worktree than the process cwd.
The old `wrote <path>` line was relative, so it only cmd+clicked open when the editor root matched cwd.
The output also carried no worktree or branch context, so cross-worktree docs in flight had no concise shared name.

#### We prefer

After every render, `main()` prints a `── richdoc output ──` block via `output_report()`: slug (the doc stem), worktree dir and branch resolved from the **output file's own directory** with `git -C <dir> rev-parse` (never the cwd), absolute source and html paths, any extra companion files, and two serve commands (`serve.py` no-store and stdlib `python3 -m http.server --directory <abs-dir>`) from `serve_commands()`.
`git_context()` is read-only and returns `(None, None)` outside a git worktree rather than raising.
The old `--serve-hint` print branch is subsumed; the flag remains parsed for back-compat.
Over a relative `wrote <path>` line.

#### Because

When a tool emits a path a human is meant to act on, resolve it from the artefact's own location and print it **absolute**: a relative path silently assumes the reader shares your cwd, which across worktrees they do not.

#### Unless

Docs are only ever generated and opened from one working directory.

## Consequences

### Pros

- Every reported path opens from any worktree.
- A non-git output dir still gets absolute paths and serve commands.

### Cons

- `git` is invoked read-only twice per run; an unborn branch resolves to `-`.
