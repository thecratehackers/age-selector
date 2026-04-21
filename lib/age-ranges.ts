export type AgeRangeOption = {
  id: string;
  label: string;
  minAge: number;
  maxAge: number;
};

export const AGE_RANGE_OPTIONS: AgeRangeOption[] = [
  { id: "16-18", label: "16–18", minAge: 16, maxAge: 18 },
  { id: "18-21", label: "18–21", minAge: 18, maxAge: 21 },
  { id: "21-25", label: "21–25", minAge: 21, maxAge: 25 },
  { id: "25-30", label: "25–30", minAge: 25, maxAge: 30 },
  { id: "30-40", label: "30–40", minAge: 30, maxAge: 40 },
  { id: "40-55", label: "40–55", minAge: 40, maxAge: 55 },
  { id: "55-70", label: "55–70", minAge: 55, maxAge: 70 },
  { id: "70+", label: "70+", minAge: 70, maxAge: 120 },
];

/** Representative age within the bracket for birth-year mock rotation. */
export function representativeAgeForRange(option: AgeRangeOption): number {
  return Math.floor((option.minAge + option.maxAge) / 2);
}

export function findAgeRangeById(id: string): AgeRangeOption | undefined {
  return AGE_RANGE_OPTIONS.find((o) => o.id === id);
}
