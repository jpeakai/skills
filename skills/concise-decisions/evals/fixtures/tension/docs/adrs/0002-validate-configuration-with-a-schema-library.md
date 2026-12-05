# ADR-0002: Validate configuration with a schema library

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-03-02 |

## Decision

- **Given** a configuration file that keeps growing new keys
- **We prefer** validating it with a third-party schema library, over hand-written validation code
- **Because** hand-written validation drifts from the documented keys
- **Unless** never; unconditional
