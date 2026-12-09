/**
 * The body of the rolling CFP-check pull request, built from its commits.
 *
 * A reviewer opens the PR to answer one question: are the changed dates right? So the
 * body leads with the editions whose data changed, what changed (read from the YAML
 * diff, not from Claude's prose), and one link to the call for papers to check it
 * against. Claude's evidence and the editions that were only re-verified sit in
 * collapsed `<details>` blocks below.
 *
 * Pure: `scripts/cfp-pr-body.ts` does the git reads.
 */

import { same } from './cfpGuard';

type Doc = Record<string, unknown>;

export interface CfpCommit {
  /** Short commit hash. */
  sha: string;
  /** Commit subject, `CFP check: <Name> <year> – <result>`. */
  subject: string;
  /** Commit body: the detector's sources section, then Claude's description. */
  body: string;
  /** The `CFP-Edition:` trailer. */
  id: string;
  /** The series YAML before and after this commit, parsed. */
  before: Doc | null;
  after: Doc | null;
}

export interface FieldChange {
  label: string;
  old?: string;
  new?: string;
}

export interface EditionSummary {
  sha: string;
  /** `<series name> <year>`, from the YAML. */
  name: string;
  /** Anything beyond `verified:` moved. */
  changed: boolean;
  /** The new `changes:` entries, labelled. */
  changes: FieldChange[];
  cfpLink?: string;
  details: string;
}

function asRecords(value: unknown): Doc[] {
  return Array.isArray(value) ? (value.filter((v) => v && typeof v === 'object') as Doc[]) : [];
}

function findEdition(doc: Doc | null, id: string): Doc | undefined {
  return asRecords(doc?.editions).find((edition) => edition.id === id);
}

const text = (value: unknown) => (value === undefined || value === null ? undefined : String(value));

/** What a commit did to one edition: changed at all, and its new change-log entries. */
export function editionDiff(
  before: Doc | null,
  after: Doc | null,
  id: string,
): { changed: boolean; changes: FieldChange[] } {
  const old = findEdition(before, id);
  const now = findEdition(after, id);
  if (!old || !now) return { changed: true, changes: [] };

  const { verified: _v1, ...oldRest } = old;
  const { verified: _v2, ...nowRest } = now;
  const changed = !same(oldRest, nowRest);

  const oldChanges = asRecords(old.changes);
  const deadlines = asRecords(now.deadlines);
  const changes = asRecords(now.changes)
    .filter((entry) => !oldChanges.some((c) => same(c, entry)))
    .map((entry) => {
      const field = String(entry.field ?? '?');
      const label = deadlines.find((d) => d.type === field)?.label ?? field;
      return { label: String(label), old: text(entry.old), new: text(entry.new) };
    });
  return { changed, changes };
}

/** Paths that name a call for papers or its dates, best first. */
const CFP_PATHS = [
  /call[-_]?for[-_]?(papers|submissions|abstracts)|\bcfp\b/i,
  /(important|key)[-_]?dates|deadlines/i,
  /authors?\b|submission/i,
];

/** Author pages that are about formatting, not dates. */
const NOT_CFP = /\b(guides?|templates?|formatting|instructions?|style)\b/i;

/**
 * The page to check a change against: from the "Official pages" list the detector
 * wrote (data links and same-edition links it discovered), the one whose path looks
 * most like a call for papers, else the edition's own `link:`.
 */
export function pickCfpLink(body: string, editionLink?: string): string | undefined {
  const section = body.split(/^### Official pages\s*$/m)[1]?.split(/^### /m)[0] ?? '';
  const pages = [...section.matchAll(/^- <(https?:\/\/[^>\s]+)>/gm)].map((m) => m[1]!);
  for (const pattern of CFP_PATHS) {
    const hit = pages.find((url) => {
      const path = new URL(url).pathname;
      return pattern.test(path) && !NOT_CFP.test(path);
    });
    if (hit) return hit;
  }
  return editionLink ?? pages[0];
}

export function summarise(commit: CfpCommit): EditionSummary {
  const { changed, changes } = editionDiff(commit.before, commit.after, commit.id);
  const edition = findEdition(commit.after, commit.id);
  const fromSubject = commit.subject.replace(/^CFP check:\s*/, '').split(' – ')[0]!.trim();
  const name =
    commit.after?.name && edition?.year ? `${commit.after.name} ${edition.year}` : fromSubject;
  return {
    sha: commit.sha,
    name,
    changed,
    changes,
    cfpLink: pickCfpLink(commit.body, text(edition?.link) ?? text(commit.after?.link)),
    details: commit.body.trim(),
  };
}

/** Text inside a table cell: no pipes or line breaks to break out of it. */
const cell = (value: string) => value.replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' ');

