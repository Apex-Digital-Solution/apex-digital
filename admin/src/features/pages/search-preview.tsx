import { EllipsisVertical } from "lucide-react"
import { useState } from "react"
import type { Localized } from "@/lib/types"
import { useBrand } from "@/lib/site"
import { cn } from "@/lib/utils"

const truncate = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()} …` : text)

/**
 * Approximates how the page appears in Google results so editors can judge
 * title/description length. Google ultimately decides what it shows.
 */
export function SearchPreview({ path, title, description }: { path: string; title?: Localized; description?: Localized }) {
  const [lang, setLang] = useState<"en" | "my">("en")
  const { name, faviconUrl } = useBrand()
  const t = title?.[lang] || title?.en || "Page title"
  const d = description?.[lang] || description?.en || "Meta description"
  const domain = (import.meta.env.VITE_SITE_DOMAIN as string | undefined) ?? "apex-digital.com"

  return (
    <div className="rounded-[20px] border border-border bg-card p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h3 className="text-title-md">Google preview</h3>
          <p className="text-body-sm text-on-surface-muted">Approximate. Google may rewrite titles and snippets.</p>
        </div>
        <div className="flex rounded-full border border-border p-0.5" role="tablist" aria-label="Preview language">
          {(["en", "my"] as const).map((l) => (
            <button
              key={l}
              type="button"
              role="tab"
              aria-selected={lang === l}
              onClick={() => setLang(l)}
              className={cn("cursor-pointer rounded-full px-3 py-1 text-label-sm", lang === l ? "bg-primary text-white" : "text-on-surface-variant")}
            >
              {l === "en" ? "EN" : "MM"}
            </button>
          ))}
        </div>
      </div>
      <div className="rounded-2xl bg-[#202124] p-5 font-[arial,sans-serif]" lang={lang}>
        <div className="flex items-center gap-3">
          <span className="grid size-7 place-items-center overflow-hidden rounded-full bg-white">
            {faviconUrl ? <img src={faviconUrl} alt="" className="size-5" /> : <span className="size-5 rounded bg-primary" />}
          </span>
          <div className="min-w-0 leading-tight">
            <p className="text-[14px] text-[#dadce0]">{name}</p>
            <p className="truncate text-[12px] text-[#bdc1c6]">
              https://{domain}
              {path === "/" ? "" : ` › ${lang} › ${path.replace(/^\//, "")}`}
            </p>
          </div>
          <EllipsisVertical className="ml-auto size-4 text-[#9aa0a6]" />
        </div>
        <p className="mt-2 text-[20px] leading-snug text-[#99c3ff]">{truncate(t, 60)}</p>
        <p className="mt-1 text-[14px] leading-[1.58] text-[#bdc1c6]">{truncate(d, 158)}</p>
      </div>
    </div>
  )
}
