import type { CatalogSong } from "@/lib/songs/types";

import raw from "@/data/songs-by-decade.json";

/** Default decade → songs bundle. Add merge loaders here as the dataset grows. */

let cache: Record<string, CatalogSong[]> | null = null;

export function getStaticDecadeCatalog(): Record<string, CatalogSong[]> {
  if (!cache) {
    cache = raw as unknown as Record<string, CatalogSong[]>;
  }
  return cache;
}

/** Keys present in the static JSON (useful when wiring new decades). */
export function listStaticDecadeKeys(): string[] {
  return Object.keys(getStaticDecadeCatalog());
}
