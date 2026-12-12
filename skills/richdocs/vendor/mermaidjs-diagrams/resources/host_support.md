# Host support and destination capabilities

Publish native Mermaid fences as the documentation source.
Decide anything else from the destination's verified capabilities, never from a syntax suffix or a local render.

## Establish what the destination supports

1. **Name the destination host**: GitHub, GitLab, a static site generator, a wiki, a slide tool or an HTML companion.
2. **Find its Mermaid engine version** from the host's own diagnostic or documentation, not from the local CLI.
3. **Check the exact diagram type the caller asked for** against that version's official syntax reference.

A `-beta` suffix marks syntax that is still changing; it does not decide whether a host renders it.
A local render proves the source parses and draws in the local engine only.
It is not proof that the destination supports the type.

Keep two questions apart:

- **The authoring floor:** the oldest engine the source must parse on, which decides the syntax you may use.
- **The destination capability:** what the named host actually renders, which decides how you deliver.

## Deliver by capability

- **The destination supports the type:** publish the native fence.
  Keep inspection images local, under ignored scratch storage such as `tmp/diagrams/`.
- **The destination does not support the type:** report it, with the host, its engine version and the evidence.
  Propose an image, or a different supported type, only with the caller's authorization.
  An authorized image keeps its editable source beside it (the `.mmd` or the Markdown fence), so the diagram can be regenerated.
- **The caller asked for an image:** honour it, and still keep the editable source.

Never convert a supplied diagram to another type or to an image silently.
A repair keeps its type; see the repair contract in `mermaidjs-diagrams.md`.

## Keep the source whole

Do not discard attributes, relationships or meaningful groups to fit a host.
Do not force every family into flowchart syntax to apply colors.
Use the active design profile or prebuilt OsakaNights and the styling mechanisms the selected family supports.
See [profile-driven theming](color_theming.md) for category, shade, compound, entity and sequence rules.

## Check before publishing

Wrap a standalone `.mmd` diagram in a Mermaid fence in Markdown before running Slopstopper.
Its CLI accepts Markdown files, directories, globs or standard input.
Render final diagrams in both target themes and inspect the images locally.
Do not commit generated images or replace a native fence with an image, base64 payload or source-hiding disclosure unless the caller authorized that delivery.
