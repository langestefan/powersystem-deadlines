/**
 * Cross-file checks the content schema cannot express.
 *
 * `astro sync` (run first by `npm run validate`) already enforces the per-field
 * schema in src/content.config.ts. This script covers the rules that need to see
 * more than one entry at a time: duplicate IDs, chronological ordering, a year
 * that disagrees with the ID. It also carries the softer "this will probably confuse
 * someone" warnings that should not block a pull request.
 */

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

import { parse } from 'yaml';

import { coordinatesFor } from '../src/lib/places.ts';
import { regionForCountry } from '../src/lib/regions.ts';
import { KINDS, kindInfo, REGIONS, TAGS } from '../src/lib/taxonomy.ts';
import {
  fixedOffsetMinutes,
  isIanaZone,
  isTba,
  toUtc,
  UNSTATED_TIMEZONE,
} from '../src/lib/time.ts';
import { describeAge, verificationStatus } from '../src/lib/verification.ts';

const NOW = new Date();

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const TAG_IDS = new Set(TAGS.map((tag) => tag.id));
const REGION_IDS = new Set<string>(REGIONS);

type Severity = 'error' | 'warning';

interface Issue {
  file: string;
  where: string;
  severity: Severity;
  message: string;
}

const issues: Issue[] = [];

function report(file: string, where: string, severity: Severity, message: string) {
  issues.push({ file, where, severity, message });
}

/** Pull the year out of an id like "pscc26" or "isgt-europe26". */
function yearFromId(id: string): number | null {
  const match = /(\d{2,4})$/.exec(id);
  if (!match) return null;
  const digits = match[1]!;
  if (digits.length === 4) return Number(digits);
  if (digits.length === 2) return 2000 + Number(digits);
  return null;
}

function asDay(value: unknown): string | null {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === 'string') return value;
  return null;
}

// One directory per kind (KINDS in taxonomy.ts): conferences/, events/, schools/.
const files = KINDS.flatMap(({ id: kind, dir }) => {
  const path = join(ROOT, dir);
  if (!existsSync(path)) return [];
  return readdirSync(path)
    .filter((name) => /\.ya?ml$/.test(name) && !name.startsWith('_'))
    .sort()
    .map((name) => ({ kind, dir, name, path: join(path, name) }));
});

if (files.length === 0) {
  console.error(`No series files found in ${KINDS.map((k) => `${k.dir}/`).join(' or ')}`);
  process.exit(1);
}

// The file name is the series id, and the edition page groups a series' years by it.
const seenSeries = new Map<string, string>();

const seenIds = new Map<string, string>();
let editionCount = 0;
let deadlineCount = 0;

