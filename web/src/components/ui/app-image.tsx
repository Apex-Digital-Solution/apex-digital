import Image from "next/image"
import type { Media } from "@/lib/types"
import { cn } from "@/lib/utils"

/**
 * CMS image: rasters go through next/image (AVIF/WebP, responsive sizes),
 * SVGs (logos) are rendered as-is.
 */
export function AppImage({
  media,
  alt,
  className,
  sizes = "100vw",
  priority,
  fill,
}: {
  media: Media | null | undefined
  alt?: string | null
  className?: string
  sizes?: string
  priority?: boolean
  fill?: boolean
}) {
  if (!media) return null
  const text = alt ?? media.alt ?? ""
  if (media.mimeType === "image/svg+xml") {
    return (
      // SVG logos are served as-is (next/image never optimises SVG).
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={media.url}
        alt={text}
        width={media.width ?? undefined}
        height={media.height ?? undefined}
        className={cn(fill && "absolute inset-0 size-full", className)}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
      />
    )
  }
  if (fill || !media.width || !media.height) {
    return <Image src={media.url} alt={text} fill sizes={sizes} priority={priority} className={className} />
  }
  return <Image src={media.url} alt={text} width={media.width} height={media.height} sizes={sizes} priority={priority} className={className} />
}
