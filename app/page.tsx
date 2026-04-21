"use client";

import { useCallback, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  AGE_RANGE_OPTIONS,
  findAgeRangeById,
  type AgeRangeOption,
} from "@/lib/age-ranges";
import { REFERENCE_YEAR } from "@/lib/mock-songs";
import {
  getSongsForAge,
  SONG_PLAY_TAGS,
  type GuestGender,
  type SelectedSong,
} from "@/lib/songs";
import { imprintYearsForAge } from "@/lib/target-eras";

const FETCH_DELAY_MS = 500;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

const GUEST_OPTIONS: { id: GuestGender; label: string }[] = [
  { id: "male", label: "Male" },
  { id: "female", label: "Female" },
];

export default function Home() {
  const [guestGender, setGuestGender] = useState<GuestGender>("male");
  const [selectedRangeId, setSelectedRangeId] = useState<string | null>(null);
  const [submittedRange, setSubmittedRange] = useState<AgeRangeOption | null>(
    null,
  );
  const [submittedSongs, setSubmittedSongs] = useState<SelectedSong[]>([]);
  const [targetEras, setTargetEras] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [copyLabel, setCopyLabel] = useState<"Copy List" | "Copied!" | "Copy failed">(
    "Copy List",
  );

  const handleGetSongs = useCallback(async () => {
    const range = selectedRangeId
      ? findAgeRangeById(selectedRangeId)
      : undefined;
    if (!range) return;

    setIsLoading(true);
    setCopyLabel("Copy List");
    try {
      await delay(FETCH_DELAY_MS);

      const { songs, targetEras } = await getSongsForAge(range, {
        guestGender,
      });

      setSubmittedRange(range);
      setTargetEras(targetEras);
      setSubmittedSongs(songs);
    } finally {
      setIsLoading(false);
    }
  }, [guestGender, selectedRangeId]);

  const handleCopyList = useCallback(async () => {
    if (submittedSongs.length === 0) return;
    const text = submittedSongs
      .map((s) => `${s.artist} - ${s.title}`)
      .join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopyLabel("Copied!");
    } catch {
      setCopyLabel("Copy failed");
    }
    setTimeout(() => {
      setCopyLabel("Copy List");
    }, 2000);
  }, [submittedSongs]);

  const hasResults =
    submittedRange !== null && submittedSongs.length > 0 && !isLoading;

  const cohortBirthYear =
    submittedRange === null
      ? null
      : imprintYearsForAge(
          Math.floor((submittedRange.minAge + submittedRange.maxAge) / 2),
        ).birthYear;

  const resultGuestLabel =
    hasResults && submittedSongs[0]
      ? submittedSongs[0].guestGender === "male"
        ? "Male guests"
        : "Female guests"
      : null;

  const leanLabel = (lean: SelectedSong["songLean"]) => {
    if (lean === "neutral") return "Neutral lean";
    if (lean === "male") return "Male lean";
    return "Female lean";
  };

  return (
    <div className="flex flex-1 flex-col items-center px-4 py-12 sm:py-16">
      <main className="flex w-full max-w-lg flex-col gap-8">
        <header className="space-y-2 text-center sm:text-left">
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Age Song Selector
          </h1>
          <p className="text-sm text-muted-foreground">
            US-focused picks for American weddings and parties. Choose guest
            profile and age bracket; songs lean male or female using a demo
            catalog (reference year {REFERENCE_YEAR}) until you plug in charts
            or voting data.
          </p>
        </header>

        <div className="space-y-4">
          <Label id="guest-gender-label">Guest (US)</Label>
          <p className="text-xs text-muted-foreground">
            Male vs female song lean (placeholder tags on each track).
          </p>
          <div
            role="radiogroup"
            aria-labelledby="guest-gender-label"
            className="flex flex-wrap gap-2"
          >
            {GUEST_OPTIONS.map((opt) => {
              const selected = guestGender === opt.id;
              return (
                <Button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  variant={selected ? "default" : "outline"}
                  size="sm"
                  onClick={() => setGuestGender(opt.id)}
                >
                  {opt.label}
                </Button>
              );
            })}
          </div>

          <Label id="age-range-label">Age range</Label>
          <div
            role="radiogroup"
            aria-labelledby="age-range-label"
            className="grid grid-cols-2 gap-2 sm:grid-cols-3"
          >
            {AGE_RANGE_OPTIONS.map((option) => {
              const selected = selectedRangeId === option.id;
              return (
                <Button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  variant={selected ? "default" : "outline"}
                  className="h-auto min-h-9 justify-center px-2 py-2 text-center font-normal whitespace-normal"
                  onClick={() => setSelectedRangeId(option.id)}
                >
                  {option.label}
                </Button>
              );
            })}
          </div>
          <Button
            type="button"
            className="w-full sm:w-auto"
            disabled={selectedRangeId === null || isLoading}
            onClick={() => {
              void handleGetSongs();
            }}
          >
            {isLoading ? "Getting songs…" : "Get Songs"}
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Output</CardTitle>
            {hasResults ? (
              <CardAction>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    void handleCopyList();
                  }}
                >
                  {copyLabel}
                </Button>
              </CardAction>
            ) : null}
            {hasResults ? (
              <CardDescription>
                {resultGuestLabel} · Range {submittedRange?.label ?? ""}
                {cohortBirthYear !== null
                  ? ` (cohort birth year ≈ ${cohortBirthYear})`
                  : ""}
                . Target eras: {targetEras.join(" · ")} — {submittedSongs.length}{" "}
                results (7 core + 2 crossover + 1 modern, randomized; biased to
                guest lean where possible):
              </CardDescription>
            ) : null}
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-sm text-muted-foreground">Getting songs…</p>
            ) : !hasResults ? (
              <p className="text-sm text-muted-foreground">Select an age range</p>
            ) : (
              <ul className="divide-y divide-border rounded-lg border border-border bg-muted/30">
                {submittedSongs.map((song) => (
                  <li
                    key={`${song.artist}-${song.title}-${song.year}`}
                    className="flex flex-col gap-2 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                  >
                    <span className="min-w-0 flex-1 text-sm text-foreground sm:text-base">
                      {song.artist} - {song.title} ({song.year})
                    </span>
                    <div
                      className="flex max-w-[14rem] shrink-0 flex-col items-end gap-1.5 sm:max-w-none sm:flex-row sm:flex-wrap sm:justify-end"
                      aria-label={`Tags: ${song.playTag} selected`}
                    >
                      <Badge variant="outline" className="h-5 px-1.5 text-[0.625rem] font-normal">
                        {leanLabel(song.songLean)}
                      </Badge>
                      <div className="flex flex-wrap justify-end gap-1">
                        {SONG_PLAY_TAGS.map((tag) => (
                          <Badge
                            key={tag}
                            variant={song.playTag === tag ? "default" : "outline"}
                            className={cn(
                              "h-5 px-1.5 text-[0.625rem] font-medium capitalize leading-none",
                              song.playTag !== tag &&
                                "text-muted-foreground opacity-50",
                            )}
                          >
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
