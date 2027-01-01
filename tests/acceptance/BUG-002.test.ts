import assert from 'node:assert/strict';
import { it } from 'node:test';
import { startServer } from './support.ts';

it('BUG-002: a title of spaces is refused, and spaces around a title are dropped', async (test) => {
  const ask = await startServer(test);
  assert.deepEqual(await ask('POST', '/books', '{"title":"   "}'), {
    status: 400,
    body: { error: 'a book needs a title' },
  });
  assert.deepEqual(await ask('POST', '/books', '{"title":"  First "}'), {
    status: 201,
    body: { id: 1, title: 'First', loan: null },
  });
});