for (const { kind, dir, name, path } of files) {
  const file = relative(process.cwd(), path);

  const slug = name.replace(/\.ya?ml$/, '');
  const twin = seenSeries.get(slug);
  if (twin) {
    report(
      file,
      name,
      'error',
      `A series named "${slug}" already exists in ${twin}. Pick another file name.`,
    );
  } else {
    seenSeries.set(slug, file);
  }

  let data: any;
  try {
    data = parse(readFileSync(path, 'utf8'));
  } catch (error) {
    report(file, name, 'error', `Could not parse YAML: ${(error as Error).message}`);
    continue;
  }

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    report(file, name, 'error', 'File must contain a single conference object.');
    continue;
  }

  if ('kind' in data) {
    report(
      file,
      'kind',
      'error',
      `Remove \`kind:\`; the directory decides: ` +
        `${KINDS.map((k) => `${k.plural.toLowerCase()} go in ${k.dir}/`).join(', ')} ` +
        `(this file is in ${dir}/).`,
    );
  }

  if (typeof data.link === 'string' && data.link.startsWith('http://')) {
    report(file, 'link', 'warning', 'Use the https:// form of the conference URL.');
  }

  const editions: any[] = Array.isArray(data.editions) ? data.editions : [];
  const years = editions.map((edition) => edition?.year).filter((year) => typeof year === 'number');
  if (years.some((year, index) => index > 0 && year < years[index - 1]!)) {
    report(file, 'editions', 'warning', 'List editions oldest first so diffs stay append-only.');
  }

  for (const edition of editions) {
    if (!edition || typeof edition !== 'object') continue;
    editionCount += 1;

    const id: string = edition.id ?? '(missing id)';
    const where = id;

    // --- uniqueness -------------------------------------------------------
    const existing = seenIds.get(id);
    if (existing) {
      report(file, where, 'error', `Duplicate id "${id}", already used in ${existing}.`);
    } else {
      seenIds.set(id, file);
    }

    // --- verification ------------------------------------------------------
    // Required, so a contribution cannot silently omit when it was last checked.
    const verifiedRaw = asDay(edition.verified);
    let verified: Date | null = null;

    if (!verifiedRaw) {
      report(
        file,
        where,
        'error',
        'No `verified:` date. Set it to the date you last checked this edition ' +
          'against the official call for papers, e.g. `verified: 2026-08-26`.',
      );
    } else if (!/^\d{4}-\d{2}-\d{2}$/.test(verifiedRaw)) {
      report(file, where, 'error', `\`verified: ${verifiedRaw}\` is not a YYYY-MM-DD date.`);
    } else {
      verified = new Date(`${verifiedRaw}T00:00:00Z`);
      if (verified.getTime() > NOW.getTime()) {
        report(file, where, 'error', `\`verified: ${verifiedRaw}\` is in the future.`);
      }
    }

    // --- changelog ---------------------------------------------------------
    // The schema checks each entry's shape. What it cannot see is a change
    // dated ahead of today, which would sit at the top of /changelog for
    // something that has not happened yet.
    for (const change of Array.isArray(edition.changes) ? edition.changes : []) {
      const day = asDay(change?.date);
      if (day && /^\d{4}-\d{2}-\d{2}$/.test(day)) {
        if (new Date(`${day}T00:00:00Z`).getTime() > NOW.getTime()) {
          report(file, where, 'error', `A \`changes:\` entry is dated ${day}, in the future.`);
        }
      }
    }

    // --- id / year agreement ---------------------------------------------
    const idYear = yearFromId(id);
    if (idYear !== null && typeof edition.year === 'number' && idYear !== edition.year) {
      report(
        file,
        where,
        'error',
        `id "${id}" ends in ${idYear} but year is ${edition.year}. One of them is wrong.`,
      );
    }

    // --- tags -------------------------------------------------------------
    for (const tag of [...(data.tags ?? []), ...(edition.tags ?? [])]) {
      if (!TAG_IDS.has(tag)) {
        report(file, where, 'error', `Unknown tag "${tag}". See CONTRIBUTING.md for the list.`);
      }
    }

    // --- location ---------------------------------------------------------
    if (edition.region && !REGION_IDS.has(edition.region)) {
      report(file, where, 'error', `Unknown region "${edition.region}".`);
    } else if (!edition.region && edition.format !== 'online') {
      if (!edition.country) {
        report(file, where, 'warning', 'No country set, so the region filter will skip it.');
      } else if (!regionForCountry(edition.country)) {
        report(
          file,
          where,
          'error',
          `Country "${edition.country}" is not in src/lib/regions.ts. ` +
            'Add it there, or set `region:` on this edition.',
        );
      }
    }

    // The map places an edition by its city, from a table rather than a
    // geocoder, so a new city has to be added there once.
    if (
      edition.format !== 'online' &&
      edition.city &&
      edition.country &&
      !coordinatesFor(edition.city, edition.country)
    ) {
      report(
        file,
        where,
        'error',
        `"${edition.city}, ${edition.country}" is not in src/lib/places.ts. ` +
          'Add its coordinates there so the conference appears on the map.',
      );
    }

    // --- programme --------------------------------------------------------
    // The schema checks each slot; only what spans slots is checked here.
    // "YYYY-MM-DD HH:MM" strings compare correctly as text.
    const program: any[] = Array.isArray(edition.program) ? edition.program : [];
    const programDays = program.map((item) => asDay(item?.day));
    const dated = programDays.filter(Boolean).length;
    if (dated > 0 && dated < program.length) {
      report(
        file,
        where,
        'error',
        'Give `day:` on every programme slot or on none; some slots have one and some do not.',
      );
    }
    const firstDay = asDay(edition.start);
    const lastDay = asDay(edition.end) ?? firstDay;
    for (const day of new Set(programDays.filter((d): d is string => Boolean(d)))) {
      if ((firstDay && day < firstDay) || (lastDay && day > lastDay)) {
        report(
          file,
          where,
          'error',
          `Programme day ${day} is outside the edition's dates (${firstDay} to ${lastDay}).`,
        );
      }
    }
    const slot = (i: number) => `${programDays[i] ?? ''} ${String(program[i]?.time)}`.trim();
    for (let i = 1; i < program.length; i++) {
      if (slot(i) < slot(i - 1)) {
        report(
          file,
          where,
          'warning',
          `Programme slot at ${slot(i)} comes after one at ${slot(i - 1)}. List the programme in order.`,
        );
      }
    }

    // --- event dates ------------------------------------------------------
    const start = asDay(edition.start);
    const end = asDay(edition.end);
    if (start && end && start > end) {
      report(file, where, 'error', `start (${start}) is after end (${end}).`);
    }
    if (start && typeof edition.year === 'number' && !start.startsWith(String(edition.year))) {
      report(file, where, 'warning', `start (${start}) is not in ${edition.year}.`);
    }

    // --- deadlines --------------------------------------------------------
    const deadlines: any[] = Array.isArray(edition.deadlines) ? edition.deadlines : [];
    deadlineCount += deadlines.length;

    // An event may have nothing to submit; its card counts down to its start.
    if (deadlines.length === 0 && kindInfo(kind).expectsDeadlines) {
      report(file, where, 'warning', 'No deadlines listed, so it shows as "dates not announced".');
    }

    const futureDeadlines: Date[] = [];
    let hasTba = false;
    let previous: Date | null = null;
    for (const deadline of deadlines) {
      if (!deadline || typeof deadline !== 'object') continue;
      const label = deadline.label ?? deadline.type ?? '(unlabelled)';

      if (deadline.date instanceof Date) {
        report(
          file,
          where,
          'error',
          `Deadline "${label}" is unquoted. Wrap the timestamp in quotes, ` +
            'otherwise YAML reads it as UTC and the timezone field is ignored.',
        );
        continue;
      }

      // No timezone is not a mistake to warn about: it is how an entry records
      // that the call for papers states none, and UNSTATED_TIMEZONE takes over.
      const timezone = deadline.timezone ?? edition.timezone;
      if (timezone && fixedOffsetMinutes(timezone) !== null && !isIanaZone(timezone)) {
        const isOffsetForm = /^(AoE|UTC|GMT)/i.test(timezone);
        if (!isOffsetForm) {
          report(
            file,
            where,
            'warning',
            `Deadline "${label}" uses the abbreviation "${timezone}", which ignores ` +
              'daylight saving. Prefer an IANA zone such as "Europe/Amsterdam".',
          );
        }
      }

      if (isTba(deadline.date)) {
        hasTba = true;
        continue;
      }

      let instant: Date;
      try {
        instant = toUtc(deadline.date, timezone ?? UNSTATED_TIMEZONE);
      } catch (error) {
        report(file, where, 'error', `Deadline "${label}": ${(error as Error).message}`);
        continue;
      }

      if (previous && instant < previous) {
        report(
          file,
          where,
          'warning',
          `Deadline "${label}" is earlier than the one above it. List them in order.`,
        );
      }
      previous = instant;
      if (instant.getTime() > NOW.getTime()) futureDeadlines.push(instant);

      if (start && instant.toISOString().slice(0, 10) > start) {
        report(file, where, 'warning', `Deadline "${label}" falls after the event itself starts.`);
      }
    }

    // --- staleness ---------------------------------------------------------
    // A warning, never an error: an entry going stale is the passage of time,
    // not a fault in the pull request in front of us, and failing here would
    // block every open PR at once for something none of them did.
    if (verified) {
      const endDay = end ?? start;
      const eventAhead = endDay ? endDay >= NOW.toISOString().slice(0, 10) : true;
      const upcoming = futureDeadlines.length > 0 || hasTba || eventAhead;
      const nextDeadline = futureDeadlines.length
        ? new Date(Math.min(...futureDeadlines.map((d) => d.getTime())))
        : null;

      const status = verificationStatus(verified, nextDeadline, upcoming, NOW);
      if (status.stale) {
        report(
          file,
          where,
          'warning',
          `Last checked ${describeAge(status.ageDays)}. Re-read the call for papers and ` +
            `bump \`verified:\`, or confirm the dates still stand ` +
            `(limit for this edition: ${status.maxAgeDays} days).`,
        );
      }
    }
  }
}

// --- output ---------------------------------------------------------------

const errors = issues.filter((issue) => issue.severity === 'error');
const warnings = issues.filter((issue) => issue.severity === 'warning');

for (const file of new Set(issues.map((issue) => issue.file))) {
  console.log(`\n${file}`);
  for (const issue of issues.filter((entry) => entry.file === file)) {
    const marker = issue.severity === 'error' ? 'error  ' : 'warning';
    console.log(`  ${marker}  ${issue.where}: ${issue.message}`);
  }
}

const summary =
  `\n${files.length} file(s), ${editionCount} edition(s), ${deadlineCount} deadline(s), ` +
  `${errors.length} error(s), ${warnings.length} warning(s).`;
console.log(summary);

if (errors.length > 0) process.exit(1);
