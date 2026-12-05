/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  KRATOS RACING WRAPPED 2025–26 — SINGLE SOURCE OF TRUTH
 *  Edit this file to change anything shown in the experience.
 *
 *  RULES
 *  • `verified` blocks come from the team's official channels (see `source`).
 *  • `teamSupplied` figures are DRAFT numbers from the team brief — not public
 *    statistics. They are preserved exactly and are meant to be edited.
 *  • `null` = "not provided yet". Scenes hide the metric or show non-numeric
 *    humorous copy. NEVER fill these with random numbers.
 * ─────────────────────────────────────────────────────────────────────────────
 */
import { photos, type Photo } from "./assets";

export type Metric = number | string | null;
export const isFilled = (v: Metric | undefined): v is number | string =>
  v !== null && v !== undefined && v !== "";

/* ───────────────────────── identity ───────────────────────── */
export const identity = {
  team: "TEAM KRATOS RACING",
  teamShort: "KRATOS RACING",
  fullName: "Team Kratos Racing Electric — PCCOE Pune",
  wrappedLabel: "2025–26",
  wrappedTitle: "YOUR 2025–26 WRAPPED.",
  hashtag: "#TOGETHER WE RISE.",
  teamSize: 40, // PCCOE Annual Magazine 2025–26: 40 undergraduate students
  teamSizeSource: "PCCOE Annual Magazine 2025–26",
  foundedYear: 2014,
  tagline: "One year. One machine. Forty minds. Countless sleepless nights.",
};

/* ───────────────────── team-supplied draft stats ───────────────────── */
export const teamSupplied = {
  /**
   * Total listening time on the workshop playlists. Drives the hero card.
   * Set to a real figure (e.g. 128406) and the minutes card appears with its
   * all-nighters tile. Left null in the repo: this file never carries invented
   * numbers, so until the team supplies it the hero falls back to all-nighters.
   */
  minutesListened: null as Metric,
  allNighters: 46,
  fbDeadlinesMetAt1159: 18,
  hoursLostToCfdCrashes: 348,
  classesAttended: "100^1/2", // rendered as 100 with a ½ exponent (√100 😉)
  assignmentsSubmittedLate: "ALL",
  mechanicalBlamingElectrical: 37,
  sponsorshipEmailsSent: 5438,
  financeLaughingAtSincereRequests: 173,
  mostPlayedPhraseCount: 847,
  mostActiveHour: "1:47 AM",
  topGenre: "Manufacturing Panic",
  topArtist: "The Sander",
  featuredArtist: "The Structures",
  topPersonality: "Professionally sleep deprived",
  workshopSurvivorRanking: "Top 0.1%",
};

/* ───────── extra fields — EMPTY until real team data arrives ───────── */
export const pendingTeamData: Record<string, Metric> = {
  hoursSpentInPit: null,
  deadlinesMissed: null,
  classesBunked: null,
  professorsOffended: null,
  testingSessions: null,
  simulationCrashes: null,
  componentsManufactured: null,
  raceDays: null,
  sponsorshipMeetings: null,
  workshopHours: null,
};

/** Humorous NON-numeric copy shown while a value is still null. */
export const missingCopy = {
  deadlinesMissed: "COUNTER OVERFLOWED",
  classesBunked: "LEGAL SAID DON'T",
  professorsOffended: "LIST TOO LONG TO RENDER",
};

/* ───────────────────────── scene 02: numbers ───────────────────────── */
export type StatSlide = {
  id: string;
  value: number;
  label: string;
  /** small telemetry channel name */
  channel: string;
  unit?: string;
  quip?: string;
};

const baseStats: StatSlide[] = [
  { id: "nights", value: teamSupplied.allNighters, label: "ALL-NIGHTERS PULLED.", channel: "CH.01 // NIGHT_SHIFTS", quip: "Sleep: not found." },
  { id: "cfd", value: teamSupplied.hoursLostToCfdCrashes, label: "HOURS LOST TO CFD CRASHES.", channel: "CH.02 // SOLVER_DIVERGED", unit: "HRS", quip: "Residuals: emotional." },
  { id: "deadlines", value: teamSupplied.fbDeadlinesMetAt1159, label: "FB DEADLINES MET AT 11:59 PM.", channel: "CH.03 // LAST_MINUTE_OK", quip: "At 11:59. Never 11:58." },
  { id: "emails", value: teamSupplied.sponsorshipEmailsSent, label: "SPONSORSHIP EMAILS SENT.", channel: "CH.04 // OUTBOX_FLOODED", quip: "Hope: still sending." },
];

