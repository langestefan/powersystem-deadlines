import { describe, expect, it } from 'vitest';

import {
  deadlineZoneLabel,
  filterAttributes,
  flattenEdition,
  googleMapsUrl,
  formatSlotLength,
  officialLinkLabel,
  programDays,
  programSlotKind,
  resolveDeadline,
  sortByStart,
  submissionStatus,
  type ConferenceEdition,
} from '@/lib/edition';

/**
 * The fallback chain behind a deadline's timezone, and what the site is then
 * allowed to claim about it. An unstated zone read as AoE is how this site
 * once showed a live countdown for fourteen hours after CIRED's abstract
 * deadline had actually closed.
 */

const NOW = new Date('2026-09-16T12:00:00Z');

const SERIES = {
  name: 'TESTCONF',
  full_name: 'Test Conference on Power Systems',
  kind: 'conference' as const,
  link: 'https://testconf.example.org/',
  society: ['IEEE PES'] as const,
  frequency: 'annual' as const,
  tags: ['power-systems'] as const,
  editions: [],
};

function edition(o: {
  timezone?: string;
  deadlines?: Array<{ type: string; label: string; date: string; timezone?: string }>;
  end?: string;
  start?: string;
  kind?: ConferenceEdition['kind'];
  name?: string;
}): ConferenceEdition {
  return flattenEdition(
    {
      ...SERIES,
      name: o.name ?? SERIES.name,
      kind: o.kind ?? SERIES.kind,
      society: [...SERIES.society],
      tags: [...SERIES.tags],
    },
    'testconf',
    {
      year: 2027,
      id: 'testconf27',
      date: 'June 8-12, 2027',
      verified: '2026-09-16',
      format: 'in-person',
      cancelled: false,
      timezone: o.timezone,
      start: o.start,
      end: o.end,
      deadlines: o.deadlines ?? [],
    },
    NOW,
  );
}

const deadline = (date: string, timezone?: string) => ({
  type: 'paper',
  label: 'Full paper submission',
  date,
  timezone,
});

describe('resolveDeadline', () => {
  it('prefers the deadline\'s own zone over the edition default', () => {
    const resolved = resolveDeadline(
      deadline('2026-10-15 23:59:59', 'Europe/Amsterdam'),
      'AoE',
    );
    expect(resolved.timezone).toBe('Europe/Amsterdam');
    expect(resolved.timezoneStated).toBe(true);
  });

  it('falls back to the edition zone when the deadline states none', () => {
    const resolved = resolveDeadline(deadline('2026-10-15 23:59:59'), 'AoE');
    expect(resolved.timezone).toBe('AoE');
    expect(resolved.timezoneStated).toBe(true);
    expect(resolved.utc?.toISOString()).toBe('2026-10-16T11:59:59.000Z');
  });

  it('assumes UTC+12, not AoE, when nothing states a zone', () => {
    const resolved = resolveDeadline(deadline('2026-10-15 23:59:59'), undefined);
    expect(resolved.timezone).toBe('UTC+12');
    expect(resolved.timezoneStated).toBe(false);
    // A full day earlier than the AoE reading above, which is the whole point.
    expect(resolved.utc?.toISOString()).toBe('2026-10-15T11:59:59.000Z');
  });

  it('keeps an explicit AoE at UTC-12, because a call that says AoE means it', () => {
    const stated = resolveDeadline(deadline('2026-09-14 23:59:59', 'AoE'), undefined);
    const unstated = resolveDeadline(deadline('2026-09-14 23:59:59'), undefined);
    expect(stated.utc!.getTime() - unstated.utc!.getTime()).toBe(24 * 3_600_000);
  });

  it('leaves a TBA deadline without an instant whatever the zone', () => {
    const resolved = resolveDeadline(deadline('TBA'), undefined);
    expect(resolved.tba).toBe(true);
    expect(resolved.utc).toBeNull();
  });
});

