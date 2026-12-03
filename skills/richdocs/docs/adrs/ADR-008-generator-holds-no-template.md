# ADR-008: The generator holds no template; `assets/viewer.*` is the page

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-09-06; superseded in part |
| **Provenance** | ADR-008 in the richdocs foundations log (resources/adr-log-foundations.md), 2026-09-06 |
| **Relates to** | superseded in part by ADR-034 and ADR-035 (hand-written viewer and showcase assets); supersedes in part ADR-004 (FALLBACK_TOKENS) |
| **Enforced in** | `scripts/md2html.py` |

## Decision

### The lens

#### Given

`md2html.py` had grown to 641 lines, **334 (58%) a triple-quoted `TEMPLATE`** holding the whole HTML/CSS/JS: no linting, Python-escaped regexes, and 241 lines of real logic buried in noise.
Separately, `FALLBACK_TOKENS` was a 55-line hand-copy of `design-tokens.json` guarded by an equality test, and a test asserting two things are identical means there should only be one of them.

#### We prefer

Split at three seams: `assets/viewer.html` (shell, 44 lines), `assets/viewer.css` (chrome, 80), `assets/viewer.js` (renderer, 261).
`md2html.py` (274) is purely a generator: read assets, substitute, write.
**All generation-time values (build id, source, CDN pins, fallback tokens) are delivered in one `<script type="application/json" id="rd-config">` block**, so `viewer.js` carries **zero placeholders** and is real, lintable JavaScript.
`viewer.html` is the only file with `{{...}}`.
`FALLBACK_TOKENS` is *read* from `design-tokens.json` at import: the duplicate literal is deleted, and the hazard is retired rather than policed.
Two tests enforce the seam: `test_viewer_js_has_no_template_placeholders` and `test_assembled_html_inlines_the_css_and_js_assets`.
Over a generator that carries the artefact it generates.

#### Because

Code that is *data to this program but source to another language* belongs in a file of that language, where its own tooling can see it.
When you find yourself writing a test that asserts two copies are equal, **delete a copy**: do not police the duplication, remove it.

#### Unless

The page needs a toolchain the skill must not ship; then it is built beside the skill (ADR-034, ADR-035).

## Consequences

### Pros

- The viewer is lintable JavaScript, and the default palette has one copy.
- Missing or corrupt asset files crash at import (escalators-not-stairs).

### Cons

- Browser behaviour is untestable by the Python suite (ADR-006 still bites), so a browser smoke-test of **both** output modes is mandatory after any asset edit.
