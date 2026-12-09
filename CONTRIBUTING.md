# Contributing

Every conference is one YAML file in [`conferences/`](conferences/), and every event one in
[`events/`](events/) (see [Events](#events)).

No Git? Open an issue instead: [Add a conference](../../issues/new?template=new-conference.yml) or
[Correct a deadline](../../issues/new?template=update-deadline.yml).

## The one rule

**Every date must come from the official conference website**, and the pull request must link the
page it came from. Not from another aggregator, which is how stale dates spread.

## Adding a conference

1. Copy [`conferences/_TEMPLATE.yml`](conferences/_TEMPLATE.yml) to
   `conferences/<slug>.yml`, where `<slug>` is the conference's short name in lowercase
   (`pscc.yml`, `isgt-europe.yml`, `ecce-europe.yml`).
2. Fill it in from the call for papers.
3. Run `npm run validate`.
4. Open a pull request.

## Events

Research meetings, PhD days and similar gatherings go in [`events/`](events/): copy
[`events/_TEMPLATE.yml`](events/_TEMPLATE.yml) to `events/<slug>.yml`. The folder is what makes it
an event; there is no `kind:` field, and validation rejects one. Events are listed on `/events`,
ordered by when they take place, instead of on the homepage. Everything else works the same: `verified:` is required, timestamps
are quoted, and `timezone:` is omitted unless the announcement states one.

An event needs no deadlines. If it has a poster or abstract deadline, list it under `deadlines:`
as usual (`type: poster`, `type: abstract`); a registration deadline is `type: early_registration`.
Give `start:` and `end:` whenever the dates are known: an event without a deadline counts down to
its start.

Summer and winter schools go in [`schools/`](schools/): copy
[`schools/_TEMPLATE.yml`](schools/_TEMPLATE.yml) to `schools/<slug>.yml`. Schools are listed on
`/schools`, ordered by when they take place. The application deadline is `type: application`
(it drives the countdown), and a deadline to pay and confirm the place is `type: payment`. Once
applications close, the card counts down to the school's start.

An event (or a conference) can list its programme under `program:`, in order and in the venue's
local time. Each slot needs a quoted `time` (`'09:15'`) and a `session` (`Presentation`, `Break`,
as the programme words it), and may add a `title`, a `speaker` and `details`. It is shown on the
edition page. A programme over several days gives every slot a `day:` (`2027-05-24`), and the page
shows one heading per day; validation checks that each day falls within `start:` and `end:`.

## Adding a new year to a conference that is already listed

Append a new entry under `editions:` in the existing file. **Do not edit last year's entry**: the
archive is built from it, and calendars may still be subscribed to it.

```yaml
editions:
  - year: 2026 # ← leave this alone
    id: pscc26
    # ...
  - year: 2028 # ← add this
    id: pscc28
    # ...
```

## Field reference

### Series level

| Field         | Required | Notes                                                        |
| ------------- | -------- | ------------------------------------------------------------ |
| `name`        | yes      | Short name, as people say it: `PSCC`, `ISGT Europe`          |
| `full_name`   | yes      | Spelled out in full                                           |
| `link`        | yes      | Series homepage                                               |
| `society`     | yes      | One or more organisers, from the list below                   |
| `frequency`   | no       | `annual` (default), `biennial`, `irregular`                   |
| `tags`        | yes      | One or more topics, from the list below                       |
| `description` | no       | A sentence or two, shown on the conference page               |
| `editions`    | yes      | One entry per year the conference runs                        |

### Edition level

| Field             | Required | Notes                                                          |
| ----------------- | -------- | -------------------------------------------------------------- |
| `year`            | yes      | The year the conference takes place                             |
| `id`              | yes      | Unique site-wide. Lowercase name + two-digit year: `pscc26`     |
| `date`            | yes      | Human-readable, shown verbatim: `June 8-12, 2026`               |
| `verified`        | yes      | Date you last checked this edition against the official CFP     |
| `link`            | no       | Only when this edition has its own site                         |
| `check_links`     | no       | Extra official pages for the daily check; see below             |
| `city`, `country` | no       | Both must be ones this repo knows, see below                    |
| `region`          | no       | Derived from `country`; set it only when derivation fails       |
| `venue`           | no       | Building or campus                                              |
| `start`, `end`    | no       | `YYYY-MM-DD`. Drives the archive and the conference-dates feed  |
| `format`          | no       | `in-person` (default), `hybrid`, `online`                       |
| `proceedings`     | no       | Where accepted papers appear, e.g. `IEEE Xplore`                |
| `submission_type` | no       | `full-paper`, `abstract-first`, `extended-abstract`             |
| `timezone`        | no       | Only when the CFP states one; see below                         |
| `deadlines`       | no       | See below. An edition with none shows as "dates not announced"  |
| `tags`            | no       | Extra tags on top of the series tags                            |
| `note`            | no       | Anything a submitter should know                                |
| `program`         | no       | The programme, mostly for events; see [Events](#events)         |
| `changes`         | no       | What changed after the edition was listed; see below            |
| `cancelled`       | no       | `true` if the edition was called off                            |

### Deadlines

```yaml
deadlines:
  - type: paper
    label: Full paper submission
    date: '2026-10-15 23:59:59'
    timezone: AoE # only if the call for papers says so; see Timezones below
```

- `date` **must be quoted.** Unquoted, YAML reads it as a UTC timestamp and silently ignores the
  timezone. Validation rejects this.
- `timezone` is optional, and leaving it out is itself a statement. See below.
- Use the literal `'TBA'` when a milestone is announced but not yet dated, so the site can show
  that it is still expected.
- `label` is shown to readers, so copy the wording from the call for papers.
- `type` drives the icons, the headline countdown and the sort order. Recommended values:

  `abstract` · `paper` · `notification` · `rebuttal_start` · `rebuttal_end` · `camera_ready` ·
  `early_registration` · `author_registration` · `tutorial_proposal` · `panel_proposal` ·
  `workshop_proposal` · `session_proposal` (invited or special session) · `poster` ·
  `presentation_upload` · `application` · `payment` (both for schools)

  The headline countdown uses the soonest deadline that is something an author has to *submit*, so
  a notification date never hides a paper deadline.

### Keeping entries fresh

`verified:` is the date someone last opened the conference's own call for papers and confirmed
the dates in the entry. It is required on every edition, and a pull request without it fails the
build.

Bump it whenever you re-check, **even when nothing changed** — "these dates were still correct on
this date" is exactly the information a reader needs, and it is the one thing the data cannot show
on its own. Validation warns when an entry is going stale:

| Next deadline        | Re-check within |
| -------------------- | --------------- |
| 60 days away or less | 30 days         |
| further out, or TBA  | 120 days        |

The daily CFP check reads each upcoming edition's pages and flags any that disagree with the
data. Some sites refuse automated readers, or render their dates with JavaScript. Those editions
go on the "CFP check: needs a human" issue, but only once their `verified:` has passed the limit
above, so a hand check followed by a `verified:` bump takes an edition off the issue until it is
due again.

If the same dates are published on another official page the checker *can* read (the
submission system's call page, say), list it under `check_links:` and the daily check covers the
edition again:

```yaml
    check_links:
      - https://easychair.org/cfp/bestconf2027
```

Only add a page that states the current dates. A stale copy raises a false alarm every day.
`check_links:` is never shown on the site, and the automated check may never add or change one.

Editions whose deadlines and event have all passed are exempt. Staleness is a warning, not an
error, so it never blocks an unrelated pull request.

A daily automated check also reads every upcoming edition's official pages. When they disagree
with the data, a bot opens a `CFP check:` pull request that quotes the page for each change.
Review it against the CFP like any other contribution before merging. Pages it cannot read are
listed in the "CFP check: needs a human" issue, and those are a good place to help.

### Recording a change

When you correct or update an edition that is already listed, add an entry under its `changes:`
for each field you changed. The [changelog](https://powersystemdeadlines.org/changelog/)
table and the edition's own page are built from these.

```yaml
changes:
  - date: 2026-10-13
    field: paper
    old: '2026-08-14'
    new: '2026-08-21'
  - date: 2026-10-13
    field: venue
    new: Ergife Palace Hotel Roma
```

- `date` is the day the entry here was edited, not the day the conference announced it.
- `field` is the YAML field that changed (`venue`, `format`, `date`). For a deadline, use its
  `type` (`paper`, `camera_ready`).
- `old` and `new` are the values before and after. Leave `old` out when the value was added, and
  `new` out when it was removed.
- Not needed for a newly added edition, or for a re-check that only bumps `verified:`.

### Timezones

Set `timezone:` **only when the call for papers states one**, in whichever form it uses:

1. An IANA name: `Europe/Amsterdam`, `America/New_York`, `Asia/Shanghai`. Handles daylight saving,
   so prefer it whenever the call names a place.
2. `AoE`, Anywhere on Earth (UTC-12), which many IEEE calls do state outright.
3. An offset: `UTC+2`, `GMT-5`, `UTC+05:30`.
4. An abbreviation: `CET`, `EST`, `JST`. These are read as **fixed** offsets, so `CET` is always
   UTC+1 even in summer. Validation warns and suggests an IANA zone instead.

**If the call does not state a timezone, leave the field out entirely.** The omission is how an
entry records "not stated". The site then reads the time as **UTC+12**, the earliest zone it could
plausibly mean, and shows it as `UTC+12 (assumed)` on the page and in the calendar feed, so the
countdown runs out before the real deadline rather than after it.

Do not write `AoE` for a call that does not say `AoE`. It looks like a harmless default and it is
the opposite: AoE is the latest reading available anywhere on the planet, so it hands a submitter
up to a day and a half that may not exist. Assuming it is what once kept a live countdown on
CIRED's abstract deadline running for fourteen hours after submission had closed.

### Tags

`power-systems` · `power-electronics` · `machines-drives` · `smart-grid` · `microgrids` ·
`protection-automation` · `hvdc-facts` · `distribution` · `transmission` · `energy-markets` ·
`renewables` · `energy-storage` · `ev-transportation` · `power-quality` · `reliability-planning` ·
`computation-optimization` · `cyber-physical-security` · `control`

Each tag has its own calendar feed, so tag accurately rather than exhaustively. Adding a tag means
editing `TAGS` in [`src/lib/taxonomy.ts`](src/lib/taxonomy.ts).

### Societies

`IEEE PES` · `IEEE PELS` · `IEEE IAS` · `IEEE IES` · `IEEE VTS` · `IEEE ComSoc` · `IEEE CSS` ·
`CIGRE` · `CIRED` · `IET` · `EPE` · `ACM` · `PSCC` · `VDE ETG` · `IFAC` · `EUCA` · `AACC` · `Other`

### Countries

`country` is mapped to a region by [`src/lib/regions.ts`](src/lib/regions.ts). If yours is not
listed, add it there in the same pull request (one line), or set `region:` explicitly.

### Cities

The [conference map](https://powersystemdeadlines.org/map) places an edition by
its `city` and `country`, looked up in [`src/lib/places.ts`](src/lib/places.ts). If the city is
new, add one line there with its latitude and longitude (two decimals is plenty);
`npm run validate` reports it otherwise.

## Running it locally

Node 22 or newer.

```sh
npm install
npm run dev        # http://localhost:4321
npm run validate   # schema + cross-file checks
npm test           # timezone and calendar-format tests
npm run build      # full static build, including the .ics feeds
```

Run `npm run validate` before opening a pull request. **Errors** block the build; **warnings** do
not fail CI.

## What CI checks

Every pull request runs `npm run validate`, `npm run check`, `npm test` and `npm run build`. A
schema violation, unknown tag, duplicate `id`, unquoted timestamp or bad timezone fails the build.

## Scope

Conferences and workshops with peer-reviewed submission, anywhere in power and energy systems,
and events where power system researchers meet (see [Events](#events)), with or without a
submission deadline.

Not in scope: trade shows, journal special issues and summer schools.