describe('deadlineZoneLabel', () => {
  it('prints a stated zone as it stands', () => {
    expect(deadlineZoneLabel(resolveDeadline(deadline('2026-10-15 23:59:59'), 'AoE'))).toBe('AoE');
    expect(
      deadlineZoneLabel(resolveDeadline(deadline('2026-10-15 23:59:59', 'CET'), undefined)),
    ).toBe('CET');
  });

  it('never passes an assumed zone off as stated', () => {
    expect(deadlineZoneLabel(resolveDeadline(deadline('2026-10-15 23:59:59'), undefined))).toBe(
      'UTC+12 (assumed)',
    );
  });
});

describe('submissionStatus', () => {
  it('buckets a live deadline by how close it is', () => {
    expect(submissionStatus(edition({ deadlines: [deadline('2026-09-20 23:59:59', 'AoE')] }), NOW))
      .toBe('urgent');
    expect(submissionStatus(edition({ deadlines: [deadline('2026-10-05 23:59:59', 'AoE')] }), NOW))
      .toBe('soon');
    expect(submissionStatus(edition({ deadlines: [deadline('2027-01-05 23:59:59', 'AoE')] }), NOW))
      .toBe('later');
  });

  it('calls a conference with only passed deadlines closed, not unannounced', () => {
    const past = edition({
      deadlines: [deadline('2026-08-01 23:59:59', 'AoE')],
      end: '2027-06-12',
    });
    expect(past.isUpcomingEvent).toBe(true);
    expect(submissionStatus(past, NOW)).toBe('closed');
  });

  it('calls a TBA deadline unannounced', () => {
    expect(submissionStatus(edition({ deadlines: [deadline('TBA')] }), NOW)).toBe('unannounced');
  });

  it('calls an edition with no deadlines at all unannounced', () => {
    expect(submissionStatus(edition({}), NOW)).toBe('unannounced');
  });

  it('is still closed when a passed deadline sits alongside a TBA one', () => {
    const mixed = edition({
      deadlines: [deadline('2026-08-01 23:59:59', 'AoE'), deadline('TBA')],
    });
    expect(submissionStatus(mixed, NOW)).toBe('closed');
  });
});

describe('filterAttributes', () => {
  // Every whitespace-separated term of a search must appear in data-search.
  const finds = (query: string) => {
    const haystack = filterAttributes(edition({}))['data-search'];
    return query.toLowerCase().split(/\s+/).every((term) => haystack.includes(term));
  };

  it('finds an edition by name, full name and year together', () => {
    expect(finds('TESTCONF 2027')).toBe(true);
    expect(finds('test conference power')).toBe(true);
  });

  it('does not match another year', () => {
    expect(finds('testconf 2026')).toBe(false);
  });

  it('carries the tag and society attributes the chips filter on', () => {
    const attributes = filterAttributes(edition({}));
    expect(attributes['data-tags']).toBe('power-systems');
    expect(attributes['data-societies']).toBe('IEEE PES');
  });
});

describe('kind', () => {
  it('carries the series kind onto each edition', () => {
    expect(edition({}).kind).toBe('conference');
    expect(edition({ kind: 'event' }).kind).toBe('event');
  });

  it('makes a school findable by searching for "school"', () => {
    expect(filterAttributes(edition({ kind: 'school' }))['data-search']).toContain('school');
  });

  it("names the edition's link by kind", () => {
    expect(officialLinkLabel(edition({}))).toBe('Call for papers');
    expect(officialLinkLabel(edition({ kind: 'school' }))).toBe('Website');
  });

  it("counts a school's application as the deadline to beat, not its notification", () => {
    const school = edition({
      kind: 'school',
      deadlines: [
        { type: 'notification', label: 'Notification', date: '2026-10-01 23:59:59' },
        { type: 'application', label: 'Application', date: '2026-11-01 23:59:59' },
      ],
    });
    expect(school.nextDeadline?.type).toBe('application');
  });

  it('makes an event findable by searching for "event"', () => {
    expect(filterAttributes(edition({ kind: 'event' }))['data-search']).toContain('event');
    expect(filterAttributes(edition({}))['data-search']).not.toContain('event');
  });
});

