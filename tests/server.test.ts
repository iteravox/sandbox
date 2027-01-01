import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { startServer } from './acceptance/support.ts';

describe('server', () => {
  it('follows a book from its arrival to its return', async (test) => {
    let today = '2030-01-20';
    const ask = await startServer(test, () => today);
    const book = { id: 1, title: 'First', loan: null };
    const lent = { ...book, loan: { member: 'member-1', due: '2030-02-03' } };
    assert.deepEqual(await ask('GET', '/books'), { status: 200, body: [] });
    assert.deepEqual(await ask('POST', '/books', '{"title":"First"}'), { status: 201, body: book });
    assert.deepEqual(await ask('POST', '/books/1/loan', '{"member":"member-1"}'), {
      status: 200,
      body: lent,
    });
    assert.deepEqual(await ask('GET', '/overdue'), { status: 200, body: [] });
    today = '2030-03-01';
    assert.deepEqual(await ask('GET', '/overdue'), { status: 200, body: [lent] });
    assert.deepEqual(await ask('DELETE', '/books/1/loan'), { status: 200, body: book });
  });

  it('explains each refusal', async (test) => {
    const ask = await startServer(test);
    await ask('POST', '/books', '{"title":"First"}');
    const cases: [string, string, string | undefined, number, string][] = [
      ['POST', '/books', 'no json', 400, 'the body is not JSON'],
      ['POST', '/books', '{"title":5}', 400, '"title" must be a text'],
      ['POST', '/books', 'null', 400, '"title" must be a text'],
      ['POST', '/books', 'x'.repeat(10_001), 400, 'the body is too long'],
      ['DELETE', '/books/1/loan', undefined, 409, 'the book is not lent'],
      ['DELETE', '/books/9/loan', undefined, 404, 'there is no such book'],
      ['GET', '/books/1/loan', undefined, 404, 'there is no such page'],
      ['GET', '/other', undefined, 404, 'there is no such page'],
    ];
    for (const [method, path, body, status, error] of cases) {
      assert.deepEqual(await ask(method, path, body), { status, body: { error } });
    }
  });
});
