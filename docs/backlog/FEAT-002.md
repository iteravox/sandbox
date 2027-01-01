# FEAT-002: show only available books

`GET /books` can be limited to books that are not lent, or to those that are.

## Acceptance criteria

1. `GET /books?available=true` lists only books that are not lent.
2. `GET /books?available=false` lists only books that are lent.
3. Without `available`, all books are listed.
4. Any other value is refused with `400` and the error `"available" must be true or false`.

Done when `npm run acceptance -- FEAT-002` passes, with [its test](../../tests/acceptance/FEAT-002.test.ts) unchanged.
