---
name: adr
description: "Architecture decision records: set up an ADR surface, migrate it between layouts, render an okf-yaml bundle, self-check its structure, and audit a repo's Value System for compliance. Modes: (1) AUDIT (default): run selfcheck, then flag NotAccepted records and Tension between Accepted records and principle skills, and a Gap only against a supplied ambiguity; (2) SELFCHECK: check records parse, the bundle is fresh, ids are stable, accepted records are unedited, relations resolve, supersession is whole and marked both ways, the agent file is wired and the index covers every scoped log, exiting non-zero on a violation so it can gate CI; (3) SETUP: create a surface (single-file ADRs.md, file-per-decision, or okf-yaml) with its template and agent-file link; (4) MIGRATE: move records between layouts, keeping every id; (5) RENDER: regenerate an okf-yaml bundle from its .yml records; (6) COMPACT: Maintainer-only purge. Use when asked to set up, check, self-check or audit ADRs or decision records, adopt okf-yaml/okf-yml, render an ADR bundle, migrate an ADR log, or on 'adr'. Skip when the ask is where documents live in general, or whether a decision's reasoning is good. Needs uv, and pypi.org on first run."
argument-hint: "[audit [ambiguity] | selfcheck [surface...] | setup [log|files|okf-yaml] | migrate <log|files|okf-yaml> | render <bundle-dir> | compact] (default: audit)"
user-invocable: true
---

# ADR

Keeps a repo's architecture decision records sound: the surface exists in a declared layout, every record has the right shape, accepted decisions stay accepted, and relations hold both ways.
A record's reasoning is cargo: this skill checks that it is present, never whether it is good.

Resources (read on first use):
- [resources/adr_template.md](resources/adr_template.md): the preferred shape of one record, one block per layout.
  It is a metadata table, then a Decision lens of Given / We prefer / Because / Unless, then Consequences.
  Load for setup, for migrate, and when selfcheck reports a record missing a part.
- [resources/adr_decision_theory.md](resources/adr_decision_theory.md): what a decision record captures (Facts, Value System, Lens, Decisional Balance, the Regulating Condition).
  Load with the template when authoring or migrating records.
- [resources/adr_compliance_theory.md](resources/adr_compliance_theory.md): how the Value System stays compliant (Proposed and Accepted, Tension, Gap, supersession through Given and Unless).
  Load for audit mode.
- [resources/adr_okf_yaml.md](resources/adr_okf_yaml.md): the named `okf-yaml` convention: record schema, relation vocabulary, bundle layout, finding table, migration and verification gate.
  Load whenever `okf-yaml` or `okf-yml` is named, declared in `docs/CONVENTIONS.md`, or observed.
  Accept either spelling; write `okf-yaml` in everything the skill emits.
- `resources/okf_yaml/`: the record schema and a worked two-record bundle that doubles as the generator's golden fixture.
- `resources/learned/adjudications.md`: prior user rulings on the conventions above.
  Treat each as decided; do not re-raise a finding it rejects, and append a new ruling in the same session it is made.

