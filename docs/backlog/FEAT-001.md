# FEAT-001: renew a loan once

A member can keep a book for 14 more days, one time per loan.

## Acceptance criteria

1. `POST /books/{id}/renewal`, without a body, answers `200` with the book, and its loan is due 14 days later than before.
2. A second renewal of the same loan is refused with `409` and the error `a loan can be renewed once`.
3. A book that is not lent is refused with `409` and the error `the book is not lent`.
4. A new loan of the same book can be renewed again.

Done when `npm run acceptance -- FEAT-001` passes, with [its test](../../tests/acceptance/FEAT-001.test.ts) unchanged.
