import type { AgeRangeOption } from "@/lib/age-ranges";
import { REFERENCE_YEAR } from "@/lib/mock-songs";

export type AgeRangeInput = Pick<AgeRangeOption, "minAge" | "maxAge">;

/**
 * Calendar decade label for a year (e.g. 1978 → "1970s").
 */
export function decadeLabelForYear(year: number): string {
  const decadeStart = Math.floor(year / 10) * 10;
  return `${decadeStart}s`;
}

function decadeSortKey(label: string): number {
  return Number.parseInt(label.replace(/s$/u, ""), 10);
}

/**
 * “Imprint” years: ages 14–24 mapped to calendar years for a single cohort age.
 */
export function imprintYearsForAge(
  age: number,
  referenceYear: number = REFERENCE_YEAR,
): { birthYear: number; imprintStart: number; imprintEnd: number } {
  const birthYear = referenceYear - age;
  return {
    birthYear,
    imprintStart: birthYear + 14,
    imprintEnd: birthYear + 24,
  };
}

/**
 * Maps an age bracket to target music eras (decades touched by imprint years).
 *
 * Rules:
 * - Use the bracket midpoint age as the cohort (same centering as mock “representative age”).
 * - Imprint window = calendar years when that cohort was 14–24 (inclusive).
 * - Output = sorted unique decade labels intersecting that window.
 *
 * Examples (reference year 2026):
 * - 21–25 → midpoint 23 → imprint 2017–2027 → ["2010s", "2020s"]
 * - 55–70 → midpoint 62 → imprint 1978–1988 → ["1970s", "1980s"]
 */
export function targetErasForAgeRange(
  range: AgeRangeInput,
  options?: { referenceYear?: number },
): string[] {
  const referenceYear = options?.referenceYear ?? REFERENCE_YEAR;
  const cohortAge = Math.floor((range.minAge + range.maxAge) / 2);
  const { imprintStart, imprintEnd } = imprintYearsForAge(
    cohortAge,
    referenceYear,
  );

  const decades = new Set<string>();
  for (let y = imprintStart; y <= imprintEnd; y++) {
    decades.add(decadeLabelForYear(y));
  }

  return [...decades].sort((a, b) => decadeSortKey(a) - decadeSortKey(b));
}
