# Universal Baseline: "compliant" when no local dialect is declared

This is the researched default the librarian falls back to when a repo has no `docs/CONVENTIONS.md` and no strong observable dialect of its own.
A declared local dialect always outranks this baseline (SKILL.md, authority ladder).

Research date: 2026-07 (sources in [evidence.md](evidence.md)).

## 1. The required document set

Every project must carry these, regardless of size:

| Document | Audience | Purpose |
|----------|----------|---------|
| `README.md` | human consumer | What this is, why it exists, fastest path to value. Routes outward (hub-and-spoke), does not answer everything. |
| `CONTRIBUTING.md` | human contributor | How to set up, build, test, and get a change accepted. The *process*, never how the code itself is written. Carries a "Keep each pull request reviewable" section: aim for under 1000 changed lines and under 20 changed files per pull request, split larger work into a parent issue with sub-issues, and deliver the sub-issues one pull request at a time, each passing the full gate on its own. The limits are defaults the repo's own file overrides: [contributing_template.md](contributing_template.md). |
| `CODING_STANDARDS.md` | humans + agents | How code in this repo is written: language idioms, naming, error handling, testing style, module layout, dependency policy. Carries seven baseline tenets (autoformatting, strictest lint with warnings as errors, strictest type checking, coverage above 90%, no mocks, no tautological tests, complexity capped where the stack has a tool for it), each mapped to the tool that enforces it per language: [coding_standards_template.md](coding_standards_template.md). Root, beside CONTRIBUTING. |
| `AGENTS.md` | agentic harness | Operating instructions for coding agents. The canonical agent file; a sibling `CLAUDE.md` contains only `@AGENTS.md` (see §5). |
| ADR surface | humans + agents | The decision log: `ADRs.md` (single-file log) **or** `adrs/NNNN-short-name.md` (file-per-decision). Either layout is compliant; the repo picks one and declares it. |
| `GLOSSARY.md` | humans + agents | The **ubiquitous language**: every project/domain-specific term with its one canonical name and definition. The shared vocabulary contract between developer and agent: code identifiers, doc prose, and conversation all use these terms. Root or `docs/GLOSSARY.md`; the dialect declares which. Shape: [glossary_template.md](glossary_template.md). |
| `LICENSE` | everyone | Root only: license detection requires it there. Public repos: mandatory. Private: recommended. |

## 2. Sibling and link obligations

Presence alone is not compliance: key documents must reference each other.

- **AGENTS.md → ADR surface.**
  The AGENTS.md must point at the sibling ADR surface with a "check before you ask" instruction.
  When facing ambiguity, the agent consults existing decisions and self-answers before raising an open question.
  It consults only current decisions, never a record in a `superseded/` folder or `*-superseded.md` file, or one whose Status says superseded.
  New binding decisions are recorded back as ADRs.
- **Root AGENTS.md → `docs/CONVENTIONS.md`** when that file exists (see [conventions_template.md](conventions_template.md)).
  The conventions file is the repo's declared documentation dialect; the agent entry point must route to it.
- **AGENTS.md → GLOSSARY.md, with two standing instructions**:
    - (a) *cross-reference naming*: new identifiers, docs, and prose use the glossary's canonical terms, never ad-hoc synonyms
    - (b) *keep it current*: when a new domain term enters the conversation or the code, add it to the glossary in the same change.
      The glossary only works as a shared-language contract if the agent file makes both obligations explicit.
- **README → CONTRIBUTING.**
  The README links contributors onward; it never absorbs contributor policy.
- **CONTRIBUTING → CODING_STANDARDS, and AGENTS.md → CODING_STANDARDS.**
  Both point at it with a "follow before writing code" line; neither restates a standard.
  CONTRIBUTING owns *how a change gets accepted*; CODING_STANDARDS owns *what the code in that change looks like*.
- **README as hub.**
  A thin root README routes to detailed docs that live near the code they describe.
  Every non-trivial directory earns a `README.md` index (GitHub renders it as the free landing page).
- **ADR index → every scoped log.**
  Where ADR logs federate into subtrees, the root index links every scoped log, so a decision is reachable from one entry point.
- **ADR immutability.**
  An Agent never rewrites an accepted decision on its own initiative; a new decision supersedes with a cross-link.
  The Maintainer may amend, merge or remove records, and an Agent applies such a change only on their explicit instruction and approval.
  The adr skill holds the full rule.

## 3. Recognised locations and precedence

GitHub resolves community health files by precedence: **`.github/` first, then repo root, then `docs/`**, and the first match wins.
Practical split:

- **Human-first files stay at root**:
  - `README.md`
  - `LICENSE`
  - `CHANGELOG.md`
  - usually `CONTRIBUTING.md`

  Large projects keep `CONTRIBUTING.md` at root as a signpost into deeper contributor docs.
