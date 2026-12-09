/**
 * The controlled vocabularies used by the conference schema. Adding a value here
 * is what makes it usable in conferences/*.yml. A typo in a pull
 * request fails validation instead of silently creating a one-off category.
 */

export interface TagDefinition {
  /** Slug used in YAML and in URLs, including the per-tag calendar feed. */
  id: string;
  label: string;
  description: string;
  /** Tailwind classes for the badge. Kept literal so the JIT compiler sees them. */
  className: string;
  /** Tinted band for a conference's run on the calendar, in the same hue as the badge. */
  barClass: string;
  /** Solid SVG fill for the conference's marker on the map, in the same hue. */
  markerClass: string;
}

export const TAGS = [
  {
    id: 'power-systems',
    label: 'Power Systems',
    description: 'General power system analysis, operation and planning',
    className: 'bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200',
    barClass: 'bg-sky-500/25 dark:bg-sky-400/25',
    markerClass: 'fill-sky-500 dark:fill-sky-400',
  },
  {
    id: 'power-electronics',
    label: 'Power Electronics',
    description: 'Converters, inverters, drives and semiconductor devices',
    className: 'bg-violet-100 text-violet-900 dark:bg-violet-950 dark:text-violet-200',
    barClass: 'bg-violet-500/25 dark:bg-violet-400/25',
    markerClass: 'fill-violet-500 dark:fill-violet-400',
  },
  {
    id: 'machines-drives',
    label: 'Machines & Drives',
    description: 'Electrical machines, motor drives and actuators',
    className: 'bg-fuchsia-100 text-fuchsia-900 dark:bg-fuchsia-950 dark:text-fuchsia-200',
    barClass: 'bg-fuchsia-500/25 dark:bg-fuchsia-400/25',
    markerClass: 'fill-fuchsia-500 dark:fill-fuchsia-400',
  },
  {
    id: 'smart-grid',
    label: 'Smart Grid',
    description: 'Measurement, communication, automation and demand response',
    className: 'bg-teal-100 text-teal-900 dark:bg-teal-950 dark:text-teal-200',
    barClass: 'bg-teal-500/25 dark:bg-teal-400/25',
    markerClass: 'fill-teal-500 dark:fill-teal-400',
  },
  {
    id: 'microgrids',
    label: 'Microgrids',
    description: 'Islanded and grid-connected microgrids, DC grids',
    className: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200',
    barClass: 'bg-emerald-500/25 dark:bg-emerald-400/25',
    markerClass: 'fill-emerald-500 dark:fill-emerald-400',
  },
  {
    id: 'protection-automation',
    label: 'Protection & Automation',
    description: 'Relaying, fault location, substation automation',
    className: 'bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200',
    barClass: 'bg-red-500/25 dark:bg-red-400/25',
    markerClass: 'fill-red-500 dark:fill-red-400',
  },
  {
    id: 'hvdc-facts',
    label: 'HVDC & FACTS',
    description: 'HVDC transmission, converters and flexible AC transmission',
    className: 'bg-indigo-100 text-indigo-900 dark:bg-indigo-950 dark:text-indigo-200',
    barClass: 'bg-indigo-500/25 dark:bg-indigo-400/25',
    markerClass: 'fill-indigo-500 dark:fill-indigo-400',
  },
  {
    id: 'distribution',
    label: 'Distribution',
    description: 'Distribution networks, LV/MV planning and operation',
    className: 'bg-lime-100 text-lime-900 dark:bg-lime-950 dark:text-lime-200',
    barClass: 'bg-lime-500/25 dark:bg-lime-400/25',
    markerClass: 'fill-lime-500 dark:fill-lime-400',
  },
  {
    id: 'transmission',
    label: 'Transmission',
    description: 'Transmission networks, interconnection and bulk power',
    className: 'bg-cyan-100 text-cyan-900 dark:bg-cyan-950 dark:text-cyan-200',
    barClass: 'bg-cyan-500/25 dark:bg-cyan-400/25',
    markerClass: 'fill-cyan-500 dark:fill-cyan-400',
  },
  {
    id: 'energy-markets',
    label: 'Energy Markets',
    description: 'Electricity markets, pricing, regulation and economics',
    className: 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200',
    barClass: 'bg-amber-500/25 dark:bg-amber-400/25',
    markerClass: 'fill-amber-500 dark:fill-amber-400',
  },
  {
    id: 'renewables',
    label: 'Renewables',
    description: 'Wind, solar PV and renewable integration',
    className: 'bg-green-100 text-green-900 dark:bg-green-950 dark:text-green-200',
    barClass: 'bg-green-500/25 dark:bg-green-400/25',
    markerClass: 'fill-green-500 dark:fill-green-400',
  },
  {
    id: 'energy-storage',
    label: 'Energy Storage',
    description: 'Batteries, hydrogen and storage system integration',
    className: 'bg-orange-100 text-orange-900 dark:bg-orange-950 dark:text-orange-200',
    barClass: 'bg-orange-500/25 dark:bg-orange-400/25',
    markerClass: 'fill-orange-500 dark:fill-orange-400',
  },
  {
    id: 'ev-transportation',
    label: 'EV & Transportation',
    description: 'Electric vehicles, charging infrastructure, electrified transport',
    className: 'bg-yellow-100 text-yellow-900 dark:bg-yellow-950 dark:text-yellow-200',
    barClass: 'bg-yellow-500/25 dark:bg-yellow-400/25',
    markerClass: 'fill-yellow-500 dark:fill-yellow-400',
  },
  {
    id: 'power-quality',
    label: 'Power Quality',
    description: 'Harmonics, flicker, voltage quality and EMC',
    className: 'bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200',
    barClass: 'bg-rose-500/25 dark:bg-rose-400/25',
    markerClass: 'fill-rose-500 dark:fill-rose-400',
  },
  {
    id: 'reliability-planning',
    label: 'Reliability & Planning',
    description: 'Adequacy, risk, asset management and expansion planning',
    className: 'bg-stone-200 text-stone-900 dark:bg-stone-800 dark:text-stone-200',
    barClass: 'bg-stone-500/25 dark:bg-stone-400/25',
    markerClass: 'fill-stone-500 dark:fill-stone-400',
  },
  {
    id: 'computation-optimization',
    label: 'Computation & Optimization',
    description: 'Optimization, simulation, machine learning for power systems',
    className: 'bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-200',
    barClass: 'bg-blue-500/25 dark:bg-blue-400/25',
    markerClass: 'fill-blue-500 dark:fill-blue-400',
  },
  {
    id: 'cyber-physical-security',
    label: 'Cyber-Physical Security',
    description: 'Grid cybersecurity, resilience and cyber-physical systems',
    className: 'bg-slate-200 text-slate-900 dark:bg-slate-800 dark:text-slate-200',
    barClass: 'bg-slate-500/25 dark:bg-slate-400/25',
    markerClass: 'fill-slate-500 dark:fill-slate-400',
  },
  {
    id: 'control',
    label: 'Control',
    description: 'Control theory, stability and dynamics, with power and energy applications',
    className: 'bg-purple-100 text-purple-900 dark:bg-purple-950 dark:text-purple-200',
    barClass: 'bg-purple-500/25 dark:bg-purple-400/25',
    markerClass: 'fill-purple-500 dark:fill-purple-400',
  },
] as const satisfies readonly TagDefinition[];

