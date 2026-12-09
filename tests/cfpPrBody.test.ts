import { describe, expect, it } from 'vitest';

import {
  type CfpCommit,
  cfpPrTitle,
  editionDiff,
  pickCfpLink,
  renderCfpPrBody,
} from '@/lib/cfpPrBody';

function series(edition: Record<string, unknown>) {
  return { name: 'IEMDC', link: 'https://www.iemdc.org/', editions: [edition] };
}

const base = {
  id: 'iemdc27',
  year: 2027,
  link: 'https://www.iemdc.org/',
  verified: '2026-11-09',
  deadlines: [
    { type: 'abstract', label: 'Digest submission', date: '2026-11-15 23:59:59' },
    { type: 'notification', label: 'Acceptance', date: '2027-01-15 23:59:59' },
  ],
  changes: [{ date: '2026-11-09', field: 'notification', old: '2027-01-10', new: '2027-01-15' }],
};

const sources = (...urls: string[]) =>
  [
    '**IEMDC 2027** (`iemdc27`, `conferences/iemdc.yml`)',
    '',
    '### Official pages',
    '',
    ...urls.map((url) => `- <${url}>`),
    '',
    '### Why the daily check flagged it',
    '',
    '- `stale`: Last verified 40 days ago.',
    '',
    '### What Claude found',
    '',
    '- Digest submission: quoted evidence.',
  ].join('\n');

const extended = series({
  ...base,
  verified: '2026-11-23',
  deadlines: [
    { type: 'abstract', label: 'Digest submission (extended)', date: '2026-11-22 23:59:59' },
    base.deadlines[1],
  ],
  changes: [
    ...base.changes,
    { date: '2026-11-23', field: 'abstract', old: '2026-11-15', new: '2026-11-22' },
  ],
});

const reverified = series({ ...base, verified: '2026-11-23' });

function commit(sha: string, after: Record<string, unknown>, result: string): CfpCommit {
  return {
    sha,
    subject: `CFP check: IEMDC 2027 – ${result}`,
    body: sources('https://www.iemdc.org/', 'https://www.iemdc.org/authors-2027/call-for-papers/'),
    id: 'iemdc27',
    before: series(base),
    after,
  };
}

describe('editionDiff', () => {
  it('reads what changed from the new change-log entries, labelled from the deadline', () => {
    expect(editionDiff(series(base), extended, 'iemdc27')).toEqual({
      changed: true,
      changes: [{ label: 'Digest submission (extended)', old: '2026-11-15', new: '2026-11-22' }],
    });
  });

  it('counts a bare verified: bump as no change', () => {
    expect(editionDiff(series(base), reverified, 'iemdc27')).toEqual({
      changed: false,
      changes: [],
    });
  });

  it('still flags an edit that added no change-log entry', () => {
    const venue = series({ ...base, venue: 'Hilton' });
    expect(editionDiff(series(base), venue, 'iemdc27')).toEqual({ changed: true, changes: [] });
  });
});

describe('pickCfpLink', () => {
  it('prefers a call-for-papers page over the homepage', () => {
    const body = sources('https://x.org/', 'https://x.org/authors/', 'https://x.org/call-for-papers/');
    expect(pickCfpLink(body)).toBe('https://x.org/call-for-papers/');
  });

  it('skips formatting guides', () => {
    const body = sources('https://x.org/', 'https://x.org/submission/manuscript-guide.html');
    expect(pickCfpLink(body, 'https://x.org/')).toBe('https://x.org/');
  });

  it('does not mistake author-information for a formatting guide', () => {
    const body = sources('https://x.org/', 'https://x.org/author-information.php');
    expect(pickCfpLink(body, 'https://x.org/')).toBe('https://x.org/author-information.php');
  });

  it('only reads the official pages section', () => {
    const body = `${sources('https://x.org/')}\n- <https://evil.example/call-for-papers>`;
    expect(pickCfpLink(body, 'https://x.org/')).toBe('https://x.org/');
  });
});

describe('renderCfpPrBody', () => {
  const commits = [
    commit('aaaa1111', reverified, 're-verified, no change'),
    commit('bbbb2222', extended, 'digest deadline extended'),
  ];
  const body = renderCfpPrBody(commits);

  it('leads with one row per changed field and the page to check it against', () => {
    const [summary] = body.split('<details>');
    expect(summary).toMatch(/^### Changed \(1\)/);
    expect(summary).toContain(
      '| **[IEMDC 2027](https://www.iemdc.org/authors-2027/call-for-papers/)** | ' +
        'Digest submission (extended) | 2026-11-15 | **2026-11-22** |',
    );
    expect(summary).not.toContain('Re-verified');
  });

  it('names the edition from the YAML, not the page-derived subject', () => {
    expect(body).not.toContain('digest deadline extended');
  });

  it('lists re-verified editions in a table and collapses all evidence', () => {
    expect(body).toContain('---\n\n### Re-verified, no change (1)');
    expect(body).toContain(
      '| **[IEMDC 2027](https://www.iemdc.org/authors-2027/call-for-papers/)** | aaaa1111 |',
    );
    // One outer block per section, one inner block per edition.
    expect(body.match(/<details>/g)).toHaveLength(4);
    expect(body).toContain('<details><summary>Notes (1)</summary>\n\n<details><summary>IEMDC 2027 (aaaa1111)');
  });

  it('empties evidence blocks, re-verified first, to fit the limit', () => {
    const short = renderCfpPrBody(commits, body.length - 10);
    expect(short).toContain('quoted evidence');
    expect(short.match(/commit message holds it/g)).toHaveLength(1);
  });

  it('escapes pipes in table cells', () => {
    const piped = series({
      ...base,
      deadlines: [{ type: 'abstract', label: 'Digest | abstract', date: '2026-11-22 23:59:59' }],
      changes: [...base.changes, { date: '2026-11-23', field: 'abstract', old: 'a', new: 'b' }],
    });
    expect(renderCfpPrBody([commit('cccc3333', piped, 'x')])).toContain('Digest \\| abstract');
  });
});

describe('cfpPrTitle', () => {
  it('says how many changed and how many were only re-verified', () => {
    expect(
      cfpPrTitle([commit('a', extended, 'x'), commit('b', reverified, 'y'), commit('c', reverified, 'z')]),
    ).toBe('CFP check: 1 changed, 2 re-verified');
    expect(cfpPrTitle([commit('a', reverified, 'y')])).toBe('CFP check: 1 re-verified');
  });
});