- **Machine/process files go in `.github/`**: `CODEOWNERS`, `FUNDING.yml`, issue/PR templates (location mandatory), workflows.
- **These go in any of the three recognised locations**, and root or `.github/` are both fine:
  - `SECURITY.md`
  - `CODE_OF_CONDUCT.md`
  - `SUPPORT.md`
  - `GOVERNANCE.md`

  A *fourth* location (e.g. `docs/community/`) breaks platform surfacing and is a placement finding.
- **`CHANGELOG.md`**: root, Keep-a-Changelog format is the de facto standard.

## 4. The docs/ tree

- **Diátaxis is the default taxonomy** for a `docs/` tree that has outgrown the README:
  - `tutorials/` (learning)
  - `how-to/` (task)
  - `reference/` (information)
  - `explanation/` (understanding)

  Folder names themselves declare the dialect.
- **Small projects (< ~10 pages) get one good sectioned README**, not four near-empty buckets.
  Premature taxonomy is itself a finding.
- **Separate contributor docs from user docs** (Django's `internals/`, Kubernetes' dedicated community repo).
  A user hitting release-process docs while learning the API is the symptom of the missing split.
- **Docs-as-code**: anything that changes with the code ships in the repo with the code.
  External wikis/drives referenced as canonical are a placement finding.
- **RFC/proposal trees** (`docs/rfcs/`, `docs/proposals/`) are distinct from ADRs.
  An RFC is a pre-decision discussion artifact (mutable in review).
  An ADR is a post-decision record (immutable).
  Keep both roles separate.

## 5. Agent-file conventions

- **AGENTS.md is the canonical agent file** (cross-harness standard, Linux Foundation, 60k+ repos), and every instruction lives in it.
- **CLAUDE.md is a one-line import stub.**
  Claude Code reads CLAUDE.md natively, not AGENTS.md, so each AGENTS.md has a sibling CLAUDE.md whose entire content is `@AGENTS.md`.
  No harness-specific extras and no symlink: anything beyond the import line is a finding, and the content moves into AGENTS.md.
- **Router, not warehouse**: target under ~200 lines at root.
  It carries exact build/test commands, layout by directory purpose, hard "never" boundaries, and *pointers* into `docs/`.
  It never pastes conventions an existing doc or linter already owns.
  Each fact lives in exactly one document.
- **Nesting**: per-directory agent files override the root for their subtree (closest file to the edited code wins).
  Subtree invariants belong in a subtree agent file, not appended to the root.

## 6. Naming rules

| Rule | Detail |
|------|--------|
| UPPERCASE root meta-files | `README.md`, `CONTRIBUTING.md`, `CHANGELOG.md`, `SECURITY.md`: the "read me before the code" signal. |
| lowercase kebab-case in `docs/` | `getting-started.md`, `how-to-deploy.md`: URL-safe, case-insensitive-filesystem safe. |
| ADR file-per-decision | `NNNN-short-name.md`, 4-digit zero-padded so lexical sort = chronological; `0001-record-architecture-decisions.md` is the customary first entry. |
| Directory index | `README.md` in every non-trivial directory. |
| Point-in-time docs are dated | Findings, session notes, snapshots carry an ISO date in the filename (`*-YYYY-MM-DD.md`); living docs never do. Mixing the two undated is a finding. |
| Ordered sequences | Prefer nav/frontmatter ordering over `01-` numeric prefixes (fragile under insertion); tolerate existing prefixes rather than churn them. |

## 7. ADR layouts in detail

Both compliant; the repo declares its pick in `docs/CONVENTIONS.md`:

- **Single-file log** (`ADRs.md`): suits small projects and agent-context logs.
  It may federate into scoped logs, with the root file as index.
  A scoped log sits beside each subtree it governs, and the nearest log up the tree wins.
  A superseded section moves to a sibling `ADRs-superseded.md`, so the log itself holds only current decisions.
- **File-per-decision** (`adrs/` or `docs/adr/` or `docs/decisions/`): diffable, linkable, explicit supersession; the scale default.
  Carry an index (`README.md` table: number, title, status, date).
  A superseded record moves to a `superseded/` folder inside the surface, so the surface itself lists only current decisions.
**Layout is where records live; format is what one record looks like.**
  The two are separate dialect lines, and a repo declares each.

The librarian checks only that the surface exists, sits where the dialect says, and is linked from AGENTS.md.
Everything inside it belongs to the `adr` skill: the record format, setting a surface up, migrating between layouts, and the compliance audit.
A missing surface, or one that may not comply, is reported with a pointer to `/adr setup` or `/adr audit`.
