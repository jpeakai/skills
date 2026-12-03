# ADR-029: consumer readers preserve behaviour across runtimes

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-11-02; superseded in part |
| **Provenance** | ADR-029 in the richdocs ADR log (resources/adr-log.md), 2026-11-02 |
| **Relates to** | superseded in part by ADR-041 (the DTCG readers); supersedes in part ADR-028 |
| **Enforced in** | `scripts/profile_resolver.py` |

## Decision

### The lens

#### Given

Design-profile production runs in Node.js-compatible ES modules, while the Richdocs HTML generator runs in Python.

#### We prefer

Keep the local Python compatibility reader self-contained.
Cross-language tests compare resolved values with the canonical JavaScript reader and the Mermaid TypeScript reader, including generated fixture profiles.
The profile-first lookup and brandpack mapping from ADR-028 remain.
Over a byte-identical resolver copy.

#### Because

Compare behaviour across runtimes; require byte identity only for readers implemented in the same language and maintained as literal copies.

#### Unless

The reader is implemented in the same language as the canonical one and kept as a literal copy.

## Consequences

### Pros

- Profile generation needs no Python subprocess.
- Consuming a saved profile keeps its existing Python entry point.

### Cons

- Agreement rests on cross-language tests rather than identity.
