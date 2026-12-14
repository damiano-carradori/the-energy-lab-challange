import { describe, expect, it } from "vitest"

import { toEmbedUrl } from "@/lib/video"

import { challenge } from "./content"

describe("challenge content", () => {
  it("has 7 days indexed 1 to 7 in order", () => {
    expect(challenge.days).toHaveLength(7)
    expect(challenge.days.map((d) => d.index)).toEqual([1, 2, 3, 4, 5, 6, 7])
  })

  it("has a parseable start date", () => {
    expect(Number.isNaN(Date.parse(challenge.startsAt))).toBe(false)
  })

  it("has a time zone Intl accepts", () => {
    expect(
      () => new Intl.DateTimeFormat("en-GB", { timeZone: challenge.timeZone })
    ).not.toThrow()
  })

  it.each(challenge.days.map((d) => [d.index, d] as const))(
    "day %i is complete",
    (_index, day) => {
      expect(day.title.trim()).not.toBe("")
      expect(day.description.trim()).not.toBe("")
      expect(day.badge.trim()).not.toBe("")
      expect(day.durationMinutes).toBeGreaterThan(0)
      expect(day.article.paragraphs.length).toBeGreaterThan(0)
      expect(toEmbedUrl(day.videoUrl)).not.toBeNull()
    }
  )
})
