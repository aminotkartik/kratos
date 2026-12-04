/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  RECAP MODEL
 *  Derives the shippable recap from the single source of truth in
 *  `kratosWrapped.ts`. Nothing here invents numbers: every card is built from a
 *  value that is actually filled in, and cards whose data is still null simply
 *  never make it into the deck.
 *
 *  Adding a real figure to `teamSupplied` / `pendingTeamData` is enough for it
 *  to appear in the story, the summary and the exported images.
 * ─────────────────────────────────────────────────────────────────────────────
 */
import { photos, type Photo } from "./assets";
import {
  achievements,
  artist,
  deptWar,
  genre,
  identity,
  isFilled,
  pendingTeamData,
  phrase,
  teamSupplied,
  toxic,
  type Metric,
} from "./kratosWrapped";

export type MetricCard = {
  /** the number that counts up; omitted when the metric is not numeric */
  value?: number;
  /** rendered when value is absent (e.g. "ALL") */
  text?: string;
  unit?: string;
  label: string;
  detail?: string;
};

export type Stat = { value: number; label: string; unit?: string };

export type Card = {
  id: string;
  /** frames the eyebrow: "Your year in numbers" */
  kicker: string;
  /** the one hero line — a number for metric cards, a phrase for text cards */
  headline: string;
  /** headline is a metric, so it renders at hero display size */
  numeric?: boolean;
  /** the label that sits under a numeric headline */
  heroLabel?: string;
  /** secondary metrics, rendered as tiles at the foot of the card */
  metrics: MetricCard[];
  /** supporting line under the hero */
  sub?: string;
  /** short status pills */
  pills?: string[];
  artwork: Photo;
  /** duotone | tritone | straight photo */
  treatment: "duo" | "tri" | "photo";
  /** caption text used when sharing to social */
  shareCaption: string;
};

const num = (v: Metric | undefined): number | undefined =>
  typeof v === "number" && Number.isFinite(v) ? v : undefined;

const fmt = (n: number) => n.toLocaleString("en-US");

/* ───────────────────────── cards ───────────────────────── */

function listenerCard(): Card | null {
  const minutes = num(teamSupplied.minutesListened);
  const allNighters = num(teamSupplied.allNighters);
  const hero = minutes ?? allNighters;
  if (hero === undefined) return null;

  return {
    id: "minutes",
    kicker: "Your year in numbers",
    headline: fmt(hero),
    numeric: true,
    heroLabel: minutes ? "minutes listened" : "all-nighters pulled",
    metrics: allNighters && minutes ? [{ value: allNighters, label: "all-nighters pulled" }] : [],
    sub: minutes
      ? `${(minutes / 1440).toFixed(1)} days of playback. The workshop playlist never stopped.`
      : "Sleep was not on the track list this season.",
    pills: [`${identity.teamSize} members`, "Workshop playlists"],
    artwork: photos.carE01,
    treatment: "duo",
    shareCaption: `${fmt(hero)} minutes of Kratos Racing in 2025–26. ${identity.hashtag}`,
  };
}

function workshopCard(): Card | null {
  const hours = num(pendingTeamData.workshopHours);
  const parts = num(pendingTeamData.componentsManufactured);
  const sessions = num(pendingTeamData.testingSessions);
  const hero = hours ?? parts ?? sessions;
  if (hero === undefined) return null;
  const label = hours ? "hours in the workshop" : parts ? "components manufactured" : "testing sessions";

  return {
    id: "workshop",
    kicker: "The workshop never slept",
    headline: fmt(hero),
    numeric: true,
    heroLabel: label,
    metrics: [parts, sessions]
      .filter((v): v is number => v !== undefined && v !== hero)
      .slice(0, 2)
      .map((v, n) => ({ value: v, label: n === 0 && parts ? "components made" : "track sessions" }) as Stat),
    sub: `Ranked ${teamSupplied.workshopSurvivorRanking} of workshop survivors.`,
    pills: ["Structures", "Drivetrain"],
    artwork: photos.car2022,
    treatment: "tri",
    shareCaption: `${fmt(hero)} ${label} this season. ${identity.hashtag}`,
  };
}