/** Optional extras — only appear in the reveal once a real value is entered. */
const optionalStats: Array<{ key: string; label: string; channel: string; unit?: string }> = [
  { key: "workshopHours", label: "HOURS IN THE WORKSHOP.", channel: "CH.05 // WORKSHOP_UPTIME", unit: "HRS" },
  { key: "componentsManufactured", label: "COMPONENTS MANUFACTURED.", channel: "CH.06 // PARTS_OUT" },
  { key: "simulationCrashes", label: "SIMULATION CRASHES.", channel: "CH.07 // SIM_FAULTS" },
  { key: "testingSessions", label: "TESTING SESSIONS.", channel: "CH.08 // TEST_RUNS" },
  { key: "raceDays", label: "RACE DAYS.", channel: "CH.09 // RACE_DAYS" },
  { key: "sponsorshipMeetings", label: "SPONSORSHIP MEETINGS.", channel: "CH.10 // MEETINGS" },
  { key: "hoursSpentInPit", label: "HOURS SPENT IN THE PIT.", channel: "CH.11 // PIT_TIME", unit: "HRS" },
];

export const statSlides: StatSlide[] = [
  ...baseStats,
  ...optionalStats
    .filter((o) => typeof pendingTeamData[o.key] === "number")
    .slice(0, 2)
    .map((o) => ({
      id: o.key,
      value: pendingTeamData[o.key] as number,
      label: o.label,
      channel: o.channel,
      unit: o.unit,
    })),
];

/* ───────────────────────── scene 03: workshop ───────────────────────── */

/**
 * The opening montage runs on its own clock so the chapter length and the cue
 * schedule follow the cuts instead of being hand-tuned. `cut` is the hold per
 * frame, in seconds, and it stays fast on purpose: the six frames are meant to
 * strobe past (01 → 06) like a contact sheet, not to hold. Slowing the count of
 * the numbers down is done in <Counter>, not here.
 */
export const workshopMontage = {
  start: 0.15,
  cut: 0.374,
  frames: 6,
  /** seconds the copy + counter beat needs after the last frame lands:
      headline in at +0.05, counter at +1.5 → +2.5, badge at +2.15, then a beat
      to read it before the reel cuts (≈ the 5.3s this chapter always ran) */
  outro: 2.9,
};
export const workshopHoldAt = workshopMontage.start + workshopMontage.frames * workshopMontage.cut;

export const workshop = {
  headline: ["YOU DIDN'T BUILD A CAR.", "YOU BUILT A LIFESTYLE."],
  allNighters: teamSupplied.allNighters,
  survivorBadge: `${teamSupplied.workshopSurvivorRanking} OF WORKSHOP SURVIVORS`,
  montage: workshopMontage,
  /**
   * Drop genuine workshop / fabrication / late-night photographs in here
   * (import them in assets.ts). When present they are cut into the montage
   * first. Until then, the reel uses authentic Kratos car & track frames.
   */
  workshopPhotos: [] as Photo[],
  reel: [
    { tag: "STRUCTURES", note: "CHASSIS // CFRP", photo: photos.car2022 },
    { tag: "DRIVETRAIN", note: "TORQUE // DELIVERED", photo: photos.car2023 },
    { tag: "ELECTRONICS", note: "HV // LV // PANIC", photo: photos.car2024 },
    { tag: "VEHICLE DYNAMICS", note: "SUSPENSION // STEERING", photo: photos.car2018 },
    { tag: "AERODYNAMICS", note: "DOWNFORCE // HOPES", photo: photos.carE01 },
    { tag: "TESTING", note: "ROLLOUT // REPEAT", photo: photos.car2017 },
  ],
};