/** Text inside `<summary>` or a details block: no tags of its own. */
const plain = (value: string) => value.replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** The edition's name in bold, linked to its call for papers, for a table cell. */
function editionCell(e: EditionSummary): string {
  const name = cell(e.name).replace(/[[\]]/g, '');
  return e.cfpLink ? `**[${name}](${new URL(e.cfpLink).href})**` : `**${name}**`;
}

/** Table rows for one edition: one per changed field, the edition on the first. */
function changeRows(e: EditionSummary): string[] {
  const rows: Array<[string, string, string]> = e.changes.length
    ? e.changes.map((c) => [cell(c.label), cell(c.old ?? '—'), c.new ? `**${cell(c.new)}**` : '—'])
    : [['*no `changes:` entry, see the diff*', '', '']];
  return rows.map(
    ([field, was, now], i) =>
      `| ${i ? '' : editionCell(e)} | ${field} | ${was} | ${now} |`,
  );
}

function details(summary: string, body: string | null): string {
  const inside = body ?? '*Too long for the pull request body; the commit message holds it.*';
  return `<details><summary>${summary}</summary>\n\n${inside}\n\n</details>\n`;
}

/** `CFP check: 2 changed, 6 re-verified`, so the PR list already says what needs checking. */
export function cfpPrTitle(commits: CfpCommit[]): string {
  const editions = commits.map(summarise);
  const changed = editions.filter((e) => e.changed).length;
  const verified = editions.length - changed;
  const parts = [];
  if (changed) parts.push(`${changed} changed`);
  if (verified || !changed) parts.push(`${verified} re-verified`);
  return `CFP check: ${parts.join(', ')}`;
}

/**
 * @param commits  the PR's commits that carry a `CFP-Edition:` trailer, oldest first
 * @param limit    characters available; evidence blocks are emptied, re-verified first,
 *                 until the body fits
 */
export function renderCfpPrBody(commits: CfpCommit[], limit = 60_000): string {
  const editions = commits.map(summarise);
  const changed = editions.filter((e) => e.changed);
  const verified = editions.filter((e) => !e.changed);

  const render = (keepVerified: boolean, keepChanged: boolean) => {
    const out: string[] = [];
    if (changed.length) {
      out.push(
        `### Changed (${changed.length})`,
        '',
        '| Edition | Deadline | Was | Now |',
        '|---|---|---|---|',
        ...changed.flatMap(changeRows),
        '',
      );
      const inner = changed.map((e) =>
        details(`<b>${plain(e.name)}</b> (${e.sha})`, keepChanged ? e.details : null),
      );
      out.push(details(`Evidence and notes (${changed.length})`, inner.join('\n')));
    }

    if (verified.length) {
      if (changed.length) out.push('---', '');
      out.push(
        `### Re-verified, no change (${verified.length})`,
        '',
        '| Edition | Commit |',
        '|---|---|',
        ...verified.map((e) => `| ${editionCell(e)} | ${e.sha} |`),
        '',
      );
      const inner = verified.map((e) =>
        details(`${plain(e.name)} (${e.sha})`, keepVerified ? e.details : null),
      );
      out.push(details(`Notes (${verified.length})`, inner.join('\n')));
    }
    return out.join('\n');
  };

  const attempts = [
    [true, true],
    [false, true],
  ] as const;
  for (const [keepVerified, keepChanged] of attempts) {
    const body = render(keepVerified, keepChanged);
    if (body.length <= limit) return body;
  }
  return render(false, false);
}