function damageCard(): Card | null {
  const cfd = num(teamSupplied.hoursLostToCfdCrashes);
  const late = num(teamSupplied.fbDeadlinesMetAt1159);
  const missed = num(pendingTeamData.deadlinesMissed);
  if (cfd === undefined && late === undefined && missed === undefined) return null;
  const hero = cfd ?? late ?? (missed as number);

  return {
    id: "damage",
    kicker: "The cost of racing",
    headline: fmt(hero),
    numeric: true,
    heroLabel: cfd ? "hours lost to CFD crashes" : "deadlines met at 11:59 PM",
    metrics: [
      ...(late !== undefined && late !== hero ? [{ value: late, label: "deadlines at 11:59" } as Stat] : []),
      ...(missed !== undefined ? [{ value: missed, label: "deadlines missed" } as Stat] : []),
    ].slice(0, 2),
    sub: cfd ? "Residuals: still diverging. Morale: still holding." : "Every submission landed with 60 seconds to spare.",
    pills: ["Solver: emotional"],
    artwork: photos.car2019,
    treatment: "tri",
    shareCaption: `${fmt(hero)} hours of our lives the solver ate. Worth it. ${identity.hashtag}`,
  };
}

function outreachCard(): Card | null {
  const emails = num(teamSupplied.sponsorshipEmailsSent);
  const meetings = num(pendingTeamData.sponsorshipMeetings);
  const laughs = num(teamSupplied.financeLaughingAtSincereRequests);
  if (emails === undefined && meetings === undefined && laughs === undefined) return null;
  const hero = emails ?? meetings ?? (laughs as number);

  return {
    id: "outreach",
    kicker: "The outbox flooded",
    headline: fmt(hero),
    numeric: true,
    heroLabel: emails ? "sponsorship emails sent" : "sponsor meetings held",
    metrics: laughs !== undefined ? [{ value: laughs, label: "finance laughs" }] : [],
    sub: "Enthusiasm: undiminished. Reply rate: classified.",
    pills: ["Hope: still sending"],
    artwork: photos.bplan,
    treatment: "duo",
    shareCaption: `${fmt(hero)} sponsor emails later, we are still asking. ${identity.hashtag}`,
  };
}

function phraseCard(): Card | null {
  if (!isFilled(phrase.text)) return null;
  const plays = num(teamSupplied.mostPlayedPhraseCount);
  return {
    id: "phrase",
    kicker: "Your most played phrase",
    headline: phrase.text.toUpperCase(),
    metrics: plays ? [{ value: plays, label: "times said out loud" }] : [],
    sub: `${phrase.artist} · ${phrase.album}`,
    pills: ["Most streamed", "Explicit (workshop)"],
    artwork: photos.pit,
    treatment: "duo",
    shareCaption: `"${phrase.text}" — said ${plays ? fmt(plays) : "many"} times this year. ${identity.hashtag}`,
  };
}

function genreCard(): Card | null {
  if (!isFilled(genre.name)) return null;
  return {
    id: "genre",
    kicker: "Your top genre",
    headline: genre.name.toUpperCase(),
    metrics: [],
    sub: genre.sub ? `Featuring ${genre.sub.replace(/^feat\.\s*/i, "")}.` : undefined,
    pills: ["Only the workshop understands"],
    artwork: photos.car2024,
    treatment: "tri",
    shareCaption: `My 2026 genre: ${genre.name}. Only the workshop understands. ${identity.hashtag}`,
  };
}

function hourCard(): Card | null {
  const hour = teamSupplied.mostActiveHour;
  if (!isFilled(hour)) return null;
  return {
    id: "hour",
    kicker: "Your most active hour",
    headline: hour.toUpperCase(),
    metrics: [],
    sub: "Because apparently sleep is optional.",
    pills: ["Peak output", "Zero witnesses"],
    artwork: photos.car2018,
    treatment: "duo",
    shareCaption: `Most active at ${hour}. The workshop lights were still on. ${identity.hashtag}`,
  };
}

