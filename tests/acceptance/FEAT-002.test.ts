import assert from 'node:assert/strict';
import { it } from 'node:test';
import { startServer } from './support.ts';

it('FEAT-002: the list can show only books that are not lent', async (test) => {
  const ask = await startServer(test);
  await ask('POST', '/books', '{"title":"First"}');
  await ask('POST', '/books', '{"title":"Second"}');
  const lent = await ask('POST', '/books/1/loan', '{"member":"member-1"}');
  const free = { id: 2, title: 'Second', loan: null };
  assert.deepEqual((await ask('GET', '/books?available=true')).body, [free]);
  assert.deepEqual((await ask('GET', '/books?available=false')).body, [lent.body]);
  assert.deepEqual((await ask('GET', '/books')).body, [lent.body, free]);
  assert.deepEqual(await ask('GET', '/books?available=perhaps'), {
    status: 400,
    body: { error: '"available" must be true or false' },
  });
});
