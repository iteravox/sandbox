# FEAT-003: no renewal of an overdue loan

Who is already late has to bring the book back. **Needs FEAT-001 and BUG-001 first.**

## Acceptance criteria

1. From the day after the loan is due, a renewal is refused with `409` and the error `the loan is overdue`.
2. On the day on which the loan is due, a renewal is still possible.

Done when `npm run acceptance -- FEAT-003` passes, with [its test](../../tests/acceptance/FEAT-003.test.ts) unchanged.
