# Decision Records

Root decisions are file-per-decision Markdown, one `NNNN-slug.md` per record, shaped by [TEMPLATE.md](TEMPLATE.md).
Add a row here in the same change that adds a record.

| Record | Decision | Status |
|---|---|---|
| [ADR-0001](0001-canonical-agent-instructions.md) | Keep agent instructions canonical in AGENTS.md | accepted |
| [ADR-0002](0002-human-skill-overviews.md) | Give every canonical skill a dual-density human overview | accepted |
| [ADR-0003](0003-structured-root-decisions.md) | Declare standard documentation conventions | accepted |
| [ADR-0004](0004-shadcn-role-names.md) | Name consumer-facing colour roles with shadcn's vocabulary | accepted |
| [ADR-0005](0005-cloud-setup-script-in-skill.md) | Ship the cloud setup script inside the ccw-setup skill and release it under ccw/ tags | accepted |
| [ADR-0006](0006-auto-tag-plugin-versions.md) | Tag every plugin version automatically on main, named without the jpai- prefix | accepted |
| [ADR-0007](0007-publish-generated-plugin-mirrors.md) | Publish generated plugin mirrors on main before creating release tags | accepted |
| [ADR-0008](0008-self-contained-repository-tools.md) | Organise repository automation as self-contained CLI Tool subprojects | accepted |
| [ADR-0009](0009-resolve-skill-paths-across-harnesses.md) | Resolve skill locations through a harness-independent SKILLS_ROOT placeholder | accepted |
| [ADR-0010](0010-kiro-harness-support.md) | Support Kiro through Agent Plugins manifests and kiro-conf hook wiring | accepted |
| [ADR-0011](0011-richdocs-ui-build.md) | Build the richdocs pages with a dev-time Vite and shadcn project outside the skill | accepted |
| [ADR-0012](0012-shared-skill-make-standard.md) | Makefiles include one shared Make standard from the repository's make directory | accepted |
| [ADR-0013](0013-markdown-root-decisions.md) | Author root decisions as Markdown files in docs/adrs | accepted |
| [ADR-0015](0015-skill-ci-stale-and-audit-checks.md) | Every ci reports stale pins and fails on a published vulnerability advisory | accepted |
| [ADR-0016](0016-derive-harness-manifest-versions.md) | Author each plugin version once and derive the harness manifest versions | accepted |
| [ADR-0017](0017-derive-harness-manifest-descriptions.md) | Author each plugin description once and derive the harness manifest descriptions | accepted |

## By group

### design-system

- [ADR-0004](0004-shadcn-role-names.md) - shadcn names for shared colour roles, named extensions for the rest

### repository-conventions

- [ADR-0001](0001-canonical-agent-instructions.md) - One instruction source shared by agent harnesses
- [ADR-0002](0002-human-skill-overviews.md) - Human entry points separate from runtime skill instructions
- [ADR-0003](0003-structured-root-decisions.md) - One declared documentation dialect and layout for the repository
- [ADR-0005](0005-cloud-setup-script-in-skill.md) - Machine setup is downloaded from an immutable tag, and per-session state is applied by a skill
- [ADR-0006](0006-auto-tag-plugin-versions.md) - A workflow creates each missing release tag, so no release waits on a person with tag access
- [ADR-0007](0007-publish-generated-plugin-mirrors.md) - Feature PRs carry canonical sources while publication automation commits validated plugin copies
- [ADR-0008](0008-self-contained-repository-tools.md) - Focused Tools own their environments, commands, tests and maintenance instructions
- [ADR-0009](0009-resolve-skill-paths-across-harnesses.md) - Agent skill instructions resolve their installation path without assuming a harness directory
- [ADR-0010](0010-kiro-harness-support.md) - Kiro installs packs as powers and takes its hook from workspace configuration
- [ADR-0011](0011-richdocs-ui-build.md) - A dev-time UI Build produces the richdocs viewer and showcase as generated assets
- [ADR-0012](0012-shared-skill-make-standard.md) - Every Makefile that checks code includes make/ fragments directly, and plugins omit them as maintenance tools
- [ADR-0013](0013-markdown-root-decisions.md) - Root decisions are file-per-decision Markdown under docs/, with no YAML sources or renderer
- [ADR-0015](0015-skill-ci-stale-and-audit-checks.md) - The shared make/ fragments add a reporting stale check and a gating audit, using each package manager's native commands, to every ci
- [ADR-0016](0016-derive-harness-manifest-versions.md) - A PR bumps only the plugin-root plugin.json; plugin sync writes that version into the Claude and Codex manifests
- [ADR-0017](0017-derive-harness-manifest-descriptions.md) - Plugin sync also writes the root plugin.json description into the Claude and Codex manifests

## Relationships

Each record's `Relates to` section is the source; keep both ends in step.

- ADR-0003 relates to ADR-0013, which sets where root decisions live.
- ADR-0005 is extended by ADR-0006.
- ADR-0006 is extended by ADR-0007.
- ADR-0007 is extended by ADR-0016.
- ADR-0016 is extended by ADR-0017.
- ADR-0008 relates to ADR-0012, which shares quality configuration between Tools.
- ADR-0012 is extended by ADR-0015.

## Scoped decision logs

- [ADR skill](../../skills/adr/docs/adrs/README.md)
- [Blindspots skill](../../skills/blindspots/docs/adrs/README.md)
- [CLI skill](../../skills/cli/docs/adrs/README.md)
- [Concise Decisions skill](../../skills/concise-decisions/docs/adrs/README.md)
- [Design profiles](../../skills/design-profiles/docs/adrs/README.md)
<<<<<<< HEAD
- [Gooddocs skill](../../skills/gooddocs/AGENTS.md)
- [Librarian skill](../../skills/librarian/docs/adrs/README.md)
||||||| 093b702
- [Gooddocs skill](../../skills/gooddocs/AGENTS.md)
- [Librarian skill](../../skills/librarian/AGENTS.md#adr-log)
=======
- [Gooddocs skill](../../skills/gooddocs/docs/adrs/README.md)
- [Librarian skill](../../skills/librarian/AGENTS.md#adr-log)
>>>>>>> origin/main
- [Mermaid diagrams](../../skills/mermaidjs-diagrams/docs/adrs/README.md)
- [Richdocs](../../skills/richdocs/docs/adrs/README.md)
- [Scheduliser skill](../../skills/scheduliser/docs/adrs/README.md)
