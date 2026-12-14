import { toEmbedUrl } from "@/lib/video"

type VideoEmbedProps = {
  url: string
  title: string
}

/**
 * A 16:9 YouTube or Vimeo player for `url`, or a placeholder when the URL is
 * not one of those.
 */
export function VideoEmbed({ url, title }: VideoEmbedProps) {
  const src = toEmbedUrl(url)

  if (src === null) {
    return (
      <div className="flex aspect-video items-center justify-center rounded-2xl bg-muted p-4 text-center text-sm text-muted-foreground">
        This video is not available yet.
      </div>
    )
  }

  return (
    <div className="aspect-video overflow-hidden rounded-2xl bg-muted">
      <iframe
        src={src}
        title={title}
        loading="lazy"
        allowFullScreen
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        className="size-full border-0"
      />
    </div>
  )
}
