/**
 * Checks what a pull request brings:
 *
 * - its title and its new commits follow Conventional Commits;
 * - acceptance tests that exist, and their helper, are neither changed nor removed, and done
 *   items stay done.
 *   Only a pull request of the type "test" may do that, so that it is seen.
 *
 *   TITLE="fix: ..." node scripts/pull-request.ts
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const SUBJECT =
  /^(build|chore|ci|docs|feat|fix|perf|refactor|revert|style|test)(\([a-z0-9-]+\))?!?: \S.{0,99}$/;
const TESTS = 'tests/acceptance';
const DONE = `${TESTS}/done.json`;

const TITLE = process.env.TITLE ?? '';
const git = (...args: string[]): string => execFileSync('git', args, { encoding: 'utf8' });
const lines = (text: string): string[] => text.split('\n').filter(Boolean);

// What main or develop already has cannot be changed any more, so it is not judged again.
const known = ['^origin/main', '^origin/develop', '--'];
const commits = lines(git('log', '--no-merges', '--format=%s', 'HEAD', ...known));
const problems = [TITLE, ...commits]
  .filter((subject) => !SUBJECT.test(subject))
  .map((subject) => `not a conventional commit: ${JSON.stringify(subject)}`);

if (!/^test[(!:]/.test(TITLE)) {
  // Compared with the last common state with develop, also for a release or a hotfix.
  const start = git('merge-base', 'origin/develop', 'HEAD').trim();
  // Without renames, a moved file is a removed one.
  const changed = git('diff', '--name-only', '--no-renames', '--diff-filter=a', start, 'HEAD');
  const tests = lines(changed).filter((path) => path.startsWith(`${TESTS}/`) && path !== DONE);
  problems.push(...tests.map((path) => `an acceptance test was changed: ${path}`));
  const now = JSON.parse(readFileSync(DONE, 'utf8')) as string[];
  const before = JSON.parse(git('show', `${start}:${DONE}`)) as string[];
  const lost = before.filter((id) => !now.includes(id));
  problems.push(...lost.map((id) => `no longer listed as done: ${id}`));
}

for (const problem of problems) console.error(problem);
console.log(`1 title, ${String(commits.length)} commits, ${String(problems.length)} problems`);
process.exitCode = problems.length > 0 ? 1 : 0;