describe('sortByStart', () => {
  it('orders by start date, undated last, ties by name', () => {
    const later = edition({ name: 'B', start: '2027-05-01' });
    const sooner = edition({ name: 'C', start: '2027-03-01' });
    const undated = edition({ name: 'A' });
    const tie = edition({ name: 'A', start: '2027-05-01' });
    expect(sortByStart([undated, later, sooner, tie]).map((e) => e.name)).toEqual([
      'C',
      'A',
      'B',
      'A',
    ]);
    expect(sortByStart([undated, later, sooner, tie])[3].start).toBeUndefined();
  });
});

describe('program', () => {
  it('is empty when the YAML lists none', () => {
    expect(edition({}).program).toEqual([]);
  });
});

describe('programDays', () => {
  const slot = (time: string, day?: string, session = 'Lecture') => ({ time, session, day });

  it('keeps a one-day programme as one group without a heading', () => {
    const [only, ...rest] = programDays({ program: [slot('09:00'), slot('10:00')] });
    expect(rest).toEqual([]);
    expect(only!.heading).toBeUndefined();
    expect(only!.items.map((i) => i.time)).toEqual(['09:00', '10:00']);
  });

  it('splits a multi-day programme under one heading per day', () => {
    const days = programDays({
      program: [slot('14:15', '2027-05-23'), slot('09:00', '2027-05-24'), slot('10:45', '2027-05-24')],
    });
    expect(days.map((d) => [d.heading, d.shortHeading, d.items.map((i) => i.time)])).toEqual([
      ['Sunday 23 May', 'Sun 23 May', ['14:15']],
      ['Monday 24 May', 'Mon 24 May', ['09:00', '10:45']],
    ]);
  });

  it("measures each slot up to the next one that day, and not across days", () => {
    const days = programDays({
      program: [slot('09:00', '2027-05-24'), slot('10:30', '2027-05-24'), slot('09:00', '2027-05-25')],
    });
    expect(days.flatMap((d) => d.items.map((i) => i.minutes))).toEqual([90, undefined, undefined]);
  });
});

describe('programSlotKind', () => {
  it.each([
    ['Keynote', 'talk'],
    ['Lecture', 'talk'],
    ['Presentation', 'talk'],
    ['Coffee break', 'break'],
    ['Lunch', 'break'],
    ['Transport', 'break'],
    ['Welcome reception', 'break'],
    ['Friday Bar', 'break'],
    ['Drinks', 'break'],
    ['Day ends', 'break'],
    ['Banquet talk', 'talk'],
    ['Poster Session I', 'session'],
    ['Best Poster Presentation I', 'session'],
    ['Excellence Scholarship Presentation', 'session'],
    ['Keynote Panel', 'talk'],
    ['Lab Visits', 'session'],
  ])('reads %s as a %s', (session, kind) => {
    expect(programSlotKind(session)).toBe(kind);
  });
});

describe('formatSlotLength', () => {
  it('writes lengths the way a schedule does', () => {
    expect([45, 60, 90, 75].map(formatSlotLength)).toEqual(['45min', '1h', '1h30min', '1h15min']);
  });
});

describe('googleMapsUrl', () => {
  const at = (o: Partial<ConferenceEdition>) => ({ ...edition({}), ...o });

  it('searches for the venue, city and country', () => {
    const url = new URL(
      googleMapsUrl(at({ venue: 'Aula', city: 'Delft', country: 'Netherlands' }))!,
    );
    expect(url.origin + url.pathname).toBe('https://www.google.com/maps/search/');
    expect(url.searchParams.get('api')).toBe('1');
    expect(url.searchParams.get('query')).toBe('Aula, Delft, Netherlands');
  });

  it('works from the city alone', () => {
    const url = new URL(googleMapsUrl(at({ city: 'Delft', country: 'Netherlands' }))!);
    expect(url.searchParams.get('query')).toBe('Delft, Netherlands');
  });

  it('has nothing to point at for an online or unplaced edition', () => {
    expect(googleMapsUrl(at({ city: 'Delft', format: 'online' }))).toBeUndefined();
    expect(googleMapsUrl(at({ country: 'Netherlands' }))).toBeUndefined();
  });
});
