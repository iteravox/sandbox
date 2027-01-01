import assert from 'node:assert/strict';
import { it } from 'node:test';
import { startServer } from './support.ts';

it('FEAT-003: an overdue loan cannot be renewed', async (test) => {
  let today = '2030-01-20';
  const ask = await startServer(test, () => today);
  await ask('POST', '/books', '{"title":"First"}');
  await ask('POST', '/books/1/loan', '{"member":"member-1"}');
  today = '2030-02-04';
  assert.deepEqual(await ask('POST', '/books/1/renewal'), {
    status: 409,
    body: { error: 'the loan is overdue' },
  });
  today = '2030-02-03';
  assert.equal((await ask('POST', '/books/1/renewal')).status, 200);
});
