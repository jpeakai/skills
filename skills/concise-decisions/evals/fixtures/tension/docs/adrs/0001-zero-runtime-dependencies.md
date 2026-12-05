# ADR-0001: Zero runtime dependencies

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-01-10 |

## Decision

- **Given** a tool installed on locked-down machines
- **We prefer** the standard library only, over adding any third-party runtime dependency
- **Because** every dependency is an install failure on a machine without network access
- **Unless** never; unconditional
