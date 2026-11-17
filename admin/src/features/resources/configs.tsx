import { Star } from "lucide-react"
import { StatusBadge } from "@/components/admin/status-badge"
import { formatDate } from "@/lib/format"
import { NAV } from "@/lib/navigation"
import type { EntityRecord, Localized, Media } from "@/lib/types"
import { TitleCell } from "./cells"
import type { ResourceConfig, ResourceSection } from "./types"

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`
const en = (v: unknown) => (v as Localized | null)?.en ?? ""
const media = (v: unknown) => v as Media | null
const iconOf = (key: string) => NAV.flatMap((g) => g.items).find((i) => i.to === `/content/${key}`)!.icon

const updated = {
  key: "updated",
  header: "Updated",
  className: "hidden w-36 whitespace-nowrap text-on-surface-variant xl:table-cell",
  mobile: "hidden" as const,
  cell: (r: EntityRecord) => formatDate(r.updatedAt),
}

const visibility = (label = "Visibility"): ResourceSection => ({
  title: label,
  aside: true,
  fields: [{ kind: "switch", name: "isPublished", label: "Published", hint: "Hidden items stay in the admin but don’t appear on the website.", defaultValue: true }],
})

const seo = (recommendTitle = 60): ResourceSection => ({
  title: "Search engine listing",
  description: "Optional. Falls back to the title and summary when empty.",
  fields: [
    { kind: "localized", name: "seoTitle", label: "SEO title", recommended: recommendTitle },
    { kind: "localized", name: "seoDescription", label: "Meta description", multiline: true, rows: 2, recommended: 155 },
  ],
})

export const services: ResourceConfig = {
  key: "services",
  module: "services",
  endpoint: "/admin/services",
  title: "Services",
  singular: "Service",
  description: "What Apex offers. Each service gets its own page and appears in the menu.",
  icon: iconOf("services"),
  searchPlaceholder: "Search services",
  orderable: true,
  publishable: true,
  titleOf: (r) => en(r.title),
  websitePath: (r) => `/services/${r.slug as string}`,
  columns: [
    {
      key: "title",
      header: "Service",
      mobile: "primary",
      cell: (r) => <TitleCell title={en(r.title)} subtitle={`/services/${r.slug as string}`} icon={(r.icon as string) ?? null} />,
    },
    {
      key: "projects",
      header: "Projects",
      className: "w-28",
      mobile: "meta",
      cell: (r) => plural((r._count as { projects: number })?.projects ?? 0, "project"),
    },
    {
      key: "featured",
      header: "Home page",
      className: "hidden w-32 xl:table-cell",
      mobile: "hidden",
      cell: (r) => (r.isFeatured ? <StatusBadge tone="primary">Featured</StatusBadge> : <span className="text-on-surface-muted">—</span>),
    },
    updated,
  ],
  sections: [
    {
      title: "Content",
      fields: [
        { kind: "localized", name: "title", label: "Title", required: true, placeholder: "Website Development" },
        { kind: "localized", name: "summary", label: "Summary", required: true, multiline: true, rows: 2, hint: "One or two sentences shown on cards." },
        { kind: "localized", name: "description", label: "Page content", required: true, markdown: true },
        { kind: "localizedList", name: "features", label: "Key features", itemLabel: "feature", hint: "Short bullet points shown on the card and page." },
      ],
    },
    seo(),
    {
      title: "Display",
      aside: true,
      fields: [
        { kind: "slug", name: "slug", label: "URL", source: "title", prefix: "/services/" },
        { kind: "icon", name: "icon", label: "Icon" },
        { kind: "media", name: "imageId", relation: "image", label: "Image", aspect: "video" },
      ],
    },
    {
      title: "Visibility",
      aside: true,
      fields: [
        { kind: "switch", name: "isPublished", label: "Published", defaultValue: true, hint: "Show this service on the website." },
        { kind: "switch", name: "isFeatured", label: "Feature on home page", defaultValue: true },
      ],
    },
  ],
}

export const approach: ResourceConfig = {
  key: "approach",
  module: "approach",
  endpoint: "/admin/approach-steps",
  title: "Approach",
  singular: "Step",
  description: "The steps of your delivery process, shown on the Approach and Home pages.",
  icon: iconOf("approach"),
  searchPlaceholder: "Search steps",
  orderable: true,
  publishable: true,
  titleOf: (r) => en(r.title),
  websitePath: () => "/approach",
  columns: [
    { key: "order", header: "#", className: "w-14 text-on-surface-muted", mobile: "hidden", cell: (r) => ((r.sortOrder as number) ?? 0) + 1 },
    {
      key: "title",
      header: "Step",
      mobile: "primary",
      cell: (r) => <TitleCell title={en(r.title)} subtitle={en(r.description)} icon={(r.icon as string) ?? null} />,
    },
    updated,
  ],
  sections: [
    {
      title: "Step",
      fields: [
        { kind: "localized", name: "title", label: "Title", required: true, placeholder: "Discover" },
        { kind: "localized", name: "description", label: "Description", required: true, multiline: true, rows: 3 },
        { kind: "localizedList", name: "deliverables", label: "Deliverables", itemLabel: "deliverable", max: 12 },
      ],
    },
    { title: "Display", aside: true, fields: [{ kind: "icon", name: "icon", label: "Icon" }] },
    visibility(),
  ],
}

export const projects: ResourceConfig = {
  key: "projects",
  module: "projects",
  endpoint: "/admin/projects",
  title: "Projects",
  singular: "Project",
  description: "Portfolio work shown on the Projects page; featured ones also appear on Home.",
  icon: iconOf("projects"),
  searchPlaceholder: "Search projects",
  orderable: true,
  publishable: true,
  titleOf: (r) => en(r.title),
  thumbOf: (r) => media(r.cover)?.url,
  websitePath: () => "/projects",
  columns: [
    {
      key: "title",
      header: "Project",
      mobile: "primary",
      cell: (r) => (
        <TitleCell
          title={en(r.title)}
          subtitle={[(r.client as { name: string } | null)?.name, r.year].filter(Boolean).join(" · ")}
          image={media(r.cover)?.url}
        />
      ),
    },
    {
      key: "service",
      header: "Service",
      mobile: "meta",
      className: "w-56",
      cell: (r) => <span className="block truncate">{en((r.service as { title: Localized } | null)?.title) || "—"}</span>,
    },
    {
      key: "featured",
      header: "Home page",
      className: "hidden w-32 xl:table-cell",
      mobile: "hidden",
      cell: (r) => (r.isFeatured ? <StatusBadge tone="primary">Featured</StatusBadge> : <span className="text-on-surface-muted">—</span>),
    },
    updated,
  ],
  sections: [
    {
      title: "Project",
      fields: [
        { kind: "localized", name: "title", label: "Title", required: true },
        { kind: "localized", name: "summary", label: "Summary", required: true, multiline: true, rows: 3, hint: "What you built and the result, in 1–2 sentences." },
        { kind: "localizedList", name: "highlights", label: "Results & highlights", itemLabel: "highlight", max: 10, hint: "Measurable outcomes work best, e.g. “3× more inquiries”." },
        { kind: "tags", name: "techStack", label: "Technologies", placeholder: "e.g. Next.js", max: 30 },
      ],
    },
    {
      title: "Details",
      columns: 2,
      fields: [
        {
          kind: "select",
          name: "serviceId",
          relation: "service",
          label: "Service",
          placeholder: "No service",
          numeric: true,
          hint: "Used as the project category filter.",
          source: { path: "/admin/services/options", queryKey: "services", value: (r) => String(r.id), label: (r) => en(r.title) },
        },
        {
          kind: "select",
          name: "clientId",
          relation: "client",
          label: "Client",
          placeholder: "No client",
          numeric: true,
          source: { path: "/admin/clients/options", queryKey: "clients", value: (r) => String(r.id), label: (r) => String(r.name) },
        },
        { kind: "number", name: "year", label: "Year", min: 1990, max: 2100, placeholder: "2026" },
        { kind: "text", name: "liveUrl", label: "Live URL", inputType: "url", placeholder: "https://…" },
        { kind: "slug", name: "slug", label: "Slug", source: "title", prefix: "#", full: true, hint: "Identifier used in links to this project." },
      ],
    },
    {
      title: "Cover",
      aside: true,
      fields: [{ kind: "media", name: "coverId", relation: "cover", label: "Cover image", aspect: "video", hint: "16:10 works best (e.g. 1600×1000)." }],
    },
    {
      title: "Visibility",
      aside: true,
      fields: [
        { kind: "switch", name: "isPublished", label: "Published", defaultValue: true },
        { kind: "switch", name: "isFeatured", label: "Feature on home page", defaultValue: false },
      ],
    },
  ],
}

export const clients: ResourceConfig = {
  key: "clients",
  module: "clients",
  endpoint: "/admin/clients",
  title: "Clients",
  singular: "Client",
  description: "Logos shown in the client strip on Home, About and Projects.",
  icon: iconOf("clients"),
  searchPlaceholder: "Search clients",
  orderable: true,
  publishable: true,
  titleOf: (r) => String(r.name ?? ""),
  thumbOf: (r) => media(r.logo)?.url,
  websitePath: () => "/projects",
  columns: [
    {
      key: "name",
      header: "Client",
      mobile: "primary",
      cell: (r) => (
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-10 w-24 shrink-0 place-items-center rounded-lg border border-border bg-surface px-2">
            {media(r.logo) ? <img src={media(r.logo)!.url} alt="" className="max-h-7 max-w-full object-contain" /> : <span className="text-caption text-on-surface-muted">No logo</span>}
          </span>
          <div className="min-w-0">
            <p className="truncate text-label-md">{String(r.name)}</p>
            <p className="truncate text-body-sm text-on-surface-muted">{en(r.industry) || "—"}</p>
          </div>
        </div>
      ),
    },
    { key: "projects", header: "Projects", className: "w-28", mobile: "meta", cell: (r) => `${(r._count as { projects: number })?.projects ?? 0} projects` },
    updated,
  ],
  sections: [
    {
      title: "Client",
      fields: [
        { kind: "text", name: "name", label: "Company name", required: true, maxLength: 160 },
        { kind: "localized", name: "industry", label: "Industry", placeholder: "Retail" },
        { kind: "text", name: "websiteUrl", label: "Website", inputType: "url", placeholder: "https://…" },
      ],
    },
    {
      title: "Logo",
      aside: true,
      fields: [{ kind: "media", name: "logoId", relation: "logo", label: "Logo", aspect: "logo", hint: "SVG or transparent PNG, roughly 3:1." }],
    },
    visibility(),
  ],
}

export const team: ResourceConfig = {
  key: "team",
  module: "team",
  endpoint: "/admin/team",
  title: "Team",
  singular: "Team member",
  description: "People shown in the Team section of the About page.",
  icon: iconOf("team"),
  searchPlaceholder: "Search team members",
  orderable: true,
  publishable: true,
  titleOf: (r) => en(r.name),
  thumbOf: (r) => media(r.photo)?.url,
  websitePath: () => "/about",
  columns: [
    { key: "name", header: "Name", mobile: "primary", cell: (r) => <TitleCell title={en(r.name)} subtitle={en(r.position)} image={media(r.photo)?.url} round /> },
    updated,
  ],
  sections: [
    {
      title: "Profile",
      fields: [
        { kind: "localized", name: "name", label: "Name", required: true },
        { kind: "localized", name: "position", label: "Job title", required: true },
        { kind: "localized", name: "bio", label: "Short bio", multiline: true, rows: 3 },
      ],
    },
    {
      title: "Links",
      columns: 2,
      fields: [
        { kind: "text", name: "linkedinUrl", label: "LinkedIn", inputType: "url", placeholder: "https://www.linkedin.com/in/…" },
        { kind: "text", name: "email", label: "E-mail", inputType: "email" },
      ],
    },
    { title: "Photo", aside: true, fields: [{ kind: "media", name: "photoId", relation: "photo", label: "Portrait", aspect: "square", hint: "Square, at least 600×600." }] },
    visibility(),
  ],
}

export const testimonials: ResourceConfig = {
  key: "testimonials",
  module: "testimonials",
  endpoint: "/admin/testimonials",
  title: "Testimonials",
  singular: "Testimonial",
  description: "Client quotes that build trust on the Home page.",
  icon: iconOf("testimonials"),
  searchPlaceholder: "Search by name, company or quote",
  orderable: true,
  publishable: true,
  titleOf: (r) => String(r.authorName ?? ""),
  thumbOf: (r) => media(r.avatar)?.url,
  websitePath: () => "/",
  columns: [
    {
      key: "author",
      header: "Author",
      mobile: "primary",
      cell: (r) => <TitleCell title={String(r.authorName)} subtitle={[en(r.authorRole), r.company].filter(Boolean).join(", ")} image={media(r.avatar)?.url} round />,
    },
    { key: "quote", header: "Quote", mobile: "hidden", className: "max-w-md", cell: (r) => <p className="line-clamp-2 text-on-surface-variant">“{en(r.quote)}”</p> },
    {
      key: "rating",
      header: "Rating",
      className: "w-28",
      mobile: "meta",
      cell: (r) => (
        <span className="inline-flex items-center gap-1 text-caution-strong">
          <Star className="size-3.5 fill-current" /> {String(r.rating ?? 5)}
        </span>
      ),
    },
  ],
  sections: [
    {
      title: "Testimonial",
      fields: [
        { kind: "localized", name: "quote", label: "Quote", required: true, multiline: true, rows: 4 },
        { kind: "text", name: "authorName", label: "Author name", required: true, maxLength: 120 },
        { kind: "localized", name: "authorRole", label: "Author role", required: true, placeholder: "Managing Director" },
        { kind: "text", name: "company", label: "Company", maxLength: 160 },
      ],
    },
    {
      title: "Display",
      aside: true,
      fields: [
        { kind: "media", name: "avatarId", relation: "avatar", label: "Photo or logo", aspect: "square" },
        {
          kind: "select",
          name: "rating",
          label: "Rating",
          numeric: true,
          required: true,
          defaultValue: "5",
          options: ["5", "4", "3", "2", "1"].map((v) => ({ value: v, label: `${v} star${v === "1" ? "" : "s"}` })),
        },
      ],
    },
    visibility(),
  ],
}

export const stats: ResourceConfig = {
  key: "stats",
  module: "stats",
  endpoint: "/admin/stats",
  title: "Stats",
  singular: "Stat",
  description: "Animated counters such as “50+ projects delivered”.",
  icon: iconOf("stats"),
  searchPlaceholder: "Search stats",
  orderable: true,
  publishable: true,
  titleOf: (r) => `${r.prefix ?? ""}${String(r.value)}${r.suffix ?? ""} ${en(r.label)}`,
  websitePath: () => "/",
  columns: [
    {
      key: "value",
      header: "Stat",
      mobile: "primary",
      cell: (r) => (
        <div className="flex items-baseline gap-3">
          <span className="min-w-16 text-title-lg text-primary tabular-nums">
            {(r.prefix as string) ?? ""}
            {String(r.value)}
            {(r.suffix as string) ?? ""}
          </span>
          <span className="text-label-md">{en(r.label)}</span>
        </div>
      ),
    },
    updated,
  ],
  sections: [
    {
      title: "Stat",
      columns: 2,
      fields: [
        { kind: "number", name: "value", label: "Number", required: true, min: 0, placeholder: "50" },
        { kind: "text", name: "suffix", label: "Suffix", maxLength: 8, placeholder: "+ or %" },
        { kind: "text", name: "prefix", label: "Prefix", maxLength: 8, placeholder: "e.g. $" },
        { kind: "localized", name: "label", label: "Label", required: true, placeholder: "Projects delivered", full: true },
      ],
    },
    visibility(),
  ],
}

export const faqs: ResourceConfig = {
  key: "faqs",
  module: "faqs",
  endpoint: "/admin/faqs",
  title: "FAQs",
  singular: "FAQ",
  description: "Questions shown on Home and Approach. Also published as FAQ rich results for Google.",
  icon: iconOf("faqs"),
  searchPlaceholder: "Search questions and answers",
  orderable: true,
  publishable: true,
  titleOf: (r) => en(r.question),
  websitePath: () => "/",
  columns: [
    { key: "question", header: "Question", mobile: "primary", cell: (r) => <TitleCell title={en(r.question)} subtitle={en(r.answer)} /> },
    updated,
  ],
  sections: [
    {
      title: "Question",
      fields: [
        { kind: "localized", name: "question", label: "Question", required: true },
        { kind: "localized", name: "answer", label: "Answer", required: true, multiline: true, rows: 4 },
      ],
    },
    visibility(),
  ],
}

export const blog: ResourceConfig = {
  key: "blog",
  module: "blog",
  endpoint: "/admin/blog-posts",
  title: "Blog",
  singular: "Post",
  description: "Articles that help customers and search engines find you.",
  icon: iconOf("blog"),
  searchPlaceholder: "Search posts",
  filters: [
    {
      param: "status",
      label: "Status",
      options: [
        { value: "PUBLISHED", label: "Published" },
        { value: "DRAFT", label: "Draft" },
      ],
    },
  ],
  titleOf: (r) => en(r.title),
  websitePath: (r) => (r.status === "PUBLISHED" ? `/blog/${r.slug as string}` : null),
  columns: [
    {
      key: "title",
      header: "Post",
      mobile: "primary",
      cell: (r) => <TitleCell title={en(r.title)} subtitle={`/blog/${r.slug as string}`} image={media(r.cover)?.url} />,
    },
    {
      key: "status",
      header: "Status",
      className: "w-32",
      mobile: "meta",
      cell: (r) => (r.status === "PUBLISHED" ? <StatusBadge tone="success">Published</StatusBadge> : <StatusBadge tone="caution">Draft</StatusBadge>),
    },
    { key: "author", header: "Author", className: "hidden w-36 xl:table-cell", mobile: "hidden", cell: (r) => (r.author as { name: string } | null)?.name ?? "—" },
    { key: "published", header: "Published", className: "w-36 whitespace-nowrap", mobile: "meta", cell: (r) => formatDate(r.publishedAt as string | null) },
  ],
  sections: [
    {
      title: "Article",
      fields: [
        { kind: "localized", name: "title", label: "Title", required: true },
        { kind: "localized", name: "excerpt", label: "Excerpt", required: true, multiline: true, rows: 2, recommended: 160, hint: "Shown on cards and as the default meta description." },
        { kind: "localized", name: "content", label: "Content", required: true, markdown: true, rows: 16 },
      ],
    },
    seo(),
    {
      title: "Publishing",
      aside: true,
      fields: [
        {
          kind: "select",
          name: "status",
          label: "Status",
          required: true,
          defaultValue: "DRAFT",
          options: [
            { value: "DRAFT", label: "Draft — only visible here" },
            { value: "PUBLISHED", label: "Published" },
          ],
        },
        { kind: "datetime", name: "publishedAt", label: "Publish date", hint: "Defaults to now when first published. Future dates schedule the post." },
        { kind: "slug", name: "slug", label: "URL", source: "title", prefix: "/blog/" },
      ],
    },
    {
      title: "Cover & tags",
      aside: true,
      fields: [
        { kind: "media", name: "coverId", relation: "cover", label: "Cover image", aspect: "wide", hint: "1200×630 doubles as the social share image." },
        { kind: "tags", name: "tags", label: "Tags", max: 12, placeholder: "e.g. seo" },
      ],
    },
  ],
}

export const RESOURCES: Record<string, ResourceConfig> = { services, approach, projects, clients, team, testimonials, stats, faqs, blog }
