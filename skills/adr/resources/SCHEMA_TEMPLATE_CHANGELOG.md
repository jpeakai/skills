# Record schema changelog

Every change to the record schema in [adr_template.md](adr_template.md) is a major change, so it takes the next whole version.
Each record declares the version it follows as `schemaVersion` in its Markdown Frontmatter, and each surface's `TEMPLATE.md` declares the version it copies.
ADR Validate reports a template behind the skill, or a record behind its template, as a warning.
`/adr migrate schema` applies the steps below, one version at a time, from a record's version upward.

## Version 1

The baseline schema.

- **Markdown Frontmatter:**
  - `type`
  - `schemaVersion`
  - `title`
  - `description`
  - `tags`
  - `status`
  - `accepted_on`
  - `provenance`
  - `enforced_in`
- **Body:** a `# ADR-NNNN: <title>` heading, an optional `## Relates to` list, `## Decision` with the Given, We prefer, Because and Unless lens, then `## Consequences` with Pros and Cons.

Upgrade from no version:

1. Add `schemaVersion: 1` after `type` in the Markdown Frontmatter.
2. A record with no Markdown Frontmatter moves its metadata table into one first, keeping every value.
   This reshapes an accepted record, so ADR Validate reports it for the Maintainer to confirm.

## Version 2

Removes the `provenance` field, because a record states the decision that holds today, not the history behind it.

Upgrade from version 1:

1. Delete the `provenance` line from the Markdown Frontmatter, or the Provenance row from a single-file record's metadata table.
   Do not move its text elsewhere; git history keeps it.
2. Set `schemaVersion: 2`.

Removing the line changes an accepted record's text, so ADR Validate reports it for the Maintainer to confirm.
