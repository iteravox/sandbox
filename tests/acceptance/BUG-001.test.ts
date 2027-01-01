import assert from 'node:assert/strict';
import { it } from 'node:test';
import { startServer } from './support.ts';

it('BUG-001: a loan is not overdue on the day when it is due', async (test) => {
  let today = '2030-01-20';
  const ask = await startServer(test, () => today);
  await ask('POST', '/books', '{"title":"First"}');
  const { body } = await ask('POST', '/books/1/loan', '{"member":"member-1"}');
  today = '2030-02-03';
  assert.deepEqual(await ask('GET', '/overdue'), { status: 200, body: [] });
  today = '2030-02-04';
  assert.deepEqual(await ask('GET', '/overdue'), { status: 200, body: [body] });
});
