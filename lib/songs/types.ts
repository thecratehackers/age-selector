export type CatalogSong = {
  artist: string;
  title: string;
  year: number;
  tag: string;
};

/** Guest profile for US-forward male vs female song lean. */
export type GuestGender = "male" | "female";

/** Placeholder lean per track; replace with real metadata from your sources. */
export type SongGenderLean = "male" | "female" | "neutral";

export type SelectedSongSlot = "core" | "crossover" | "modern";

export const SONG_PLAY_TAGS = ["singalong", "dance", "safe", "risky"] as const;
export type SongPlayTag = (typeof SONG_PLAY_TAGS)[number];

export type SelectedSong = CatalogSong & {
  /** Which guest profile this list was built for. */
  guestGender: GuestGender;
  /** Row lean from catalog enrichment (demo today). */
  songLean: SongGenderLean;
  slot: SelectedSongSlot;
  playTag: SongPlayTag;
};
