/**
 * Runs the acceptance test of each item in docs/backlog.
 *
 *   npm run acceptance              shows which items are done
 *   npm run acceptance -- BUG-001   fails unless these items are done
 *   npm run acceptance -- --done    fails unless every item in done.json is done
 */
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';

const FOLDER = 'tests/acceptance';
const known = readdirSync(FOLDER)
  .filter((name) => name.endsWith('.test.ts'))
  .map((name) => name.replace('.test.ts', ''))
  .sort();

const wanted = process.argv.slice(2);
const ids = wanted.includes('--done')
  ? (JSON.parse(readFileSync(`${FOLDER}/done.json`, 'utf8')) as string[])
  : wanted;
const unknown = ids.filter((id) => !known.includes(id));
if (unknown.length > 0) {
  console.error(`no such item: ${unknown.join(', ')}`);
  process.exit(2);
}

let failed = false;
for (const id of wanted.length > 0 ? ids : known) {
  const { status, stdout } = spawnSync(
    process.execPath,
    ['--test', '--test-reporter=tap', `${FOLDER}/${id}.test.ts`],
    { encoding: 'utf8' },
  );
  // An empty file or a skipped test ends well too, but proves nothing.
  const done =
    status === 0 &&
    new RegExp(`^ok 1 - ${id}: (?!.*# (SKIP|TODO))`, 'm').test(stdout) &&
    /^# pass 1$/m.test(stdout);
  console.log(`${id} ${done ? 'done' : 'open'}`);
  if (!done && wanted.length > 0) {
    console.log(stdout);
    failed = true;
  }
}
process.exitCode = failed ? 1 : 0;
