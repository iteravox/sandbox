import type { AddressInfo } from 'node:net';
import type { TestContext } from 'node:test';
import { Library } from '../../src/library.ts';
import { createLibraryServer } from '../../src/server.ts';

export interface Answer {
  readonly status: number;
  readonly body: unknown;
}

/** Starts a server on a free port of this computer, and stops it after the test. */
export async function startServer(
  test: TestContext,
  today: () => string = () => '2030-01-20',
): Promise<(method: string, path: string, body?: string) => Promise<Answer>> {
  const server = createLibraryServer(new Library(), today);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  test.after(
    () =>
      new Promise((resolve) => {
        server.close(resolve);
        server.closeAllConnections();
      }),
  );
  const { port } = server.address() as AddressInfo;
  return async (method, path, body) => {
    const response = await fetch(`http://127.0.0.1:${String(port)}${path}`, {
      method,
      ...(body === undefined ? {} : { body }),
    });
    return { status: response.status, body: await response.json() };
  };
}
