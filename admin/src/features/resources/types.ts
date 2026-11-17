import type { LucideIcon } from "lucide-react"
import type { Column } from "@/components/admin/data-table"
import type { EntityRecord, PermissionModule } from "@/lib/types"

interface BaseField {
  /** Key in the API payload (e.g. `imageId`). */
  name: string
  label: string
  hint?: string
  required?: boolean
  /** Spans both columns in a two-column section. */
  full?: boolean
}

export type FieldDef =
  | (BaseField & {
      kind: "localized"
      multiline?: boolean
      markdown?: boolean
      rows?: number
      recommended?: number
      placeholder?: string
    })
  | (BaseField & {
      kind: "text"
      inputType?: "text" | "url" | "email"
      placeholder?: string
      maxLength?: number
      pattern?: RegExp
      patternMessage?: string
    })
  | (BaseField & { kind: "color" })
  /** Free list of `{ title, description, icon, value, url }` used by page sections. */
  | (BaseField & { kind: "sectionItems"; max?: number })
  | (BaseField & { kind: "number"; min?: number; max?: number; placeholder?: string })
  | (BaseField & { kind: "slug"; source: string; prefix: string })
  | (BaseField & { kind: "icon" })
  /** `relation` is the record key holding the media object (e.g. `image`). */
  | (BaseField & { kind: "media"; relation: string; aspect?: "video" | "square" | "wide" | "logo" })
  | (BaseField & { kind: "switch"; defaultValue?: boolean })
  | (BaseField & { kind: "localizedList"; itemLabel: string; max?: number })
  | (BaseField & { kind: "tags"; max?: number; placeholder?: string })
  | (BaseField & {
      kind: "select"
      /** Record key holding the related object (`service` → `service.id`). */
      relation?: string
      options?: { value: string; label: string }[]
      /** Async options from an admin endpoint returning `{ data: [...] }`. */
      source?: { path: string; queryKey: string; value(row: Record<string, unknown>): string; label(row: Record<string, unknown>): string }
      placeholder?: string
      numeric?: boolean
      defaultValue?: string
    })
  | (BaseField & { kind: "datetime" })

export interface ResourceSection {
  title: string
  description?: string
  fields: FieldDef[]
  /** Render in the narrow right-hand column on desktop. */
  aside?: boolean
  columns?: 1 | 2
}

export interface ResourceFilter {
  param: string
  label: string
  options: { value: string; label: string }[]
}

export interface ResourceConfig<T extends EntityRecord = EntityRecord> {
  key: string
  module: PermissionModule
  endpoint: string
  title: string
  singular: string
  description: string
  icon: LucideIcon
  searchPlaceholder: string
  orderable?: boolean
  publishable?: boolean
  filters?: ResourceFilter[]
  columns: Column<T>[]
  sections: ResourceSection[]
  titleOf(row: T): string
  /** Path on the public website, e.g. `/services/web-development`. */
  websitePath?(row: T): string | null
  /** Thumbnail for reorder lists. */
  thumbOf?(row: T): string | undefined
}
