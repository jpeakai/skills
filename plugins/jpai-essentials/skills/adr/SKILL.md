---
name: adr
description: "Architecture decision records. Modes: (1) AUDIT (default): ADR Coherence must pass, then one subagent per Accepted record checks the repo applies it; (2) COHERENCE: ADR Validate, then subagents cross-check Accepted records and principle skills for Decisions in Tension and historian records, and raise a Gap only for a supplied ambiguity; (3) VALIDATE: structural checks (parsing, ids, schema version, accepted records unedited, relations, whole supersession, wiring, index), each finding a TitleCase code, exiting non-zero so it can gate CI; (4) SETUP: create a single-file or file-per-decision surface; (5) MIGRATE: move records between layouts, keeping every id; (6) COMPACT: Maintainer-only purge. Use when asked to set up, validate, audit or cross-check ADRs or decision records, migrate an ADR log, or on 'adr'. Skip when the ask is where documents live in general, or whether a decision's reasoning is good. Needs uv."
argument-hint: "[audit [record...] | coherence [ambiguity] | validate [surface...] [--severity S] [--fields F] | setup [log|files] | migrate <log|files> | compact] (default: audit)"
user-invocable: true
---

# ADR

Keeps a repo's architecture decision records sound:

- **The surface** exists in a declared layout.
- **Every record** has the right shape.
- **Accepted decisions** stay accepted.
- **Relations** hold both ways.
A record's reasoning is cargo: this skill checks that it is present, never whether it is good.

Three Terms of Art name what the skill checks:

- **ADR Validate:** the structural self-check of the surface, computed by `adr_validate.py` with an exit code.
- **ADR Coherence:** subagents cross-check the records with each other, and with Principles, for Decisions in Tension.
- **ADR Audit:** subagents, one per Accepted record, check that the repo applies that record.

They run in that order, and each stops on an error from the one before it.

Resources (read on first use):
- [resources/adr_template.md](resources/adr_template.md): the preferred shape of one record, one block per layout.
  It is a metadata table, then a Decision lens of Given / We prefer / Because / Unless, then Consequences.
  Load for setup, for migrate, and when ADR Validate reports a record missing a part.
- [resources/adr_decision_theory.md](resources/adr_decision_theory.md): what a decision record captures (Facts, Value System, Lens, Decisional Balance, the Regulating Condition).
  Load with the template when authoring or migrating records.
- [resources/adr_compliance_theory.md](resources/adr_compliance_theory.md): how the Value System stays compliant (Proposed and Accepted, Tension, Gap, supersession through Given and Unless).
  Load for audit and coherence.
- [resources/SCHEMA_TEMPLATE_CHANGELOG.md](resources/SCHEMA_TEMPLATE_CHANGELOG.md): what each record schema version changed, and the steps that upgrade a record to it.
  Load when ADR Validate reports a stale schema.