Run the scripts by their installed path, resolved as [Resolve the skill location](#resolve-the-skill-location) describes:

```sh
uv run --no-project --with PyYAML --with Jinja2 --with jsonschema {SKILLS_ROOT}/adr/scripts/adr_selfcheck.py [repo] [--surface PATH ...] [--json]
uv run --no-project --with PyYAML --with Jinja2 --with jsonschema {SKILLS_ROOT}/adr/scripts/okf_render.py <bundle-dir>
```

## Resolve the skill location

This skill works across Claude, Codex and Kiro.
`{SKILLS_ROOT}` is a placeholder for the absolute directory containing this installed skill's `adr/` directory.
Determine it from the skill location supplied by the active harness or the resolved path of this `SKILL.md`.
Verify that `{SKILLS_ROOT}/adr/SKILL.md` exists before running its scripts.
Substitute the resolved absolute path for `{SKILLS_ROOT}` in commands, quote paths containing spaces, and never pass the placeholder literally to a shell.
Keep the working directory at the target repository root.
Do not infer the installation location from the harness name or assume a repository-local installation.

## Mode selection

- `audit [ambiguity]` (default): run selfcheck, then apply the compliance theory to the Value System. Read-only.
- `selfcheck [surface...]`: run the structural checks and report. Read-only, and it gates CI.
- `setup [log|files|okf-yaml]`: create a surface where none exists.
- `migrate <log|files|okf-yaml>`: move an existing surface to another layout.
- `render <bundle-dir>`: regenerate an `okf-yaml` bundle from its records.
- `compact`: purge `superseded/` and optionally renumber, only on the Maintainer's explicit instruction.

## Step 0: find the surface (every mode)

1. **Declared**: a Dialect line in `docs/CONVENTIONS.md` naming the layout and path wins.
2. **Observed**: `adr_selfcheck.py` discovers `adrs/`, `adr/` and `decisions/` directories and `ADRs.md` / `DECISIONS.md` logs, shallowest first, skipping nested repos and test fixtures.
   The shallowest is the root surface; deeper ones are scoped logs.
3. **None**: selfcheck reports it; setup creates one.

Say which rung answered.
Never impose a layout over a declared or observed one: migrating is a recommendation, not a finding.

## Audit mode

Audit applies [resources/adr_compliance_theory.md](resources/adr_compliance_theory.md) to the repo's Value System.
It reports findings and never fixes them.

1. **Run selfcheck first.** Structure is settled before any Agent reads a record.
   On any selfcheck error, report the selfcheck table and stop: audit reads only a sound surface.
2. **Gather the Value System.** It is the current Accepted records of every surface, never `superseded/`, together with every Principle.
   A Principle is a `principle-*` skill: in the harness's skill list, at `{SKILLS_ROOT}/principle-*/SKILL.md`, or at `skills/principle-*/SKILL.md` in the repo.
3. **Flag NotAccepted.** List every Proposed record by its explicit name and path.
   NotAccepted is non-compliance: the record settles nothing until a human accepts it.
   Repeat the coaching reminder to the user verbatim, once:

   > AI can not be held liable for the acceptance of these decisions.
   > Please read and explicitly Approve or amend the Decision.

4. **Cross-check for Tension with subagents.** Two Accepted records or Principles whose decisions compete over the same subject are in Tension.
   - Split the Value System into groups of related records, and give each group to a finder subagent with the We prefer line of every other record.
   - Each finder argues adversarially that a pair competes, and returns both names, the subject and a quote from each.
   - Give each candidate to a fresh verifier subagent that tries to reconcile the pair through their Given and Unless clauses.
   - Report only the pairs the verifier cannot reconcile.
5. **Raise a Gap only against a supplied ambiguity.** With an `ambiguity` argument, report a Gap when no Accepted record or Principle resolves it.
   Without one, never hunt for Gaps.
6. **Report.** One table of NotAccepted, Tension and Gap rows, each with its evidence, after the selfcheck summary.
   A Tension resolves through a new Proposed record that supersedes one or both records whole, reasoning from their Given and Unless clauses.
   Never resolve a finding unasked.

Due diligence in the `concise-decisions` skill is the other audit of the Value System, and flags the same NotAccepted and Tension findings.

## Selfcheck mode

Run `adr_selfcheck.py` on the repo root.
Name the surfaces with `--surface` (root first) only when discovery picks the wrong ones.
It exits 1 on any error, so the same command gates CI.
Curation findings (a changed or removed accepted record, a numbering gap), NotAccepted and `name` are warnings, so they never fail the exit code.

| Check | Error when | Warning when |
|---|---|---|
| `accepted` | | a record is Proposed (NotAccepted): committing it is fine, but its exact wording is not an approved decision |
| `schema` | an `okf-yaml` record fails its schema (the bundle's own `record.schema.json` wins); a markdown record has no Status, decision statement or reasoning | |
| `fresh` | an `okf-yaml` generated file is missing or differs from a fresh build | a `.md` in the bundle has no `.yml` source |
| `ids` | a number is used twice, or a record sits in a misnumbered file | the sequence has a gap: ask the Maintainer to confirm they removed those records |
| `immutable` | | an accepted record's argument changed, or the record was removed, since the first commit that showed it accepted: ask the Maintainer to confirm the curation; the surface has no git history to check |
| `relations` | a relation, id mention or record link names a record that does not exist | an `okf-yaml` relation has no inverse on the far record |
| `superseded` | a superseding record's target is not marked superseded; a superseded record names no successor; a record is partially superseded; a superseded record sits outside `superseded/`; a record in `superseded/` is not marked superseded | |
| `name` | | a record file's slug is not 3 to 6 kebab-case words |
| `wiring` | no root agent file, it never links the root surface, or it has no check-before-you-ask line | |
| `index` | the root index misses a scoped log, or a file-per-decision index misses a current record | |
| `presence` | no surface exists | |

Records in `<surface>/superseded/` belong to the surface: they count for ids and relation targets, and the index need not list them.
The `superseded/` location checks apply to file-per-decision and `okf-yaml` surfaces; a single-file log keeps a superseded section in place.
The argument of a record is everything except its Status and Relates to lines and supersession markers, so marking a record superseded and moving it is never an edit.
For `okf-yaml` it is the title, the four lens fields and the consequences.

Present the script's table as the report, then offer the fix for each row.
Every `accepted` row carries its coaching line; repeat it to the user verbatim.
An Agent never sets a record to Accepted: only a human does, after reading it.
Fixes are setup, migrate or render operations, edits the Maintainer makes to a source record, or the remedies below.
Never rewrite an accepted record to clear an `immutable` finding.
An `immutable` or gap finding asks the Maintainer to confirm the curation; do not revert it unasked.
If an Agent made the change instead, revert it and propose a record that supersedes the original.
Remedies for the new rows:

- **Partial supersession:** restate the surviving parts in the successor, supersede the whole record, and move it to `superseded/`.
- **Misplaced superseded record:** move it to `<surface>/superseded/`, keeping its file name; move a current record back out, or mark it superseded.
- **`name`:** name new records to the rule in [Writing a record](#writing-a-record); rename an accepted record only with the Maintainer's approval.

## Writing a record

Applies whenever an Agent writes or proposes a record, in any mode.

1. **Write it Proposed.** Committing it is fine; selfcheck and audit report it as NotAccepted until a human sets Accepted, because its exact wording is not yet an approved decision.
   A Proposed record supersedes nothing, and an Agent never marks another record superseded by one.
2. **Name it.** The shorthand is `{prefix}-{NNN}`; the explicit name, preferred when referencing, is `{prefix}-{NNN}-{slug}` with a 3 to 6 word kebab-case slug.
   The file is `{NNN}-{slug}.md` (or `.yml`); the digit count follows the repo's local convention.
3. **Self-review against the glossary.** When `GLOSSARY.md` or `CONCEPTS.md` exists, read it and TitleCase each Term of Art of the Ubiquitous Language the record uses.
   Qualify an ambiguous stem word: write Markdown Frontmatter or Mermaid Frontmatter, never a bare Frontmatter.
   A new Term of Art the record adds to the glossary gets the same qualifier: ADR Compaction, never a bare Compaction.
4. **Supersede whole, never in part.** A partial supersession blurs what is currently true.
   A successor that changes part of a record restates every surviving part and supersedes the whole record.
5. **Retire the old record once a human accepts the successor.** Mark it superseded, naming the successor, and move it to `<surface>/superseded/`, keeping its file name and id.
   Update links that pointed at its old path. For `okf-yaml`, move the `.yml`, remove its generated page, then render.
   `<surface>/*` stays the minimal set of what is currently true; `superseded/` is a garbage-collection space.

## Setup mode

1. Pick the layout: the argument, else the declared one, else ask once with a recommendation.
   Recommend file-per-decision for most repos and a single-file log for small ones.
   Recommend `okf-yaml` only when an observable consumer reads the records (a script, gate or derived view), per [resources/adr_okf_yaml.md](resources/adr_okf_yaml.md).
2. Write the surface with its template from [resources/adr_template.md](resources/adr_template.md):
   - file-per-decision: `adrs/` with `adrs/TEMPLATE.md` and an index `adrs/README.md`
   - single-file log: `ADRs.md` opening `# Decisions`, with a closing `## Template` section
   - `okf-yaml`: follow the convention's layout, copying `record.schema.json` and the templates in, then render
3. Wire the agent file: link the surface from `AGENTS.md` beside a line telling the agent to check existing decisions before raising a question.
   With no agent file, create `AGENTS.md` and a `CLAUDE.md` holding exactly `@AGENTS.md`.
4. Add the layout as a Dialect line to `docs/CONVENTIONS.md` when that file exists.
5. Run selfcheck. Setup is done only at exit 0.

## Migrate mode

An opt-in operation, one commit-sized step at a time:

1. **Ids never change.** No renumbering; every `ADR-NNNN` citation and anchor still resolves after the move.
2. **Text travels verbatim.** A record's argument after migration is byte-identical to before; only headings deepen or flatten to fit the layout.
3. Log to files: one file per section, named `NNNN-slug.md`, then the index. Files to log: one section per file, in id order. Use `git mv` wherever one file maps to one file.
4. To `okf-yaml`: follow the migration operation and verification gate in [resources/adr_okf_yaml.md](resources/adr_okf_yaml.md), and list every prose relation that becomes a typed edge before running it.
5. Keep the old surface until the new one passes selfcheck, then swap in one commit and update every inbound link.
6. Update the Dialect line, then run selfcheck. Migration is done only at exit 0.

## Render mode

Run `okf_render.py <bundle-dir>`.
Validation runs first and hard: an invalid record stops the build rather than producing markdown nothing checked.
A one-way relation is reported and the build still succeeds.
Fix a failure in the `.yml` record, never in the generated `.md`.
`--schema` points at the repo's own schema once it diverges; `--group-by tag|plan_id` and `--author` shape the graph and frontmatter.

## Compact mode

Maintainer-only: an Agent compacts only on the Maintainer's explicit instruction, and never proposes it unasked.

1. Purge `<surface>/superseded/`: every record in it, or only those the Maintainer names.
2. Rewrite or drop every reference to a purged record in the current records (Relates to rows, links, `okf-yaml` relations), so relations still resolve.
3. Renumber or renamespace the log only when instructed.
   Change every id, file name, heading, mention, link and index entry in the same change, so relations and the index stay consistent.
4. Render an `okf-yaml` bundle, then run selfcheck.
   A purge shows as `immutable` removals and `ids` gaps, both warnings: report them to the Maintainer as curation to confirm, never restore them.
   ADR Compaction is done when no error remains.


## Cross-cutting rules

- **Never judge reasoning.** The only verdicts are missing, malformed, edited after acceptance, unresolved, unmarked, misplaced, partial, unwired and unindexed.
- **Accepted means immutable to an Agent.** An Agent never rewrites an accepted argument on its own initiative: it proposes a later record that supersedes it, with links both ways.
- **The Maintainer curates.** The Maintainer may amend, merge or remove records to keep the decision set concise.
  An Agent applies such a change only on the Maintainer's explicit instruction and approval.
- **A new record is Proposed.** Committing it is fine; it is NotAccepted until a human sets Accepted, after reading it, and a Proposed record supersedes nothing.
- **Supersession is whole.** A record is current or wholly superseded, never partly; a superseded record moves to `<surface>/superseded/`.
- **ADR Compaction is Maintainer-driven.** An Agent purges `superseded/`, renumbers or renamespaces the log only on the Maintainer's explicit instruction.
- **Generated files are never hand-edited.** Fix the source record or the template, then render.
- **Selfcheck and audit are read-only**; setup, migrate, render and compact mutate, and each finishes by running selfcheck.