/* ───────────────────────── scene 04: academics ───────────────────────── */
export const academics = {
  kicker: "ACADEMIC DAMAGE REPORT",
  headline: ["THE CAR PASSED INSPECTION.", "YOUR ATTENDANCE DIDN'T."],
  rows: [
    { id: "attended", label: "CLASSES ATTENDED", value: teamSupplied.classesAttended as Metric, fallback: "", level: 0.1, tone: "ok" },
    { id: "late", label: "ASSIGNMENTS SUBMITTED LATE", value: teamSupplied.assignmentsSubmittedLate as Metric, fallback: "", level: 1, tone: "bad" },
    { id: "missed", label: "DEADLINES MISSED", value: pendingTeamData.deadlinesMissed, fallback: missingCopy.deadlinesMissed, level: 0.96, tone: "bad" },
    { id: "bunked", label: "CLASSES BUNKED", value: pendingTeamData.classesBunked, fallback: missingCopy.classesBunked, level: 0.9, tone: "bad" },
    { id: "offended", label: "PROFESSORS OFFENDED", value: pendingTeamData.professorsOffended, fallback: missingCopy.professorsOffended, level: 0.99, tone: "bad" },
  ],
};

/* ───────────────────────── scene 05: phrase ───────────────────────── */
export const phrase = {
  kicker: "YOUR MOST STREAMED PHRASE.",
  text: "Will be reporting late due to personal reasons.",
  artist: "Every Single Team Member",
  album: "Workshop Alibis, Vol. 2025–26",
  plays: teamSupplied.mostPlayedPhraseCount,
  playsLabel: "PLAYED APPROXIMATELY",
};

/* ───────────────────────── scene 06: dept war ───────────────────────── */
export const deptWar = {
  left: { name: "MECHANICAL", sub: "STRUCTURES · DRIVETRAIN · VEHICLE DYNAMICS" },
  right: { name: "ELECTRICAL", sub: "ELECTRONICS · HV · LV" },
  times: teamSupplied.mechanicalBlamingElectrical,
  line: "THE BLAME GAME NEVER ENDS.",
  /** Department names follow the official Team 2025-26 roster. */
  matchups: [
    { a: "STRUCTURES", b: "AERODYNAMICS", joke: "Same department. Different universe.", style: "hazard" },
    { a: "DRIVETRAIN", b: "RELIABILITY", joke: "Torque is nothing without 'it works'.", style: "carbon" },
    { a: "ELECTRONICS", b: "EVERYONE", joke: "It's always the wiring. Until it isn't.", style: "circuit" },
    { a: "MANAGEMENT", b: "FINANCE", joke: "Budgets were discussed. Loudly.", style: "blueprint" },
  ],
};

/* ───────────────────────── scene 07: genre ───────────────────────── */
export const genre = {
  kicker: "YOUR TOP GENRE.",
  name: teamSupplied.topGenre,
  sub: "feat. last-minute engineering",
  chart: ["Manufacturing Panic", "Last-Minute Engineering", "CFD Crashcore", "Deadline Metal", "Torque & Tears"],
};

/* ───────────────────────── scene 08: hour ───────────────────────── */
export const activeHour = {
  time: teamSupplied.mostActiveHour,
  kicker: "YOUR MOST ACTIVE HOUR.",
  line: "Because apparently sleep is optional.",
};

/* ───────────────────────── scene 09: relationship ───────────────────────── */
export const toxic = {
  kicker: "YOUR MOST TOXIC RELATIONSHIP.",
  a: "POWERTRAIN",
  b: "RELIABILITY",
  status: "IT'S COMPLICATED.",
  others: [
    "MECHANICAL × ELECTRICAL",
    "DESIGN × MANUFACTURING",
    "DEADLINES × REALITY",
    `FINANCE × SPONSORSHIP REQUESTS`,
  ],
  financeLaughs: teamSupplied.financeLaughingAtSincereRequests,
  financeLine: "times Finance laughed at a sincere request",
};

/* ───────────────────────── scene 10: artist ───────────────────────── */
export const artist = {
  kicker: "YOUR TOP ARTIST.",
  name: teamSupplied.topArtist,
  featuring: teamSupplied.featuredArtist,
  genre: teamSupplied.topGenre,
  tracks: ["Orbital Overtime (Extended Mix)", "Grit 80 — Grit 120 — Grit 240", "Carbon Dust Lullaby"],
};

