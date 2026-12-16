# Testing persona

Runs when the diff changes executable code or tests.
Find changed behaviour that no test would catch, and tests that cannot fail.

## Look for

- A new branch, error path or input class with no test that exercises it.
- A test that asserts its own setup, mirrors the implementation, or passes when the code is broken.
- A deleted or weakened assertion without a matching change in behaviour.
- A test that depends on time, order, network or shared state without control.

## Do not report

- A general wish for more tests; name the behaviour that is untested and the input that reaches it.
- Coverage of unchanged code.
- A testing style the repository does not require.

Return Findings in the shape of [findings.md](../findings.md).
