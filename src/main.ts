import { Library } from './library.ts';
import { createLibraryServer } from './server.ts';

const port = Number(process.env.PORT ?? 3000);
const today = (): string => new Date().toISOString().slice(0, 10);

// Only for this computer.
createLibraryServer(new Library(), today).listen(port, '127.0.0.1', () => {
  console.log(`http://127.0.0.1:${String(port)}/books`);
});
