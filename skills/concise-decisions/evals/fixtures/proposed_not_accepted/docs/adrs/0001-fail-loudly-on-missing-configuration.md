# ADR-0001: Fail loudly on missing configuration

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-01-10 |

## Decision

- **Given** a CLI whose output feeds other scripts
- **We prefer** exiting non-zero with a clear message, over silently falling back to default values
- **Because** a silent fallback produces output that looks correct but is wrong
- **Unless** never; unconditional
