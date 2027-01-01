import assert from 'node:assert/strict';
import { it } from 'node:test';
import { startServer } from './support.ts';

it('FEAT-001: a loan can be renewed once, for 14 more days', async (test) => {
  const ask = await startServer(test);
  await ask('POST', '/books', '{"title":"First"}');
  assert.deepEqual(await ask('POST', '/books/1/renewal'), {
    status: 409,
    body: { error: 'the book is not lent' },
  });
  await ask('POST', '/books/1/loan', '{"member":"member-1"}');
  const { status, body } = await ask('POST', '/books/1/renewal');
  assert.equal(status, 200);
  assert.partialDeepStrictEqual(body, { loan: { member: 'member-1', due: '2030-02-17' } });
  assert.deepEqual(await ask('POST', '/books/1/renewal'), {
    status: 409,
    body: { error: 'a loan can be renewed once' },
  });
  await ask('DELETE', '/books/1/loan');
  await ask('POST', '/books/1/loan', '{"member":"member-2"}');
  assert.equal((await ask('POST', '/books/1/renewal')).status, 200);
});