export type TagId = (typeof TAGS)[number]['id'];

export const TAG_IDS = TAGS.map((tag) => tag.id) as unknown as [TagId, ...TagId[]];

const TAG_BY_ID = new Map<string, TagDefinition>(TAGS.map((tag) => [tag.id, tag]));

export function getTag(id: string): TagDefinition | undefined {
  return TAG_BY_ID.get(id);
}

export function tagLabel(id: string): string {
  return TAG_BY_ID.get(id)?.label ?? id;
}

/**
 * What a series is. A conference runs a call for papers; an event (a research
 * meeting, a PhD day, a workshop) may only have dates and a registration, or a
 * single poster deadline; a school (a summer or winter school) takes
 * applications. Conferences fill the homepage; each other kind gets its own
 * page, ordered by when it takes place.
 *
 * Deliberately not a tag: tags are topic areas, and each one creates a feed.
 *
 * The kind is set by the directory a series file lives in, never by a field in
 * the file: `dir` is that directory, relative to the repository root. Every
 * word and behaviour that differs between kinds lives here, so a page asks
 * `kindInfo()` rather than testing `kind === 'event'`.
 */
export const KINDS = [
  {
    id: 'conference',
    label: 'Conference',
    plural: 'Conferences',
    dir: 'conferences',
    /** The page that lists this kind. */
    listPath: '/',
    backLabel: '← All deadlines',
    datesLabel: 'Conference dates',
    /** What the edition's `link:` is called. */
    linkLabel: 'Call for papers',
    checkedLabel: 'Checked against the CFP',
    /** Shown as a badge on the card; the homepage's own kind needs none. */
    badge: false,
    /** Once no deadline is ahead, the card counts down to the start instead. */
    countsDownToStart: false,
    /**
     * Something to submit is expected: an empty `deadlines:` is a validation
     * warning, and the edition page keeps its key-dates card even when empty.
     */
    expectsDeadlines: true,
  },
  {
    id: 'event',
    label: 'Event',
    plural: 'Events',
    dir: 'events',
    listPath: '/events',
    backLabel: '← All events',
    datesLabel: 'Event dates',
    linkLabel: 'Website',
    checkedLabel: 'Checked against the official site',
    badge: true,
    countsDownToStart: true,
    expectsDeadlines: false,
  },
  {
    id: 'school',
    label: 'School',
    plural: 'Schools',
    dir: 'schools',
    listPath: '/schools',
    backLabel: '← All schools',
    datesLabel: 'School dates',
    linkLabel: 'Website',
    checkedLabel: 'Checked against the official site',
    badge: true,
    countsDownToStart: true,
    expectsDeadlines: true,
  },
] as const;

