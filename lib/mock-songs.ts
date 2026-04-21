export const REFERENCE_YEAR = 2026;

const MOCK_TRACKS = [
  { title: "Neon Echoes", artist: "Velvet Static", tag: "Synthwave" },
  { title: "Basement Bloom", artist: "Paper Moons", tag: "Indie" },
  { title: "Satellite Summer", artist: "Low Orbit Choir", tag: "Dream pop" },
  { title: "Quiet Thunder", artist: "Harbor Lights", tag: "Folk" },
  { title: "Golden Hour Drift", artist: "Slow Bloom", tag: "Chill" },
  { title: "Chrome Hymnal", artist: "Nightshift Saints", tag: "Alt rock" },
  { title: "Velvet Circuit", artist: "Mono Bloom", tag: "Electronic" },
  { title: "Paper Planes", artist: "The Westbound", tag: "Americana" },
  { title: "Crystal Static", artist: "Halo Runners", tag: "Pop" },
  { title: "Midnight Census", artist: "Cold Atlas", tag: "Post-punk" },
  { title: "Soft Alarm", artist: "Glass Fiction", tag: "RnB" },
  { title: "Parallel Hearts", artist: "North Echo", tag: "Shoegaze" },
] as const;

export type MockSong = {
  title: string;
  artist: string;
  birthYear: number;
  /** Display year in parentheses (mock chart / release year). */
  year: number;
  tag: string;
};

export function getMockSongsForAge(age: number): MockSong[] {
  const birthYear = REFERENCE_YEAR - age;
  const offset =
    ((birthYear % MOCK_TRACKS.length) + MOCK_TRACKS.length) %
    MOCK_TRACKS.length;

  const rotated = [
    ...MOCK_TRACKS.slice(offset),
    ...MOCK_TRACKS.slice(0, offset),
  ];

  const picked = rotated.slice(0, 10);

  return picked.map((track, index) => {
    const spread = 14 + ((index * 3 + (birthYear % 5)) % 18);
    const year = birthYear + spread;

    return {
      title: track.title,
      artist: track.artist,
      birthYear,
      year,
      tag: track.tag,
    };
  });
}