Run the script by its installed path, resolved as [Resolve the skill location](#resolve-the-skill-location) describes:

```sh
uv run --no-project {SKILLS_ROOT}/adr/scripts/adr_validate.py [repo] [--surface PATH ...] [--severity error|warning] [--fields code,where,...] [--json]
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

- `audit [record...]` (default): ADR Audit of every Accepted record, or only the named ones.
  Read-only.
- `coherence [ambiguity]`: ADR Coherence of the Value System.
  Read-only.
- `validate [surface...]`: ADR Validate, the structural checks.
  Read-only, and it gates CI.
- `migrate schema`: upgrade stale records to the surface template's schema version.
- `setup [log|files]`: create a surface where none exists.
- `migrate <log|files>`: move an existing surface to another layout.
- `compact`: purge `superseded/` and optionally renumber, only on the Maintainer's explicit instruction.

## Finding codes

Every finding is named by a TitleCase code: `{Severity}ADR{Check}{Condition}`, such as `ErrorADRIdsDuplicate` or `ErrorADRTensionConflict`.
The severity is `Error` or `Warning`; an error fails ADR Validate's exit code, and a warning asks a human to decide.
Report the code in every table row, never a coloured emoji.
A new check names its codes in this shape.

## Step 0: find the surface (every mode)

1. **Declared**: a Dialect line in `docs/CONVENTIONS.md` naming the layout and path wins.
2. **Observed**: `adr_validate.py` discovers record directories and single-file logs, shallowest first, skipping nested repos and test fixtures.
   - Directories:
     - `adrs/`
     - `adr/`
     - `decisions/`
   - Logs: `ADRs.md` and `DECISIONS.md`.
   The shallowest is the root surface; deeper ones are scoped logs.
3. **None**: ADR Validate reports it; setup creates one.

Say which rung answered.
Never impose a layout over a declared or observed one: migrating is a recommendation, not a finding.

## Coherence mode

ADR Coherence applies [resources/adr_compliance_theory.md](resources/adr_compliance_theory.md) to the repo's Value System: it cross-checks Decisions with each other.
It reports findings and never fixes them.

1. **Run ADR Validate first.**
   Structure is settled before any Agent reads a record.
   On any error, report the ADR Validate table and stop.
2. **Gather the Value System.**
   It is the current Accepted records of every surface, never `superseded/`, together with every Principle.
   A Principle is a `principle-*` skill: in the harness's skill list, at `{SKILLS_ROOT}/principle-*/SKILL.md`, or at `skills/principle-*/SKILL.md` in the repo.
3. **Flag NotAccepted.**
   List every Proposed record by its explicit name and path as `WarningADRAcceptedProposed`.
   NotAccepted is non-compliance: the record settles nothing until a human accepts it.
   Repeat the coaching reminder to the user verbatim, once:

   > AI can not be held liable for the acceptance of these decisions.
   > Please read and explicitly Approve or amend the Decision.

4. **Cross-check for Tension with subagents.**
   Two Accepted records or Principles whose Decisions compete over the same subject are in Tension.
   - Split the Value System into groups of related records.
     Give each group to a finder subagent with the We prefer line of every other record.
   - Each finder argues adversarially that a pair competes, and returns both names, the subject and a quote from each.
   - Give each candidate to a fresh verifier subagent that tries to reconcile the pair through their Given and Unless clauses.
   - Report only the pairs the verifier cannot reconcile, as `ErrorADRTensionConflict`.
5. **Ask each record whether it decides anything now.**
   Give each record to a subagent with one adversarial question.
   Does it record a design or architectural decision about how something is implemented now, or does it play historian and restate exposition?
   A historian record is a failure: report it as `ErrorADRRelevanceHistorian`, quoting the exposition.
6. **Raise a Gap only against a supplied ambiguity.**
   With an `ambiguity` argument, report `WarningADRGapUnresolved` when no Accepted record or Principle resolves it.
   Without one, never hunt for Gaps.
7. **Report.**
   One table of NotAccepted, Tension, historian and Gap rows, each with its evidence, after the ADR Validate summary.
   A Tension resolves through a new Proposed record that supersedes one or both records whole, reasoning from their Given and Unless clauses.
   Never resolve a finding unasked.

Due diligence in the `concise-decisions` skill is the other event that audits the Value System, and flags the same NotAccepted and Tension findings.

## Audit mode

ADR Audit checks that the repo applies each Accepted record.
It reports findings and never fixes them.

1. **Run ADR Coherence first.**
   A Value System with records in Tension has no single state to audit against.
   On any error, `ErrorADRTensionConflict` included, report the ADR Coherence table and stop.
2. **Launch one subagent per Accepted record.**
   Audit every current Accepted record, never `superseded/`, or only the records the caller names.
   Give each subagent the whole record and the repo, and ask it to find where the record applies and whether the repo follows it.
   The record's Given and Unless clauses bound where it applies; code outside them is not a violation.
3. **Report a Tension the coherence pass missed.**
   A subagent can meet two records that conflict at a corner case where they intersect.
   Report it as `ErrorADRTensionConflict`, naming both records and the code where they meet.
4. **Verify each violation.**
   Give each candidate to a fresh verifier subagent that tries to show the code complies.
   Report only the violations the verifier cannot clear, as `ErrorADRAuditViolation`, with the record's explicit name, the path and line, and a quote from each.
5. **Report.**
   One table of violation and Tension rows, each with its evidence, after the ADR Coherence summary.
   A violation resolves by changing the code, or through a new Proposed record that supersedes the one it breaks.
   Never resolve a finding unasked.

## Validate mode

Run `adr_validate.py` on the repo root.
Name the surfaces with `--surface` (root first) only when discovery picks the wrong ones.
It exits 1 on any error, so the same command gates CI.
`--severity error` or `--severity warning` keeps only that severity, and `--fields code,where` keeps only those fields of each finding, in the table and in `--json`.
Curation findings (a changed or removed accepted record, a numbering gap), NotAccepted and naming are warnings, so they never fail the exit code.

| Check | Error codes | Warning codes |
|---|---|---|
| `Accepted` | | `WarningADRAcceptedProposed`: a record is Proposed (NotAccepted); committing it is fine, but its exact wording is not an approved decision |
| `Schema` | `ErrorADRSchemaIncomplete`: a record has no Status, decision statement or reasoning | `WarningADRSchemaTemplateStale`: the surface's `TEMPLATE.md` declares an older `schemaVersion` than the skill's template, or none. `WarningADRSchemaRecordStale`: a record declares an older `schemaVersion` than its surface's `TEMPLATE.md`, or none |
| `Ids` | `ErrorADRIdsDuplicate`: a number is used twice | `WarningADRIdsGap`: the sequence has a gap; ask the Maintainer to confirm they removed those records |
| `Immutable` | | `WarningADRImmutableAmended`, `WarningADRImmutableRemoved`: an accepted record's argument changed, or the record was removed, since the first commit that showed it accepted; ask the Maintainer to confirm the curation. `WarningADRImmutableNoHistory`: the surface has no git history to check |
| `Relations` | `ErrorADRRelationsDanglingMention`, `ErrorADRRelationsDanglingLink`: an id mention or record link names a record that does not exist | |
| `Superseded` | `ErrorADRSupersededUnmarked`: a superseding record's target is not marked superseded. `ErrorADRSupersededNoSuccessor`: a superseded record names no successor. `ErrorADRSupersededPartial`: a record is partially superseded. `ErrorADRSupersededMisplaced`: a superseded record sits outside `superseded/`. `ErrorADRSupersededStray`: a record in `superseded/` is not marked superseded | |
| `Name` | | `WarningADRNameSlug`: a record file's slug is not 3 to 6 kebab-case words |
| `Wiring` | `ErrorADRWiringNoAgentFile`, `ErrorADRWiringUnlinked`, `ErrorADRWiringNoCheckFirst`: no root agent file, it never links the root surface, or it has no check-before-you-ask line | |
| `Index` | `ErrorADRIndexScopedLog`, `ErrorADRIndexRecord`: the root index misses a scoped log, or a file-per-decision index misses a current record | |
| `Presence` | `ErrorADRPresenceMissing`: no surface exists | |

Records in `<surface>/superseded/` belong to the surface: they count for ids and relation targets, and the index need not list them.
A single-file log has the equal partition in a sibling file: `ADRs.md` keeps current sections, and `ADRs-superseded.md` holds superseded ones.
Every rule here about `superseded/` applies to that file too.

The argument of a record is everything except its Status, Relates to and `schemaVersion` lines and supersession markers.
Marking a record superseded, moving it or upgrading its schema version is never an edit.
The schema version checks apply to file-per-decision surfaces with a `TEMPLATE.md`.

Present the script's table as the report, then offer the fix for each row.
Every NotAccepted row carries its coaching line; repeat it to the user verbatim.
An Agent never sets a record to Accepted: only a human does, after reading it.

Fixes are setup or migrate operations, edits the Maintainer makes to a record, or the remedies below.
Never rewrite an accepted record to clear an `Immutable` finding.
An `Immutable` or gap finding asks the Maintainer to confirm the curation; do not revert it unasked.
If an Agent made the change instead, revert it and propose a record that supersedes the original.
Remedies:

- **Partial supersession:** restate the surviving parts in the successor, supersede the whole record, and move it to `superseded/`.
- **Misplaced or stray superseded record:** move it to `<surface>/superseded/`, or from `<log>.md` to `<log>-superseded.md`, keeping its file name or id.
  Move a current record back out, or mark it superseded.
- **Stale schema:** run `migrate schema`, which applies [resources/SCHEMA_TEMPLATE_CHANGELOG.md](resources/SCHEMA_TEMPLATE_CHANGELOG.md) one version at a time.
- **Naming:** name new records to the rule in [Writing a record](#writing-a-record); rename an accepted record only with the Maintainer's approval.

## Writing a record

Applies whenever an Agent writes or proposes a record, in any mode.

1. **Write it Proposed.**
   Committing it is fine.
   ADR Validate, ADR Coherence and ADR Audit report it as NotAccepted until a human sets Accepted, because its wording is not yet approved.
   A Proposed record supersedes nothing, and an Agent never marks another record superseded by one.
2. **Name it.**
   The shorthand is `{prefix}-{NNN}`; the explicit name, preferred when referencing, is `{prefix}-{NNN}-{slug}` with a 3 to 6 word kebab-case slug.
   The file is `{NNN}-{slug}.md`; the digit count follows the repo's local convention.
3. **Self-review against the glossary.**
   When `GLOSSARY.md` or `CONCEPTS.md` exists, read it and TitleCase each Term of Art of the Ubiquitous Language the record uses.
   Qualify an ambiguous stem word: write Markdown Frontmatter or Mermaid Frontmatter, never a bare Frontmatter.
   A new Term of Art the record adds to the glossary gets the same qualifier: ADR Compaction, never a bare Compaction.
4. **Record a current decision, never history.**
   Ask whether the record decides how something is implemented now, or plays historian and restates exposition.
   The Given states the context that holds today; git history keeps what came before.
5. **Supersede whole, never in part.**
   A partial supersession blurs what is currently true.
   A successor that changes part of a record restates every surviving part and supersedes the whole record.
6. **Retire the old record once a human accepts the successor.**
   Mark it superseded, naming the successor, and move it to `<surface>/superseded/`, keeping its file name and id.
   In a single-file log, move its section to the sibling `<log>-superseded.md`, keeping its id.
   Update links that pointed at its old path.
   `<surface>/*` stays the minimal set of what is currently true; `superseded/` is a garbage-collection space.

## Setup mode

1. Pick the layout: the argument, else the declared one, else ask once with a recommendation.
   Recommend file-per-decision for most repos and a single-file log for small ones.
2. Write the surface with its template from [resources/adr_template.md](resources/adr_template.md):
   - file-per-decision: `adrs/` with `adrs/TEMPLATE.md` and an index `adrs/README.md`
   - single-file log: `ADRs.md` opening `# Decisions`, with a closing `## Template` section
3. Wire the agent file: link the surface from `AGENTS.md` beside a line telling the agent to check existing decisions before raising a question.
   With no agent file, create `AGENTS.md` and a `CLAUDE.md` holding exactly `@AGENTS.md`.
4. Add the layout as a Dialect line to `docs/CONVENTIONS.md` when that file exists.
5. Run ADR Validate.
   Setup is done only at exit 0.

## Migrate mode

An opt-in operation, one commit-sized step at a time:

1. **Ids never change.**
   No renumbering; every `ADR-NNNN` citation and anchor still resolves after the move.
2. **Text travels verbatim.**
   A record's argument after migration is byte-identical to before; only headings deepen or flatten to fit the layout.
3. Log to files: one file per section, named `NNNN-slug.md`, then the index.
   Files to log: one section per file, in id order.
   Superseded records stay partitioned: `superseded/` becomes `ADRs-superseded.md`, and the reverse.
   Use `git mv` wherever one file maps to one file.
4. Keep the old surface until the new one passes ADR Validate, then swap in one commit and update every inbound link.
5. Update the Dialect line, then run ADR Validate.
   Migration is done only at exit 0.

`migrate schema` upgrades a surface to the skill's record schema, one version at a time:

1. Copy the skill template's `schemaVersion` and shape into the surface's `TEMPLATE.md`.
2. For each record below that version, apply each step of [resources/SCHEMA_TEMPLATE_CHANGELOG.md](resources/SCHEMA_TEMPLATE_CHANGELOG.md) from its version upward, then set its `schemaVersion`.
3. A step that changes an accepted record's argument shows as `WarningADRImmutableAmended`; report it to the Maintainer to confirm.
4. Run ADR Validate.
   The upgrade is done when no `WarningADRSchema` finding remains.

## Compact mode

Maintainer-only: an Agent compacts only on the Maintainer's explicit instruction, and never proposes it unasked.

1. Purge `<surface>/superseded/`, or a single-file log's `<log>-superseded.md`: every record in it, or only those the Maintainer names.
2. Rewrite or drop every reference to a purged record in the current records (Relates to rows and links), so relations still resolve.
3. Renumber or renamespace the log only when instructed.
   Change every id, file name, heading, mention, link and index entry in the same change, so relations and the index stay consistent.
4. Run ADR Validate.
   A purge shows as `WarningADRImmutableRemoved` and `WarningADRIdsGap`: report them to the Maintainer as curation to confirm, never restore them.
   ADR Compaction is done when no error remains.

## Cross-cutting rules

- **Never judge reasoning.**
  ADR Validate's only verdicts are these:
  - missing
  - malformed
  - edited after acceptance
  - unresolved
  - unmarked
  - misplaced
  - partial
  - unwired
  - unindexed

  ADR Audit judges whether code follows a record, and ADR Coherence whether records compete; neither grades an argument.
- **Accepted means immutable to an Agent.**
  An Agent never rewrites an accepted argument on its own initiative: it proposes a later record that supersedes it, with links both ways.
- **The Maintainer curates.**
  The Maintainer may amend, merge or remove records to keep the decision set concise.
  An Agent applies such a change only on the Maintainer's explicit instruction and approval.
- **A new record is Proposed.**
  Committing it is fine; it is NotAccepted until a human sets Accepted, after reading it, and a Proposed record supersedes nothing.
- **Supersession is whole.**
  A record is current or wholly superseded, never partly; a superseded record moves to `<surface>/superseded/`, or to `<log>-superseded.md` beside a single-file log.
- **ADR Compaction is Maintainer-driven.**
  An Agent purges `superseded/`, renumbers or renamespaces the log only on the Maintainer's explicit instruction.
- **Validate, coherence and audit are read-only**; setup, migrate and compact mutate, and each finishes by running ADR Validate.
