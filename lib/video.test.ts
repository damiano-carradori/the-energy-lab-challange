import { describe, expect, it } from "vitest"

import { toEmbedUrl } from "./video"

const YT_EMBED = "https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ"

describe("toEmbedUrl", () => {
  it.each([
    ["https://www.youtube.com/watch?v=aqz-KE-bpKQ", YT_EMBED],
    ["https://youtube.com/watch?v=aqz-KE-bpKQ", YT_EMBED],
    ["https://www.youtube.com/watch?v=aqz-KE-bpKQ&t=30s", YT_EMBED],
    ["https://m.youtube.com/watch?v=aqz-KE-bpKQ", YT_EMBED],
    ["https://youtu.be/aqz-KE-bpKQ", YT_EMBED],
    ["https://www.youtube.com/embed/aqz-KE-bpKQ", YT_EMBED],
    ["https://www.youtube.com/live/aqz-KE-bpKQ", YT_EMBED],
    ["https://vimeo.com/123456", "https://player.vimeo.com/video/123456"],
    ["https://www.vimeo.com/123456", "https://player.vimeo.com/video/123456"],
    [
      "https://vimeo.com/123456/abcdef",
      "https://player.vimeo.com/video/123456?h=abcdef",
    ],
  ])("maps %s", (input, expected) => {
    expect(toEmbedUrl(input)).toBe(expected)
  })

  it("encodes the video id", () => {
    expect(toEmbedUrl("https://www.youtube.com/watch?v=a/b?c")).toBe(
      "https://www.youtube-nocookie.com/embed/a%2Fb%3Fc"
    )
  })

  it.each([
    ["an unsupported host", "https://example.com/watch?v=aqz-KE-bpKQ"],
    ["a non-URL string", "not a url"],
    ["a YouTube watch URL with no id", "https://www.youtube.com/watch"],
    [
      "a YouTube watch URL with an empty id",
      "https://www.youtube.com/watch?v=",
    ],
    ["a bare youtu.be URL", "https://youtu.be/"],
    ["a non-numeric Vimeo id", "https://vimeo.com/channels/staffpicks"],
  ])("returns null for %s", (_label, input) => {
    expect(toEmbedUrl(input)).toBeNull()
  })
})
