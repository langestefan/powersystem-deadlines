/**
 * Prints the body of the rolling CFP-check pull request (src/lib/cfpPrBody.ts) from the
 * commits between <base> and <head> (default HEAD) that carry a `CFP-Edition:` trailer.
 *
 *   tsx scripts/cfp-pr-body.ts origin/main [HEAD]
 *   tsx scripts/cfp-pr-body.ts origin/main [HEAD] --title
 *
 * The footer is left to scripts/open-cfp-pr.sh, as is defusing @-mentions.
 */

import { execFileSync } from 'node:child_process';

import { parse } from 'yaml';

import { type CfpCommit, cfpPrTitle, renderCfpPrBody } from '../src/lib/cfpPrBody.ts';

const TRAILER = 'CFP-Edition';
const args = process.argv.slice(2);
const titleOnly = args.includes('--title');
const [base = 'origin/main', head = 'HEAD'] = args.filter((arg) => arg !== '--title');

const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8' });

/** The series YAML at a revision, or null if it is not there or does not parse. */
function yamlAt(rev: string, file: string): Record<string, unknown> | null {
  try {
    return parse(execFileSync('git', ['show', `${rev}:${file}`], { encoding: 'utf8', stdio: 'pipe' }));
  } catch {
    return null;
  }
}

const commits: CfpCommit[] = [];
for (const sha of git('rev-list', '--reverse', '--no-merges', `${base}..${head}`).split('\n')) {
  if (!sha) continue;
  const id = git('log', '-1', `--format=%(trailers:key=${TRAILER},valueonly)`, sha).trim();
  if (!id) continue;
  const file = git('diff-tree', '--no-commit-id', '--name-only', '-r', sha)
    .split('\n')
    .find((path) => /^(conferences|events|schools)\/[a-z0-9-]+\.yml$/.test(path));
  const body = git('log', '-1', '--format=%b', sha)
    .split('\n')
    .filter((line) => !line.startsWith(`${TRAILER}:`))
    .join('\n');
  commits.push({
    sha: sha.slice(0, 8),
    subject: git('log', '-1', '--format=%s', sha).trim(),
    body,
    id,
    before: file ? yamlAt(`${sha}^`, file) : null,
    after: file ? yamlAt(sha, file) : null,
  });
}

process.stdout.write(`${titleOnly ? cfpPrTitle(commits) : renderCfpPrBody(commits)}\n`);
