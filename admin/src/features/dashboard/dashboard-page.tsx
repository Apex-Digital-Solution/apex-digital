import { useQuery } from "@tanstack/react-query"
import { ArrowRight, ExternalLink, Images, Inbox, Mail, PanelsTopLeft, Plus, type LucideIcon } from "lucide-react"
import { Link } from "react-router"
import { useAuth } from "@/auth/auth-context"
import { ErrorState } from "@/components/admin/data-table"
import { StatusBadge } from "@/components/admin/status-badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { apiData, errorMessage, WEBSITE_URL } from "@/lib/api"
import { timeAgo } from "@/lib/format"
import { NAV, SINGULAR } from "@/lib/navigation"

interface Summary {
  counts: Record<"services" | "projects" | "clients" | "team" | "testimonials" | "publishedPosts" | "media" | "users" | "newMessages", number | null>
  recentMessages: { id: number; name: string; email: string; service: string | null; status: string; createdAt: string }[] | null
}

const STAT_CARDS: { key: keyof Summary["counts"]; label: string; to: string }[] = [
  { key: "services", label: "Services", to: "/content/services" },
  { key: "projects", label: "Projects", to: "/content/projects" },
  { key: "clients", label: "Clients", to: "/content/clients" },
  { key: "team", label: "Team members", to: "/content/team" },
  { key: "testimonials", label: "Testimonials", to: "/content/testimonials" },
  { key: "publishedPosts", label: "Published posts", to: "/content/blog" },
  { key: "media", label: "Images", to: "/media" },
  { key: "users", label: "Admin users", to: "/users" },
]

const greeting = () => {
  const h = new Date().getHours()
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening"
}

function QuickLink({ to, icon: Icon, title, text }: { to: string; icon: LucideIcon; title: string; text: string }) {
  return (
    <Link
      to={to}
      className="group flex items-start gap-3 rounded-2xl border border-border bg-card p-4 transition hover:border-primary-container-strong hover:bg-primary-container-pale/30 focus-visible:ring-3 focus-visible:ring-primary-container-pale focus-visible:outline-none"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-container-pale text-primary">
        <Icon className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-label-md">{title}</span>
        <span className="block text-body-sm text-on-surface-variant">{text}</span>
      </span>
      <ArrowRight className="mt-1 size-4 text-on-surface-muted transition group-hover:translate-x-0.5 group-hover:text-primary" />
    </Link>
  )
}

export function DashboardPage() {
  const { user, can } = useAuth()
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ["dashboard"], queryFn: () => apiData<Summary>("/admin/dashboard") })
  const creatable = NAV.flatMap((g) => g.items).filter((i) => i.createTo && i.module && can(i.module, "create")).slice(0, 4)

  return (
    <div className="flex flex-col gap-8">
      <section className="relative overflow-hidden rounded-[20px] bg-primary px-6 py-7 text-white sm:px-8 sm:py-9">
        <div className="pointer-events-none absolute top-6 -right-10 hidden w-72 flex-col gap-3 opacity-90 sm:flex" aria-hidden>
          <span className="h-9 rounded-[12px] bg-white/25" />
          <span className="-ml-6 h-9 rounded-[12px] bg-white/15" />
          <span className="-ml-12 h-9 rounded-[12px] bg-white/10" />
        </div>
        <p className="text-label-md text-primary-container">{greeting()},</p>
        <h1 className="mt-1 text-headline-md sm:text-headline-lg">{user?.name}</h1>
        <p className="mt-2 max-w-xl text-body-lg text-primary-container">
          {data?.counts.newMessages
            ? `You have ${data.counts.newMessages} new ${data.counts.newMessages === 1 ? "inquiry" : "inquiries"} waiting.`
            : "Everything on the website is managed from here."}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {data?.counts.newMessages ? (
            <Button asChild variant="secondary" className="bg-white text-primary hover:bg-primary-container-pale">
              <Link to="/messages?status=NEW">
                <Inbox /> Open inbox
              </Link>
            </Button>
          ) : null}
          <Button asChild variant="outline" className="border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white">
            <a href={WEBSITE_URL} target="_blank" rel="noopener noreferrer">
              <ExternalLink /> View website
            </a>
          </Button>
        </div>
      </section>

      {error ? (
        <ErrorState message={errorMessage(error)} onRetry={() => void refetch()} />
      ) : (
        <section aria-label="Content overview" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {STAT_CARDS.map((card) => {
            const value = data?.counts[card.key]
            if (!isLoading && (value === null || value === undefined)) return null
            return (
              <Link
                key={card.key}
                to={card.to}
                className="rounded-[20px] border border-border bg-card p-4 transition hover:border-primary-container-strong focus-visible:ring-3 focus-visible:ring-primary-container-pale focus-visible:outline-none sm:p-5"
              >
                <p className="text-label-sm text-on-surface-variant">{card.label}</p>
                {isLoading ? <Skeleton className="mt-2 h-8 w-12" /> : <p className="mt-1 text-headline-md text-on-surface tabular-nums">{value}</p>}
              </Link>
            )
          })}
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        {data?.recentMessages !== null && (
          <section className="overflow-hidden rounded-[20px] border border-border bg-card">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <h2 className="text-title-md">Recent inquiries</h2>
              <Link to="/messages?status=" className="text-label-sm text-primary hover:underline">
                View all
              </Link>
            </div>
            {isLoading ? (
              <div className="flex flex-col gap-3 p-5">
                {Array.from({ length: 4 }, (_, i) => (
                  <Skeleton key={i} className="h-10" />
                ))}
              </div>
            ) : data?.recentMessages?.length ? (
              <ul className="divide-y divide-border">
                {data.recentMessages.map((m) => (
                  <li key={m.id}>
                    <Link to={`/messages?status=`} className="flex items-center gap-3 px-5 py-3.5 hover:bg-surface-dim/60">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-surface-container text-on-surface-variant">
                        <Mail className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-label-md">{m.name}</span>
                        <span className="block truncate text-body-sm text-on-surface-muted">{m.service ?? m.email}</span>
                      </span>
                      <span className="flex shrink-0 flex-col items-end gap-1">
                        {m.status === "NEW" && <StatusBadge tone="primary">New</StatusBadge>}
                        <span className="text-caption text-on-surface-muted">{timeAgo(m.createdAt)}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 py-10 text-center text-body-md text-on-surface-variant">No inquiries yet.</p>
            )}
          </section>
        )}

        <section className="flex flex-col gap-3">
          <h2 className="text-title-md">Quick actions</h2>
          {creatable.map((i) => (
            <QuickLink key={i.createTo} to={i.createTo!} icon={Plus} title={`New ${(SINGULAR[i.label] ?? i.label).toLowerCase()}`} text={`Add to ${i.label}`} />
          ))}
          {can("pages") && <QuickLink to="/pages" icon={PanelsTopLeft} title="Edit page content & SEO" text="Hero text, sections, Google titles" />}
          {can("media") && <QuickLink to="/media" icon={Images} title="Media library" text="Upload logos and photos" />}
        </section>
      </div>
    </div>
  )
}
