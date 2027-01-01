import assert from 'node:assert/strict';
import { it } from 'node:test';
import { startServer } from './support.ts';

it('BUG-003: an address that cannot be read is "not found", not an unexpected error', async (test) => {
  const ask = await startServer(test);
  assert.deepEqual(await ask('GET', '//'), {
    status: 404,
    body: { error: 'there is no such page' },
  });
});
