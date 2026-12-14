import { describe, expect, it } from "vitest"

import type { Challenge, ChallengeDay } from "./content"
import {
  formatUnlockAt,
  getDayStates,
  getUnlockAt,
  isUnlocked,
  parseDayParam,
} from "./schedule"

const STARTS_AT = "2026-12-14T06:00:00+01:00"

function fixtureDay(index: number): ChallengeDay {
  return {
    index,
    title: `Day ${index}`,
    description: "Description",
    badge: "Badge",
    durationMinutes: 10,
    videoUrl: "https://www.youtube.com/watch?v=abc",
    article: { title: "Article", paragraphs: ["Paragraph"] },
  }
}

const c: Challenge = {
  brand: "Brand",
  title: "Title",
  description: "Description",
  startsAt: STARTS_AT,
  timeZone: "Europe/Rome",
  days: [1, 2, 3, 4, 5, 6, 7].map(fixtureDay),
  footer: { copyright: "", company: "", privacyUrl: "#", cookieUrl: "#" },
}

describe("getUnlockAt", () => {
  it("unlocks day 1 at startsAt", () => {
    expect(getUnlockAt(c, 1).getTime()).toBe(Date.parse(STARTS_AT))
  })

  it("adds 24h per day", () => {
    expect(getUnlockAt(c, 4).toISOString()).toBe("2026-12-17T05:00:00.000Z")
  })
})

describe("isUnlocked", () => {
  const unlockMs = Date.parse("2026-12-17T05:00:00.000Z")

  it("is locked one millisecond before the unlock instant", () => {
    expect(isUnlocked(c, 4, new Date(unlockMs - 1))).toBe(false)
  })

  it("is unlocked at the unlock instant", () => {
    expect(isUnlocked(c, 4, new Date(unlockMs))).toBe(true)
  })

  it("is unlocked after the unlock instant", () => {
    expect(isUnlocked(c, 4, new Date(unlockMs + 60_000))).toBe(true)
  })
})

describe("getDayStates", () => {
  it("marks days 1-3 unlocked and 4-7 locked, in index order", () => {
    const states = getDayStates(c, new Date("2026-12-16T12:00:00+01:00"))
    expect(states.map((s) => s.day.index)).toEqual([1, 2, 3, 4, 5, 6, 7])
    expect(states.map((s) => s.unlocked)).toEqual([
      true,
      true,
      true,
      false,
      false,
      false,
      false,
    ])
    expect(states[3].unlockAt.toISOString()).toBe("2026-12-17T05:00:00.000Z")
  })
})

describe("formatUnlockAt", () => {
  it("formats day 1 in Europe/Rome", () => {
    expect(formatUnlockAt(getUnlockAt(c, 1), "Europe/Rome")).toBe(
      "Mon 14 Dec, 06:00"
    )
  })

  it("formats day 4 in Europe/Rome", () => {
    expect(formatUnlockAt(getUnlockAt(c, 4), "Europe/Rome")).toBe(
      "Thu 17 Dec, 06:00"
    )
  })

  it("formats the same instant in UTC", () => {
    expect(formatUnlockAt(getUnlockAt(c, 1), "UTC")).toBe("Mon 14 Dec, 05:00")
  })
})

describe("parseDayParam", () => {
  it.each([
    ["1", 1],
    ["7", 7],
  ])("parses %j", (value, expected) => {
    expect(parseDayParam(value, 7)).toBe(expected)
  })

  it.each(["0", "8", "01", "1.5", "-1", "abc", "", " 1"])(
    "rejects %j",
    (value) => {
      expect(parseDayParam(value, 7)).toBeNull()
    }
  )
})