export type EntryKind = (typeof KINDS)[number]['id'];
export type KindInfo = (typeof KINDS)[number];

export const KIND_IDS = KINDS.map((kind) => kind.id) as unknown as [EntryKind, ...EntryKind[]];

export function kindInfo(kind: EntryKind): KindInfo {
  return KINDS.find((entry) => entry.id === kind)!;
}

export function kindLabel(kind: EntryKind): string {
  return kindInfo(kind).label;
}

/** The directory a series of this kind lives in, e.g. `events`. */
export function kindDir(kind: EntryKind): string {
  return kindInfo(kind).dir;
}

/** Organising bodies. Used for filtering and shown on the conference card. */
export const SOCIETIES = [
  'IEEE PES',
  'IEEE PELS',
  'IEEE IAS',
  'IEEE IES',
  'IEEE VTS',
  'IEEE ComSoc',
  'IEEE CSS',
  'CIGRE',
  'CIRED',
  'IET',
  'EPE',
  'ACM',
  'PSCC',
  'VDE ETG',
  'IFAC',
  'EUCA',
  'AACC',
  'Other',
] as const;

export type Society = (typeof SOCIETIES)[number];

export const SOCIETY_IDS = SOCIETIES as unknown as [Society, ...Society[]];

export const REGIONS = [
  'Europe',
  'North America',
  'Latin America',
  'Asia',
  'Africa',
  'Oceania',
  'Online',
] as const;

export type Region = (typeof REGIONS)[number];

export const REGION_IDS = REGIONS as unknown as [Region, ...Region[]];

/**
 * Recommended `type` values for a deadline entry. Not enforced, since a conference is
 * free to invent one, but these get a nicer icon and sort priority in the UI.
 */
export const DEADLINE_TYPES = [
  'abstract',
  'paper',
  'notification',
  'rebuttal_start',
  'rebuttal_end',
  'camera_ready',
  'early_registration',
  'author_registration',
  'tutorial_proposal',
  'panel_proposal',
  'workshop_proposal',
  'session_proposal',
  'poster',
  'presentation_upload',
  'application',
  'payment',
] as const;

