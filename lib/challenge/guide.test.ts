import { describe, expect, it } from "vitest"

import { guide } from "./guide"

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/

const entries = guide.categories.flatMap((category) => category.entries)

describe("guide content", () => {
  it("has a title, a subtitle and a meta description", () => {
    expect(guide.title.trim()).not.toBe("")
    expect(guide.subtitle.trim()).not.toBe("")
    expect(guide.description.trim()).not.toBe("")
  })

  it("has at least one category", () => {
    expect(guide.categories.length).toBeGreaterThan(0)
  })

  it.each(guide.categories.map((c) => [c.id, c] as const))(
    "category %s has a title and at least one entry",
    (_id, category) => {
      expect(category.title.trim()).not.toBe("")
      expect(category.entries.length).toBeGreaterThan(0)
    }
  )

  it.each(entries.map((e) => [e.id, e] as const))(
    "entry %s has a question and an answer",
    (_id, entry) => {
      expect(entry.question.trim()).not.toBe("")
      expect(entry.answer.length).toBeGreaterThan(0)
      for (const paragraph of entry.answer) {
        expect(paragraph.trim()).not.toBe("")
      }
    }
  )

  it("uses lowercase slugs for every id", () => {
    for (const category of guide.categories) {
      expect(category.id).toMatch(SLUG)
    }
    for (const entry of entries) {
      expect(entry.id).toMatch(SLUG)
    }
  })

  // Category ids are heading ids and entry ids are accordion values on the
  // same page, so they share one namespace.
  it("has ids that are unique across categories and entries together", () => {
    const ids = [
      ...guide.categories.map((category) => category.id),
      ...entries.map((entry) => entry.id),
    ]
    const duplicates = ids.filter((id, i) => ids.indexOf(id) !== i)
    expect(duplicates).toEqual([])
  })

  it("has a support address that looks like an email, when set", () => {
    if (guide.supportEmail !== undefined) {
      expect(guide.supportEmail).toContain("@")
    }
  })
})
