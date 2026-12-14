import type { Challenge, ChallengeDay } from "./content"

export type DayState = { day: ChallengeDay; unlockAt: Date; unlocked: boolean }

const DAY_MS = 86_400_000

/** Day `dayIndex` (1-based) unlocks at `startsAt + (dayIndex - 1) × 24h`. */
export function getUnlockAt(challenge: Challenge, dayIndex: number): Date {
  return new Date(Date.parse(challenge.startsAt) + (dayIndex - 1) * DAY_MS)
}

/** A day is unlocked from its exact unlock instant onwards. */
export function isUnlocked(
  challenge: Challenge,
  dayIndex: number,
  now: Date
): boolean {
  return now.getTime() >= getUnlockAt(challenge, dayIndex).getTime()
}

export function getDayStates(challenge: Challenge, now: Date): DayState[] {
  return challenge.days.map((day) => {
    const unlockAt = getUnlockAt(challenge, day.index)
    return { day, unlockAt, unlocked: isUnlocked(challenge, day.index, now) }
  })
}

/** Formats an unlock instant as e.g. "Mon 14 Dec, 06:00" in `timeZone`. */
export function formatUnlockAt(date: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone,
  }).formatToParts(date)
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? ""
  return `${part("weekday")} ${part("day")} ${part("month")}, ${part("hour")}:${part("minute")}`
}

/**
 * Parses a `[day]` route param. Only canonical positive integers up to
 * `dayCount` are accepted ("1", "7"); anything else ("0", "01", "1.5") is null.
 */
export function parseDayParam(value: string, dayCount: number): number | null {
  if (!/^[1-9]\d*$/.test(value)) return null
  const day = Number(value)
  return day <= dayCount ? day : null
}
