/** Shapes returned by the Apex Digital API (admin endpoints). */

export interface Localized {
  en: string
  my: string
}

export interface Media {
  id: number
  filename: string
  originalName?: string
  mimeType: string
  size?: number
  width: number | null
  height: number | null
  alt: Localized | null
  url: string
  createdAt?: string
}

export interface PageMeta {
  page: number
  pageSize: number
  total: number
  totalPages: number
}

export interface Paginated<T> {
  data: T[]
  meta: PageMeta
}

export interface AuthUser {
  id: number
  name: string
  email: string
  roleId: number
  roleName: string
  isSuperAdmin: boolean
  permissions: string[]
}

export interface TokenResponse {
  accessToken: string
  expiresIn: number
  user: AuthUser
}

export type PermissionAction = "view" | "create" | "update" | "delete"

export type PermissionModule =
  | "settings"
  | "contact_info"
  | "pages"
  | "services"
  | "approach"
  | "projects"
  | "clients"
  | "team"
  | "testimonials"
  | "stats"
  | "faqs"
  | "blog"
  | "media"
  | "messages"
  | "users"
  | "roles"

export interface ListParams {
  page?: number
  pageSize?: number
  search?: string
  sort?: "newest" | "order"
  [key: string]: string | number | boolean | undefined
}

/** Any record with an id (content collections). */
export interface EntityRecord {
  id: number
  createdAt?: string
  updatedAt?: string
  isPublished?: boolean
  sortOrder?: number
  [key: string]: unknown
}
