import type { CatalogSong, SongGenderLean } from "@/lib/songs/types";

/**
 * Placeholder “male / female / neutral lean” for each row until you plug in
 * real US chart / vocalist / voting metadata on the dataset.
 *
 * Deterministic from artist + title + year so the same row always gets the same lean.
 */
function hash32(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(31, h) + s.charCodeAt(i)!;
  }
  return h >>> 0;
}

export function demoSongLeanForCatalogRow(s: CatalogSong): SongGenderLean {
  const h = hash32(`${s.artist}|${s.title}|${s.year}`) % 100;
  if (h < 14) return "neutral";
  if (h < 57) return "male";
  return "female";
}

export type CatalogSongEnriched = CatalogSong & { songLean: SongGenderLean };

export function enrichCatalogWithDemoLean(
  catalog: Record<string, CatalogSong[]>,
): Record<string, CatalogSongEnriched[]> {
  const out: Record<string, CatalogSongEnriched[]> = {};
  for (const [decade, songs] of Object.entries(catalog)) {
    out[decade] = songs.map((s) => ({
      ...s,
      songLean: demoSongLeanForCatalogRow(s),
    }));
  }
  return out;
}