/* ───────────────────────── scene 11: championship ───────────────────────── */
/** Every item is tied to its own season — never merge years. */
export const achievements = {
  fb2025: {
    event: "FORMULA BHARAT 2025",
    venue: "Kari Motor Speedway, Coimbatore",
    headline: "OVERALL CHAMPIONS",
    dynamics: "OVERALL DYNAMICS WINNER",
    wins: ["ENDURANCE", "EFFICIENCY", "AUTOCROSS", "SKIDPAD"].map((e) => ({ event: e, place: "P1" })),
    second: { event: "COST & MANUFACTURING", place: "P2" },
    special: ["BEST DRIVER", "CLEANEST PIT"],
    source: "Team Kratos official achievements page · PCCOE records",
  },
  nationalChampionships: { value: 7, label: "NATIONAL CHAMPIONS", source: "Official website / @kratos_team (Mar 2025)" },
  fsg2023: { rank: 7, label: "WORLD RANK", event: "FORMULA STUDENT GERMANY 2023 (ELECTRIC)", source: "Official achievements page" },
  fb2026: { event: "FORMULA BHARAT 2026", result: "BUSINESS PLAN PRESENTATION · P3", chapter: "THE NEXT CHAPTER" },
  lines: ["ALL THE CHAOS.", "ALL THE SACRIFICES.", "ALL WORTH IT."],
};

/* ───────────────────────── scene 12: finale ───────────────────────── */
export const finale = {
  lines: ["PROFESSIONALLY SLEEP DEPRIVED.", "PERMANENTLY RACE OBSESSED.", "BUILT DIFFERENT."],
  team: "TEAM KRATOS RACING.",
  hashtag: "#TOGETHER WE RISE.",
  wrapped: "2025–26 WRAPPED.",
  sign: "SEE YOU AT THE NEXT REDLINE.",
};

/* ───────────────────────── intro ───────────────────────── */
export const intro = {
  title: ["KRATOS", "RACING"],
  sub: identity.wrappedTitle,
  tagline: identity.tagline,
  cta: "START THE EXPERIENCE",
  hook: "YOUR YEAR WAS NOT BUILT FOR SLEEP.",
};

/* ───────────────────────── timeline ───────────────────────── */
export type ChapterId =
  | "ignition" | "numbers" | "workshop" | "phrase" | "deptwar"
  | "genre" | "hour" | "toxic" | "artist"
  /* in the type, out of the sequence: their scene modules and data stay */
  | "academics" | "champions" | "finale";

export type ChapterMeta = { id: ChapterId; label: string; ms: number; tx: "wipe" | "zoom" | "glitch" | "flash" | "slice" };

/** Durations in ms — total ≈ 64 s. Adjust freely; everything keys off these. */
export const chapters: ChapterMeta[] = [
  { id: "ignition", label: "THE IGNITION", ms: 5600, tx: "flash" },
  { id: "numbers", label: "THE YEAR IN NUMBERS", ms: 5200, tx: "glitch" },
  /* the montage holds each of its six frames for 3.74s, so this chapter owns the
     time the images need; it is derived from the montage, not hand-tuned */
  { id: "workshop", label: "THE WORKSHOP NEVER SLEPT", ms: Math.round((workshopHoldAt + workshopMontage.outro) * 1000), tx: "slice" },
  { id: "phrase", label: "MOST PLAYED PHRASE", ms: 6400, tx: "zoom" },
  { id: "deptwar", label: "THE DEPARTMENTAL WAR", ms: 5600, tx: "slice" },
  { id: "genre", label: "TOP GENRE", ms: 4000, tx: "glitch" },
  { id: "hour", label: "MOST ACTIVE HOUR", ms: 4600, tx: "flash" },
  { id: "toxic", label: "MOST TOXIC RELATIONSHIP", ms: 4200, tx: "wipe" },
  { id: "artist", label: "TOP ARTIST", ms: 4000, tx: "zoom" },
  /* the academics report, the championship reveal and the closing frame were
     removed from the reel; their ids stay in ChapterId so the data, share cards
     and scene modules below remain intact and the sequence can be extended
     again later */
];

export const totalMs = chapters.reduce((a, c) => a + c.ms, 0);

export const chapterStartMs = chapters.map((_, i) => chapters.slice(0, i).reduce((a, c) => a + c.ms, 0));
