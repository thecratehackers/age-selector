import { REFERENCE_YEAR } from "@/lib/mock-songs";
import {
  enrichCatalogWithDemoLean,
  type CatalogSongEnriched,
} from "@/lib/songs/catalog/enrich-guest-lean";
import { getStaticDecadeCatalog } from "@/lib/songs/catalog/static-decades";
import type {
  CatalogSong,
  GuestGender,
  SelectedSong,
  SongPlayTag,
} from "@/lib/songs/types";
import { SONG_PLAY_TAGS } from "@/lib/songs/types";
import { targetErasForAgeRange, type AgeRangeInput } from "@/lib/target-eras";

function randomPlayTag(random: () => number): SongPlayTag {
  return SONG_PLAY_TAGS[Math.floor(random() * SONG_PLAY_TAGS.length)]!;
}

const CORE_COUNT = 7;
const CROSSOVER_COUNT = 2;
const MODERN_COUNT = 1;

function songKey(s: CatalogSong): string {
  return `${s.artist}\u0000${s.title}\u0000${s.year}`;
}

function shuffleInPlace<T>(arr: T[], random: () => number): void {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const t = arr[i]!;
    arr[i] = arr[j]!;
    arr[j] = t;
  }
}

function takeRandomUnique(
  pool: CatalogSongEnriched[],
  count: number,
  used: Set<string>,
  random: () => number,
): CatalogSongEnriched[] {
  const candidates = pool.filter((s) => !used.has(songKey(s)));
  shuffleInPlace(candidates, random);
  const out = candidates.slice(0, count);
  for (const s of out) {
    used.add(songKey(s));
  }
  return out;
}

/** Prefer tracks whose demo lean matches the guest (or neutral); backfill if needed. */
function takeRandomUniqueGenderFirst(
  pool: CatalogSongEnriched[],
  count: number,
  used: Set<string>,
  random: () => number,
  guestGender: GuestGender,
): CatalogSongEnriched[] {
  const preferred = pool.filter(
    (s) =>
      !used.has(songKey(s)) &&
      (s.songLean === guestGender || s.songLean === "neutral"),
  );
  let picks = takeRandomUnique(preferred, count, used, random);
  if (picks.length < count) {
    const rest = pool.filter((s) => !used.has(songKey(s)));
    picks = [...picks, ...takeRandomUnique(rest, count - picks.length, used, random)];
  }
  return picks;
}

function flattenDecades(
  catalog: Record<string, CatalogSongEnriched[]>,
  decades: string[],
): CatalogSongEnriched[] {
  const out: CatalogSongEnriched[] = [];
  for (const d of decades) {
    const rows = catalog[d];
    if (rows?.length) out.push(...rows);
  }
  return out;
}

export type SelectFromCatalogOptions = {
  referenceYear?: number;
  random?: () => number;
  eras?: string[];
  /** Override catalog (merged charts + static, tests, etc.). Defaults to static JSON. */
  catalog?: Record<string, CatalogSong[]>;
  /** US guest profile: bias picks toward male- or female-lean rows (demo metadata). */
  guestGender?: GuestGender;
};

/**
 * Picks 10 unique songs from a decade-keyed catalog for an age range:
 * - 7 from core imprint decades
 * - 2 crossover from other decades (prefers not reserving 2020s for modern)
 * - 1 modern from 2020s
 *
 * Rows are enriched with placeholder `songLean` for male / female / neutral bias.
 */
export function selectTenFromCatalog(
  range: AgeRangeInput,
  options?: SelectFromCatalogOptions,
): SelectedSong[] {
  const random = options?.random ?? Math.random;
  const referenceYear = options?.referenceYear ?? REFERENCE_YEAR;
  const guestGender: GuestGender = options?.guestGender ?? "male";

  const rawCatalog =
    options?.catalog ?? (getStaticDecadeCatalog() as Record<string, CatalogSong[]>);
  const catalog = enrichCatalogWithDemoLean(rawCatalog);

  const catalogDecades = Object.keys(catalog);

  let coreDecades = (
    options?.eras ?? targetErasForAgeRange(range, { referenceYear })
  ).filter((d) => Boolean(catalog[d]?.length));
  if (coreDecades.length === 0) {
    coreDecades = ["2020s"];
  }

  const corePool = flattenDecades(catalog, coreDecades);

  let crossoverDecades = catalogDecades.filter(
    (d) => !coreDecades.includes(d) && d !== "2020s",
  );
  if (crossoverDecades.length === 0) {
    crossoverDecades = catalogDecades.filter((d) => !coreDecades.includes(d));
  }

  const crossoverPool = flattenDecades(catalog, crossoverDecades);
  const modernPool = catalog["2020s"] ?? [];

  const used = new Set<string>();

  let corePicks = takeRandomUniqueGenderFirst(
    corePool,
    CORE_COUNT,
    used,
    random,
    guestGender,
  );
  if (corePicks.length < CORE_COUNT) {
    const fillerPool = catalogDecades.flatMap((d) => catalog[d] ?? []);
    corePicks = [
      ...corePicks,
      ...takeRandomUniqueGenderFirst(
        fillerPool,
        CORE_COUNT - corePicks.length,
        used,
        random,
        guestGender,
      ),
    ];
  }

  let crossoverPicks = takeRandomUniqueGenderFirst(
    crossoverPool,
    CROSSOVER_COUNT,
    used,
    random,
    guestGender,
  );
  if (crossoverPicks.length < CROSSOVER_COUNT) {
    const fillerPool = catalogDecades.flatMap((d) => catalog[d] ?? []);
    crossoverPicks = [
      ...crossoverPicks,
      ...takeRandomUniqueGenderFirst(
        fillerPool,
        CROSSOVER_COUNT - crossoverPicks.length,
        used,
        random,
        guestGender,
      ),
    ];
  }

  let modernPicks = takeRandomUniqueGenderFirst(
    modernPool,
    MODERN_COUNT,
    used,
    random,
    guestGender,
  );
  if (modernPicks.length < MODERN_COUNT) {
    const fillerPool = catalogDecades.flatMap((d) => catalog[d] ?? []);
    modernPicks = [
      ...modernPicks,
      ...takeRandomUniqueGenderFirst(
        fillerPool,
        MODERN_COUNT - modernPicks.length,
        used,
        random,
        guestGender,
      ),
    ];
  }

  const tagged: SelectedSong[] = [
    ...corePicks.map((s) => ({
      ...s,
      guestGender,
      songLean: s.songLean,
      slot: "core" as const,
      playTag: randomPlayTag(random),
    })),
    ...crossoverPicks.map((s) => ({
      ...s,
      guestGender,
      songLean: s.songLean,
      slot: "crossover" as const,
      playTag: randomPlayTag(random),
    })),
    ...modernPicks.map((s) => ({
      ...s,
      guestGender,
      songLean: s.songLean,
      slot: "modern" as const,
      playTag: randomPlayTag(random),
    })),
  ];

  shuffleInPlace(tagged, random);
  return tagged;
}