function artistCard(): Card | null {
  if (!isFilled(artist.name)) return null;
  return {
    id: "artist",
    kicker: "Your top artist",
    headline: artist.name.toUpperCase(),
    metrics: [],
    sub: artist.featuring ? `Featuring ${artist.featuring} · ${artist.tracks[0] ?? ""}` : artist.tracks[0],
    pills: ["Verified", artist.genre ?? "Workshop core"],
    artwork: photos.stage,
    treatment: "duo",
    shareCaption: `Top artist 2026: ${artist.name}. ${identity.hashtag}`,
  };
}

function blameCard(): Card | null {
  const times = num(teamSupplied.mechanicalBlamingElectrical);
  if (times === undefined) return null;
  return {
    id: "blame",
    kicker: "The departmental war",
    headline: fmt(times),
    numeric: true,
    heroLabel: "times mechanical blamed electrical",
    metrics: [],
    sub: deptWar.line,
    pills: [deptWar.left.name, deptWar.right.name],
    artwork: photos.car2023,
    treatment: "tri",
    shareCaption: `${deptWar.left.name} × ${deptWar.right.name}: ${fmt(times)} blames logged. ${identity.hashtag}`,
  };
}

function toxicCard(): Card | null {
  if (!isFilled(toxic.a) || !isFilled(toxic.b)) return null;
  return {
    id: "toxic",
    kicker: "Your most toxic relationship",
    headline: `${toxic.a} × ${toxic.b}`,
    metrics: [],
    sub: toxic.status,
    pills: toxic.others.slice(0, 2),
    artwork: photos.car2017,
    treatment: "duo",
    shareCaption: `${toxic.a} × ${toxic.b}. Still together though. ${identity.hashtag}`,
  };
}

function championshipCard(): Card | null {
  const fb = achievements.fb2025;
  if (!fb) return null;
  return {
    id: "champions",
    kicker: `Champions of ${fb.event.toLowerCase()}`,
    headline: fb.headline,
    metrics: fb.wins.slice(0, 2).map((w) => ({ text: w.place, label: w.event.toLowerCase() })),
    sub: `${fb.venue}. Plus ${fb.dynamics.toLowerCase()}.`,
    pills: [...fb.special, `${achievements.nationalChampionships.value} national titles`],
    artwork: photos.trophy,
    treatment: "photo",
    shareCaption: `${fb.headline} — ${fb.event}. ${identity.hashtag}`,
  };
}

/** Every card that has real data behind it, in story order. */
export function buildCards(): Card[] {
  return [
    listenerCard(),
    workshopCard(),
    damageCard(),
    outreachCard(),
    phraseCard(),
    genreCard(),
    hourCard(),
    artistCard(),
    blameCard(),
    toxicCard(),
    championshipCard(),
  ].filter((c): c is Card => c !== null);
}

/** Secondary numbers shown on the closing "year in review" screen. */
export function summaryStats(): Stat[] {
  const pool: Array<[number | undefined, string, string?]> = [
    [num(teamSupplied.allNighters), "all-nighters"],
    [num(teamSupplied.hoursLostToCfdCrashes), "hours lost to CFD", "HRS"],
    [num(teamSupplied.fbDeadlinesMetAt1159), "deadlines at 11:59"],
    [num(teamSupplied.sponsorshipEmailsSent), "sponsor emails"],
    [num(teamSupplied.mechanicalBlamingElectrical), "blames traded"],
    [num(pendingTeamData.workshopHours), "workshop hours", "HRS"],
    [num(pendingTeamData.componentsManufactured), "components made"],
    [num(pendingTeamData.testingSessions), "track sessions"],
  ];
  return pool
    .filter((p): p is [number, string, string?] => p[0] !== undefined)
    .map(([value, label, unit]) => ({ value, label, unit }));
}

export const closing = {
  kicker: "That was your 2025–26",
  lines: ["All the chaos.", "All the sacrifices.", "All worth it."],
  team: identity.team,
  hashtag: identity.hashtag,
  cta: "Share your recap",
};

export const identityBlock = identity;
