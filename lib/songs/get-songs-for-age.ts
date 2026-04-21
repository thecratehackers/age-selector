import type { AgeRangeOption } from "@/lib/age-ranges";
import type { CatalogSong, GuestGender, SelectedSong } from "@/lib/songs/types";
import { selectTenFromCatalog } from "@/lib/songs/select-from-catalog";
import { targetErasForAgeRange } from "@/lib/target-eras";

export type SongQueryResult = {
  songs: SelectedSong[];
  /** Imprint decades used for core picks (same as UI “target eras”). */
  targetEras: string[];
  guestGender: GuestGender;
};

/**
 * Future-facing hook: resolve songs for an age bracket.
 *
 * Today: imprint decades → static decade catalog (`data/songs-by-decade.json`)
 * with 7 core / 2 crossover / 1 modern + play tags.
 *
 * Later you can plug in:
 * - DJ voting data (rank / filter before `selectTenFromCatalog` or replace entirely)
 * - Chart positions (merge into `catalog` or a custom selector)
 * - Familiarity scoring (sort weights, `signal` for cancel, remote fetch)
 */
export type SongQueryOptions = {
  signal?: AbortSignal;
  referenceYear?: number;
  random?: () => number;
  /** Supply a merged or remote-backed catalog; defaults to static decades. */
  catalog?: Record<string, CatalogSong[]>;
  /** US guest profile for male vs female song lean (demo catalog metadata). */
  guestGender?: GuestGender;
};

export async function getSongsForAge(
  ageRange: AgeRangeOption,
  options?: SongQueryOptions,
): Promise<SongQueryResult> {
  if (options?.signal?.aborted) {
    throw new DOMException("Aborted", "AbortError");
  }

  const targetEras = targetErasForAgeRange(ageRange, {
    referenceYear: options?.referenceYear,
  });

  const guestGender: GuestGender = options?.guestGender ?? "male";

  const songs = selectTenFromCatalog(ageRange, {
    eras: targetEras,
    referenceYear: options?.referenceYear,
    random: options?.random,
    catalog: options?.catalog,
    guestGender,
  });

  return { songs, targetEras, guestGender };
}
