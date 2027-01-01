import { createServer, type IncomingMessage, type Server } from 'node:http';
import { type Day, type Library, type Reason, Refused } from './library.ts';

const STATUS: Readonly<Record<Reason, number>> = { invalid: 400, 'not-found': 404, conflict: 409 };
const MAX_BODY = 10_000;

/** Reads one text field of a JSON body. */
async function readField(request: IncomingMessage, name: string): Promise<string> {
  let text = '';
  for await (const chunk of request.setEncoding('utf8') as AsyncIterable<string>) {
    text += chunk;
    if (text.length > MAX_BODY) throw new Refused('invalid', 'the body is too long');
  }
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    throw new Refused('invalid', 'the body is not JSON');
  }
  const value: unknown =
    typeof body === 'object' && body !== null ? Reflect.get(body, name) : undefined;
  if (typeof value !== 'string') throw new Refused('invalid', `"${name}" must be a text`);
  return value;
}

async function answer(
  library: Library,
  today: () => Day,
  request: IncomingMessage,
): Promise<[status: number, body: unknown]> {
  const url = URL.parse(request.url ?? '/', 'http://localhost');
  if (!url) throw new Refused('not-found', 'there is no such page');
  const route = `${request.method ?? ''} ${url.pathname}`;
  if (route === 'GET /books') return [200, library.list()];
  if (route === 'GET /overdue') return [200, library.overdue(today())];
  if (route === 'POST /books') return [201, library.add(await readField(request, 'title'))];
  const id = Number(/^(?:POST|DELETE) \/books\/(\d{1,9})\/loan$/.exec(route)?.[1]);
  if (Number.isNaN(id)) throw new Refused('not-found', 'there is no such page');
  return request.method === 'POST'
    ? [200, library.lend(id, await readField(request, 'member'), today())]
    : [200, library.takeBack(id)];
}

export function createLibraryServer(library: Library, today: () => Day): Server {
  return createServer((request, response) => {
    answer(library, today, request)
      .catch((error: unknown): [number, unknown] =>
        error instanceof Refused
          ? [STATUS[error.reason], { error: error.message }]
          : [500, { error: 'unexpected error' }],
      )
      .then(([status, body]) => {
        response.writeHead(status, { 'content-type': 'application/json' });
        response.end(JSON.stringify(body));
      })
      .catch(() => response.destroy());
  });
}
