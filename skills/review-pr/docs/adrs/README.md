# review-pr decisions

One file per decision, `NNNN-slug.md`, with the Markdown Frontmatter of the root [TEMPLATE.md](../../../../docs/adrs/TEMPLATE.md).
Ids carry the `RP-` prefix so they never read as root records.
Check these before changing the skill or asking the Maintainer to decide again.

Every record is Proposed.
A Proposed record is not binding: the Maintainer accepts, amends or rejects each one.
An accepted record is changed only by a new record that supersedes it, with links both ways.

| Id | Decision | Status |
|---|---|---|
| [RP-0001](0001-name-the-skill-review-pr.md) | the skill is named review-pr | Proposed |
| [RP-0002](0002-no-cross-model-review.md) | review with the active model only; never send code to another provider | Proposed |
| [RP-0003](0003-lessons-live-in-repository-instructions.md) | read snr-pr lessons from the repository's existing instruction files | Proposed |
| [RP-0004](0004-post-pr-comments-on-request.md) | post Findings as PR comments from this skill only on explicit request | Proposed |