export type DeadlineType = (typeof DEADLINE_TYPES)[number];

export interface DeadlineTypeStyle {
  /** Short name for a legend, as an author would say it. */
  label: string;
  /** Solid dot colour. Literal so the JIT compiler sees it; never interpolated. */
  dotClass: string;
}

/**
 * Colour and wording per deadline type, for the calendar overview.
 *
 * Each kind of submission is told apart, because "paper" and "camera-ready"
 * are different work at different stages. Types that mean the same thing to an
 * author deliberately share a colour and a label: every proposal deadline is
 * "Proposal", and both registration deadlines are "Registration".
 */
export const DEADLINE_TYPE_STYLES: Record<string, DeadlineTypeStyle> = {
  abstract: { label: 'Abstract', dotClass: 'bg-amber-500' },
  paper: { label: 'Paper', dotClass: 'bg-blue-600' },
  camera_ready: { label: 'Camera-ready', dotClass: 'bg-violet-500' },
  presentation_upload: { label: 'Upload', dotClass: 'bg-cyan-500' },
  poster: { label: 'Poster', dotClass: 'bg-pink-500' },
  notification: { label: 'Notification', dotClass: 'bg-emerald-500' },
  // Its own type, not a second `notification`: ICS UIDs number same-typed deadlines in date
  // order, so an earlier second notification would take over the first one's calendar entry.
  session_notification: { label: 'Notification', dotClass: 'bg-emerald-500' },
  rebuttal_start: { label: 'Rebuttal', dotClass: 'bg-teal-500' },
  rebuttal_end: { label: 'Rebuttal', dotClass: 'bg-teal-500' },
  tutorial_proposal: { label: 'Proposal', dotClass: 'bg-fuchsia-500' },
  panel_proposal: { label: 'Proposal', dotClass: 'bg-fuchsia-500' },
  workshop_proposal: { label: 'Proposal', dotClass: 'bg-fuchsia-500' },
  session_proposal: { label: 'Proposal', dotClass: 'bg-fuchsia-500' },
  author_registration: { label: 'Registration', dotClass: 'bg-rose-500' },
  early_registration: { label: 'Registration', dotClass: 'bg-rose-500' },
  // A school's: applying is the submission, and paying is what secures the place.
  application: { label: 'Application', dotClass: 'bg-orange-500' },
  payment: { label: 'Registration', dotClass: 'bg-rose-500' },
};

/**
 * How each kind of programme slot is drawn on the edition page: a solid time
 * block for talks, the accent tint for other sessions, muted grey for breaks.
 * Literal, never interpolated, so the JIT compiler sees every class.
 */
export const PROGRAM_SLOT_STYLES = {
  talk: {
    card: 'border bg-card',
    block: 'bg-primary text-primary-foreground',
    label: 'text-primary',
  },
  session: {
    card: 'border bg-card',
    block: 'bg-accent text-accent-foreground',
    label: 'text-muted-foreground',
  },
  break: {
    card: 'border border-transparent bg-muted',
    block: 'bg-muted-foreground/15 text-muted-foreground',
    label: 'text-muted-foreground',
  },
} as const;

/** `type` is free text in the schema, so this has to answer for anything. */
const UNKNOWN_DEADLINE_TYPE: DeadlineTypeStyle = { label: 'Other', dotClass: 'bg-slate-400' };

export function deadlineTypeStyle(type: string): DeadlineTypeStyle {
  return DEADLINE_TYPE_STYLES[type] ?? UNKNOWN_DEADLINE_TYPE;
}

/**
 * Deadline types that represent something an author must *submit*. Only these
 * drive the headline countdown; a notification date is information, not a task.
 */
export const SUBMISSION_DEADLINE_TYPES = new Set<string>([
  'abstract',
  'paper',
  'poster',
  'camera_ready',
  'tutorial_proposal',
  'panel_proposal',
  'workshop_proposal',
  'session_proposal',
  'presentation_upload',
  'application',
]);
