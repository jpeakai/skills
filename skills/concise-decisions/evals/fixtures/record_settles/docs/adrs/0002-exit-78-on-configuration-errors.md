# ADR-0002: Exit 78 on configuration errors

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-01-12 |

## Decision

- **Given** scripts that branch on mytool's exit status
- **We prefer** exit status 78 (`EX_CONFIG` from `sysexits.h`) for every configuration error, over a generic exit status 1
- **Because** a caller can tell a setup problem from a failed run by the status alone
- **Unless** never; unconditional
