import ReactMarkdown from "react-markdown"
import { cn } from "@/lib/utils"

/**
 * Renders CMS Markdown on the server. Raw HTML in the source is NOT rendered
 * (react-markdown's default), so editors can't inject scripts.
 */
export function Markdown({ children, className }: { children: string | null | undefined; className?: string }) {
  if (!children) return null
  return (
    <div className={cn("prose-apex", className)}>
      <ReactMarkdown
        components={{
          a: ({ href, children: c }) => {
            const external = !!href && /^https?:/i.test(href)
            return (
              <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                {c}
              </a>
            )
          },
          h1: ({ children: c }) => <h2>{c}</h2>,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  )
}
