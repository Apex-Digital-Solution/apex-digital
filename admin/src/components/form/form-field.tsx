import type { ReactNode } from "react"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

/** Label + control + hint/error, consistently spaced. */
export function FormField({
  label,
  htmlFor,
  hint,
  error,
  required,
  aside,
  children,
  className,
}: {
  label?: ReactNode
  htmlFor?: string
  hint?: ReactNode
  error?: string
  required?: boolean
  aside?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {(label || aside) && (
        <div className="flex items-center justify-between gap-3">
          {label && (
            <Label htmlFor={htmlFor} className="text-label-md text-on-surface">
              {label}
              {required && <span className="text-danger">*</span>}
            </Label>
          )}
          {aside}
        </div>
      )}
      {children}
      {error ? (
        <p role="alert" className="text-body-sm text-danger">
          {error}
        </p>
      ) : (
        hint && <p className="text-body-sm text-on-surface-muted">{hint}</p>
      )}
    </div>
  )
}

/** Card-like group of fields inside an editor. */
export function FormSection({
  title,
  description,
  children,
  className,
  actions,
}: {
  title: ReactNode
  description?: ReactNode
  children: ReactNode
  className?: string
  actions?: ReactNode
}) {
  return (
    <section className={cn("rounded-[20px] border border-border bg-card p-5 sm:p-6", className)}>
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-title-md text-on-surface">{title}</h2>
          {description && <p className="mt-1 text-body-md text-on-surface-variant">{description}</p>}
        </div>
        {actions}
      </div>
      <div className="flex flex-col gap-5">{children}</div>
    </section>
  )
}
