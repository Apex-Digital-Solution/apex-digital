import { useBrand } from "@/lib/site"
import { cn } from "@/lib/utils"

/** Inline fallback of the APEX wordmark, used until the managed logo loads. */
function ApexWordmark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1280 352" className={className} role="img" aria-label="Apex">
      <path fill="#0066CC" fillRule="evenodd" d="M12 350 L165 1 H223 L350 350 H259 L238 287 H123 L103 350 Z M143 221 H219 L181 99 Z" />
      <path fill="#0066CC" fillRule="evenodd" d="M390 1 H546 C623 1 667 47 667 116 C667 185 623 231 546 231 H474 V350 H390 Z M474 66 V166 H534 C567 166 584 147 584 116 C584 85 567 66 534 66 Z" />
      <path fill="#0066CC" d="M792 1 H1090 V96 H745 V48 C745 22 766 1 792 1 Z" />
      <path fill="#3385D6" d="M747 116 H978 V171 C978 197 957 218 931 218 H700 V163 C700 137 721 116 747 116 Z" />
      <path fill="#CCE0F5" d="M697 238 H928 V303 C928 329 907 350 881 350 H650 V285 C650 259 671 238 697 238 Z" />
      <path fill="#0066CC" d="M1045 1 H1136 L1271 350 H1180 Z" />
      <path fill="#0066CC" d="M1180 1 H1271 L1086 350 H995 Z" />
    </svg>
  )
}

export function BrandLogo({ className, showLabel = true }: { className?: string; showLabel?: boolean }) {
  const { name, logoUrl } = useBrand()
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      {logoUrl ? (
        <img src={logoUrl} alt={name} className="h-6 w-auto" />
      ) : (
        <ApexWordmark className="h-6 w-auto" />
      )}
      {showLabel && (
        <span className="rounded-full bg-primary-container-pale px-2 py-0.5 text-caption font-semibold text-on-primary-container">
          Admin
        </span>
      )}
    </div>
  )
}

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect width="64" height="64" rx="14" fill="#0066CC" />
      <path fill="#FFFFFF" d="M24 12 H52 V22 H19 V17 C19 14.2 21.2 12 24 12 Z" />
      <path fill="#99C2EB" d="M20 27 H47 V32 C47 34.8 44.8 37 42 37 H15 V32 C15 29.2 17.2 27 20 27 Z" />
      <path fill="#CCE0F5" d="M16 42 H43 V47 C43 49.8 40.8 52 38 52 H11 V47 C11 44.2 13.2 42 16 42 Z" />
    </svg>
  )
}
