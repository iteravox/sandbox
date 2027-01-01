import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { addDays, Library, MAX_LOANS, Refused } from '../src/library.ts';

const DAY = '2030-01-20';
const refusal = (reason: string) => (error: unknown) =>
  error instanceof Refused && error.reason === reason;

describe('days', () => {
  it('go on into the next month and over a leap day', () => {
    assert.equal(addDays('2030-01-20', 14), '2030-02-03');
    assert.equal(addDays('2028-02-28', 1), '2028-02-29');
  });
});

describe('library', () => {
  it('numbers books in the order in which they arrive', () => {
    const library = new Library();
    library.add('First');
    library.add('Second');
    assert.deepEqual(library.list(), [
      { id: 1, title: 'First', loan: null },
      { id: 2, title: 'Second', loan: null },
    ]);
  });

  it('refuses a book without a title', () => {
    assert.throws(() => new Library().add(''), refusal('invalid'));
  });

  it('lends a book for 14 days, and takes it back', () => {
    const library = new Library();
    library.add('First');
    assert.deepEqual(library.lend(1, 'member-1', DAY).loan, {
      member: 'member-1',
      due: '2030-02-03',
    });
    assert.equal(library.takeBack(1).loan, null);
  });

  it('does not lend a book twice, and takes back only what is lent', () => {
    const library = new Library();
    library.add('First');
    assert.throws(() => library.takeBack(1), refusal('conflict'));
    library.lend(1, 'member-1', DAY);
    assert.throws(() => library.lend(1, 'member-2', DAY), refusal('conflict'));
  });

  it('refuses an unknown book and a loan without a member', () => {
    const library = new Library();
    library.add('First');
    assert.throws(() => library.lend(2, 'member-1', DAY), refusal('not-found'));
    assert.throws(() => library.lend(1, ' ', DAY), refusal('invalid'));
  });

  it('limits the loans of each member', () => {
    const library = new Library();
    for (let id = 1; id <= MAX_LOANS + 1; id += 1) library.add(`Book ${String(id)}`);
    for (let id = 1; id <= MAX_LOANS; id += 1) library.lend(id, 'member-1', DAY);
    assert.throws(() => library.lend(MAX_LOANS + 1, 'member-1', DAY), refusal('conflict'));
    assert.equal(library.lend(MAX_LOANS + 1, 'member-2', DAY).loan?.member, 'member-2');
  });

  it('knows which loans are overdue', () => {
    const library = new Library();
    library.add('First');
    library.add('Second');
    library.lend(1, 'member-1', DAY);
    assert.deepEqual(library.overdue('2030-02-02'), []);
    assert.deepEqual(
      library.overdue('2030-02-04').map(({ id }) => id),
      [1],
    );
  });
});
