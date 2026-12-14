const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
])
const YOUTU_BE_HOSTS = new Set(["youtu.be", "www.youtu.be"])
const VIMEO_HOSTS = new Set(["vimeo.com", "www.vimeo.com"])
const YOUTUBE_PATH_PREFIXES = new Set(["embed", "live"])

function youtubeEmbed(id: string | null | undefined): string | null {
  if (!id) return null
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}`
}

/**
 * Turns a YouTube or Vimeo page URL into the URL of its embeddable player.
 * Returns `null` for any other host, a malformed URL or a URL without an id.
 */
export function toEmbedUrl(url: string): string | null {
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return null
  }

  const host = parsed.hostname.toLowerCase()
  const segments = parsed.pathname.split("/").filter(Boolean)

  if (YOUTUBE_HOSTS.has(host)) {
    if (segments.length === 1 && segments[0] === "watch") {
      return youtubeEmbed(parsed.searchParams.get("v"))
    }
    if (segments.length === 2 && YOUTUBE_PATH_PREFIXES.has(segments[0])) {
      return youtubeEmbed(segments[1])
    }
    return null
  }

  if (YOUTU_BE_HOSTS.has(host)) {
    return segments.length === 1 ? youtubeEmbed(segments[0]) : null
  }

  if (VIMEO_HOSTS.has(host)) {
    const [id, hash] = segments
    if (!id || !/^\d+$/.test(id) || segments.length > 2) return null
    const base = `https://player.vimeo.com/video/${encodeURIComponent(id)}`
    return hash ? `${base}?h=${encodeURIComponent(hash)}` : base
  }

  return null
}
