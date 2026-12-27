/**
 * Kalıcı dallar arasındaki taşıma PR'ını açar: dev → test veya test → main.
 * Kullanım: npm run pr:test | npm run pr:main (açmadan görmek için: -- --dry-run)
 */
import { spawnSync } from 'node:child_process';

const SOURCE = { test: 'dev', main: 'test' };
const [base, flag] = process.argv.slice(2);
const head = SOURCE[base];

function fail(message) {
  console.error(message);
  process.exit(1);
}

function run(command, ...args) {
  const { status, stdout, stderr, error } = spawnSync(command, args, { encoding: 'utf8' });
  if (status !== 0) fail(`${command} ${args[0]} çalışmadı.\n${error?.message ?? stderr}`);
  return stdout.trim();
}

if (!head) fail('Hedef test veya main olmalı.');

run('git', 'fetch', '--quiet', 'origin', base, head);
const range = `origin/${base}..origin/${head}`;
const commits = run('git', 'log', '--no-merges', '--format=- %s', range);
if (!commits) fail(`${head} dalında ${base} için yeni iş yok.`);

const { version } = JSON.parse(run('git', 'show', `origin/${head}:app.json`)).expo;
const title = base === 'main' ? `chore(release): ${version}` : 'chore(release): dev → test';
const body = `## Geçen işler\n\n${commits}`;
console.log(`${head} → ${base}\n${title}\n\n${body}\n`);

if (flag !== '--dry-run') {
  const query = ['--base', base, '--head', head, '--state', 'open', '--json', 'url'];
  const open = run('gh', 'pr', 'list', ...query, '--jq', '.[].url');
  if (open) {
    console.log(`PR zaten açık, yeni işler ona kendiliğinden eklenir: ${open}`);
  } else {
    console.log(
      run('gh', 'pr', 'create', '--base', base, '--head', head, '--title', title, '--body', body),
    );
    console.log('Merge yöntemi: Create a merge commit. Sonrasında dalı silme.');
  }
}
