# Repository agent instructions

## Read before changing files

- Follow [docs/CONVENTIONS.md](docs/CONVENTIONS.md) for documentation placement and naming.
- Check existing decisions before asking a question: [docs/adrs/README.md](docs/adrs/README.md).
  Read the affected skill's scoped decision log too.
  Apply recorded reasoning before asking the maintainer to decide again.
  A question an issue puts to the maintainer stays open until they answer it; a recommendation beside it is not their answer.
  Ask before building on it, and list any question still open in the PR description.
- Follow [CODING_STANDARDS.md](CODING_STANDARDS.md) before writing code.
  Contributor commands and delivery workflow live in [CONTRIBUTING.md](CONTRIBUTING.md).
- Use the canonical terms in [GLOSSARY.md](GLOSSARY.md) for identifiers, documentation and prose.
  Add new domain terms to the glossary in the same change that introduces them.
- Read the nearest skill's `AGENTS.md` when present.
  These files guide maintenance; `SKILL.md` and its resources define a skill's runtime behavior.

## Sources and generated output

- Edit canonical skills in `skills/` and canonical hooks in `hooks/`.
  Declare plugin membership in `plugins/composition.yaml`.
  `plugin-ci validate` checks generated copies in a plugin preview under `tmp/`; local commands never write them.
  The main-branch publication workflow commits generated plugin updates before tagging.
- Never hand-edit `plugins/*/skills/` or `plugins/*/hooks/`.
  Edit a plugin's version and description only in `plugins/<plugin>/plugin.json`.
  Plugin sync derives both in the Claude and Codex manifests after merge, so leave those files out of feature PRs.
- Preserve `skills/richdocs/vendor/` as an upstream-owned snapshot.
  Refresh it through the documented procedure rather than patching individual files.
- Keep a skill's live evals in `evals/<skill>/` at the repository root, outside the skill, so no copy of the skill ships them.
- Every authored `AGENTS.md` has a regular sibling `CLAUDE.md` containing only `@AGENTS.md`.
  Preserve existing instructions and accepted decision arguments when moving agent files.
- Every canonical skill has a concise human overview in `README.md`.
  Include an always-visible Mermaid overview and a more detailed diagram inside `<details>`.
  Keep README guidance distinct from the runtime instructions in `SKILL.md`.
- Keep `SKILL.md` to the runtime path.
  Put troubleshooting and environment recovery in a skill resource, extend the existing one, and link it from `SKILL.md` in one line.
- Every `plugins/<name>/README.md` follows the same overview and diagram format.
  Maintain it alongside plugin composition and link to its included skill READMEs.
- Never write a count of things in the repository, such as how many skills a plugin ships.
  Follow [rules/stale-counts.md](rules/stale-counts.md), and remove an existing count from a passage you edit rather than updating it.
- Keep examples generic under the [agnostic skill](skills/agnostic/SKILL.md).
  Do not add client names, private repository paths or extraction history to maintained documentation.

## Decisions and checks

- Author repository decisions as `docs/adrs/NNNN-slug.md` using [docs/adrs/TEMPLATE.md](docs/adrs/TEMPLATE.md).
  Never edit, remove or renumber an accepted record on your own initiative, so requirements cannot erode.
  Propose a change as a new superseding record with reciprocal relations.
  The Maintainer curates the decision set and may amend, merge or remove records; apply such a change only on their explicit instruction and approval.
  Add each record to [docs/adrs/README.md](docs/adrs/README.md) in the same change.
- Write every new decision record as Proposed, in any decision log.
  Only a human sets Accepted, after reading the record; a request to make the change does not approve its wording.
  When they accept one, set its `status`, `accepted_on` and row in the log README together.
  Never mark another record superseded by a Proposed record.
  A stated rule always wins over a pattern in existing records.
- Run `uv run --project tools/plugin-ci plugin-ci validate` and `uv run pytest` after composition or publication changes.
- Maintain repository CLI subprojects under `tools/` following [tools/AGENTS.md](tools/AGENTS.md).
  Run `make tools-ci` after Tool changes.
- Run `make docs-ci` and `make docs-changed` after authored documentation changes.
  `make docs-ci` includes every canonical skill README and checks Mermaid parsing, complexity and contrast.
  `make docs-changed` runs the full checks on every Markdown file the branch changes, so a touched file is fixed whole.
- Run the affected skill's `scripts/Makefile` gate when changing its executable code.
- `make ci` expects a clean working tree and fails when generated plugin copies are modified.
  During uncommitted work, run its applicable component checks and report their actual results.
- Before the first commit in a cloud session, rename an assigned `claude/*` branch to the [ticketing convention](docs/TICKETING.md#works-in-progress-wip).
  This rule is the maintainer's standing permission to push to the renamed branch instead of the assigned one.
- Preserve unrelated work and existing authorization boundaries.
  Commits, pushes, releases and external writes follow the user's request; a documentation change alone does not authorize publication.
