export type {
  CatalogSong,
  GuestGender,
  SelectedSong,
  SelectedSongSlot,
  SongGenderLean,
  SongPlayTag,
} from "@/lib/songs/types";
export { SONG_PLAY_TAGS } from "@/lib/songs/types";

export {
  getStaticDecadeCatalog,
  listStaticDecadeKeys,
} from "@/lib/songs/catalog/static-decades";

export {
  selectTenFromCatalog,
  type SelectFromCatalogOptions,
} from "@/lib/songs/select-from-catalog";

export {
  getSongsForAge,
  type SongQueryOptions,
  type SongQueryResult,
} from "@/lib/songs/get-songs-for-age";
