/** A day such as "2030-01-31". Days of this form can be compared as text. */
export type Day = string;

export const LOAN_DAYS = 14;
export const MAX_LOANS = 3;

export interface Loan {
  readonly member: string;
  readonly due: Day;
}

export interface Book {
  readonly id: number;
  readonly title: string;
  readonly loan: Loan | null;
}

export type Reason = 'invalid' | 'not-found' | 'conflict';

/** A rule of the library says no. Nothing was changed. */
export class Refused extends Error {
  readonly reason: Reason;

  constructor(reason: Reason, message: string) {
    super(message);
    this.reason = reason;
  }
}

export function addDays(day: Day, count: number): Day {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}

/** Keeps everything in memory. The caller always says which day it is. */
export class Library {
  readonly #books = new Map<number, Book>();

  add(title: string): Book {
    if (title === '') throw new Refused('invalid', 'a book needs a title');
    const book: Book = { id: this.#books.size + 1, title, loan: null };
    this.#books.set(book.id, book);
    return book;
  }

  list(): Book[] {
    return [...this.#books.values()];
  }

  lend(id: number, member: string, today: Day): Book {
    const book = this.#find(id);
    if (member.trim() === '') throw new Refused('invalid', 'a loan needs a member');
    if (book.loan) throw new Refused('conflict', 'the book is already lent');
    if (this.list().filter(({ loan }) => loan?.member === member).length >= MAX_LOANS) {
      throw new Refused('conflict', `a member can have ${String(MAX_LOANS)} books`);
    }
    return this.#store({ ...book, loan: { member, due: addDays(today, LOAN_DAYS) } });
  }

  takeBack(id: number): Book {
    const book = this.#find(id);
    if (!book.loan) throw new Refused('conflict', 'the book is not lent');
    return this.#store({ ...book, loan: null });
  }

  overdue(today: Day): Book[] {
    return this.list().filter(({ loan }) => loan !== null && loan.due <= today);
  }

  #find(id: number): Book {
    const book = this.#books.get(id);
    if (!book) throw new Refused('not-found', 'there is no such book');
    return book;
  }

  #store(book: Book): Book {
    this.#books.set(book.id, book);
    return book;
  }
}
