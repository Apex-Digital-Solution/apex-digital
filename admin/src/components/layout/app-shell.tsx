import { useQuery } from "@tanstack/react-query"
import {
  Bell,
  ChevronDown,
  ExternalLink,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  UserRound,
} from "lucide-react"
import { useEffect, useState } from "react"
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router"
import { useAuth } from "@/auth/auth-context"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { apiData, WEBSITE_URL } from "@/lib/api"
import { initials, modKey } from "@/lib/format"
import { NAV, SINGULAR } from "@/lib/navigation"
import { cn } from "@/lib/utils"
import { BrandLogo } from "./brand-logo"
import { CommandPalette } from "./command-palette"

const COLLAPSE_KEY = "apex-admin:sidebar-collapsed"

function useUnreadCount() {
  const { can } = useAuth()
  const enabled = can("messages")
  const { data } = useQuery({
    queryKey: ["messages", "counts"],
    queryFn: () => apiData<{ new: number }>("/admin/messages/counts"),
    enabled,
    refetchInterval: 60_000,
  })
  return enabled ? (data?.new ?? 0) : 0
}

/** `SidebarSearch`: a button that opens the command palette (40px, 10px radius). */
function SidebarSearch({ collapsed, onOpen }: { collapsed: boolean; onOpen(): void }) {
  if (collapsed) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            onClick={onOpen}
            aria-label="Search (Ctrl+K)"
            className="mx-auto grid size-10 cursor-pointer place-items-center rounded-[10px] text-on-surface-variant transition-colors hover:bg-surface-container focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none"
          >
            <Search className="size-4" />
          </button>
        </TooltipTrigger>
        <TooltipContent side="right">Search · {modKey}K</TooltipContent>
      </Tooltip>
    )
  }
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex h-10 w-full cursor-pointer items-center gap-2.5 rounded-[10px] border border-input bg-surface px-3 text-left text-on-surface-muted transition-colors hover:border-outline-variant focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary-container-pale focus-visible:outline-none"
    >
      <Search className="size-4 text-on-surface-variant" />
      <span className="flex-1 text-[13px]">Search…</span>
      <kbd className="rounded-md border border-border bg-surface-container px-1.5 py-0.5 text-[10px] font-semibold text-on-surface-variant">
        {modKey}K
      </kbd>
    </button>
  )
}

function CreateMenu({ collapsed }: { collapsed: boolean }) {
  const { can } = useAuth()
  const navigate = useNavigate()
  const items = NAV.flatMap((g) => g.items).filter((i) => i.createTo && i.module && can(i.module, "create"))
  if (!items.length) return null

  const trigger = collapsed ? (
    <Button variant="pos" size="icon" className="mx-auto" aria-label="Create new">
      <Plus />
    </Button>
  ) : (
    <Button variant="pos" className="w-full justify-between pr-3 pl-4 text-[14px]">
      <span className="flex items-center gap-2">
        <Plus className="size-4" /> Create new
      </span>
      <ChevronDown className="size-4 opacity-80" />
    </Button>
  )

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent align="start" side={collapsed ? "right" : "bottom"} className="w-56">
        {items.map((item) => (
          <DropdownMenuItem key={item.createTo} onSelect={() => void navigate(item.createTo!)}>
            <item.icon />
            New {SINGULAR[item.label] ?? item.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function SidebarNav({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?(): void }) {
  const { can } = useAuth()
  const unread = useUnreadCount()

  return (
    <nav aria-label="Main" className="flex flex-col gap-5 px-4 pb-6">
      {NAV.map((group) => {
        const items = group.items.filter((i) => !i.module || can(i.module))
        if (!items.length) return null
        return (
          <div key={group.label} className="flex flex-col gap-1">
            {!collapsed && (
              <p className="px-3 pb-1 text-caption tracking-wide text-on-surface-muted uppercase">{group.label}</p>
            )}
            {items.map((item) => {
              const badge = item.to === "/messages" && unread > 0 ? unread : null
              const link = (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    cn(
                      "group relative flex h-10 items-center gap-3 rounded-[10px] px-3 text-label-md font-medium text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface",
                      collapsed && "justify-center px-0",
                      isActive && "bg-primary-container-pale font-semibold text-on-primary-container hover:bg-primary-container-pale",
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && !collapsed && (
                        <span className="absolute top-2 bottom-2 -left-4 w-1 rounded-r-full bg-primary" aria-hidden />
                      )}
                      <item.icon className={cn("size-[18px] shrink-0", isActive && "text-primary")} />
                      {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
                      {badge !== null && (
                        <span
                          className={cn(
                            "grid min-w-5 place-items-center rounded-full bg-primary px-1.5 text-[10px] font-bold text-white",
                            collapsed && "absolute top-1 right-1 h-4 min-w-4 px-1",
                          )}
                        >
                          {badge > 99 ? "99+" : badge}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              )
              return collapsed ? (
                <Tooltip key={item.to}>
                  <TooltipTrigger asChild>{link}</TooltipTrigger>
                  <TooltipContent side="right">{item.label}</TooltipContent>
                </Tooltip>
              ) : (
                link
              )
            })}
          </div>
        )
      })}
    </nav>
  )
}

function UserMenu() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  if (!user) return null
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex cursor-pointer items-center gap-2.5 rounded-full py-1 pr-2 pl-1 transition-colors hover:bg-surface-container focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none"
          aria-label="Account menu"
        >
          <Avatar className="size-8">
            <AvatarFallback className="bg-primary-container text-[12px] font-bold text-on-primary-container">
              {initials(user.name)}
            </AvatarFallback>
          </Avatar>
          <span className="hidden text-left leading-tight sm:block">
            <span className="block text-label-sm font-semibold text-on-surface">{user.name}</span>
            <span className="block text-caption text-on-surface-muted">{user.roleName}</span>
          </span>
          <ChevronDown className="hidden size-4 text-on-surface-muted sm:block" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="font-normal">
          <p className="text-label-md text-on-surface">{user.name}</p>
          <p className="truncate text-body-sm text-on-surface-muted">{user.email}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => void navigate("/profile")}>
          <UserRound /> My profile
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href={WEBSITE_URL} target="_blank" rel="noopener noreferrer">
            <ExternalLink /> Open website
          </a>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={() => void logout()}>
          <LogOut /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function SidebarBody({
  collapsed,
  onSearch,
  onNavigate,
}: {
  collapsed: boolean
  onSearch(): void
  onNavigate?(): void
}) {
  return (
    <>
      <div className={cn("flex flex-col gap-5 px-4 pt-2 pb-5", collapsed && "items-center")}>
        <SidebarSearch collapsed={collapsed} onOpen={onSearch} />
        <CreateMenu collapsed={collapsed} />
      </div>
      <ScrollArea className="min-h-0 flex-1">
        <SidebarNav collapsed={collapsed} onNavigate={onNavigate} />
      </ScrollArea>
    </>
  )
}

export function AppShell() {
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(COLLAPSE_KEY) === "1"
    } catch {
      return false
    }
  })
  const unread = useUnreadCount()
  const location = useLocation()

  useEffect(() => {
    try {
      localStorage.setItem(COLLAPSE_KEY, collapsed ? "1" : "0")
    } catch {
      /* storage unavailable */
    }
  }, [collapsed])

  // ⌘K / Ctrl+K opens the command palette from anywhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setPaletteOpen((o) => !o)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const [path, setPath] = useState(location.pathname)
  if (path !== location.pathname) {
    setPath(location.pathname)
    setMobileOpen(false)
  }

  return (
    <div className="min-h-dvh bg-background">
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-200 lg:flex",
          collapsed ? "w-[76px]" : "w-[270px]",
        )}
      >
        <div className={cn("flex h-16 shrink-0 items-center justify-between gap-2 pr-3 pl-6", collapsed && "justify-center px-0")}>
          {!collapsed && (
            <Link to="/" aria-label="Dashboard" className="min-w-0">
              <BrandLogo />
            </Link>
          )}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setCollapsed((c) => !c)}
                className="shrink-0 text-on-surface-variant"
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                aria-expanded={!collapsed}
              >
                {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">{collapsed ? "Expand sidebar" : "Collapse sidebar"}</TooltipContent>
          </Tooltip>
        </div>
        <SidebarBody collapsed={collapsed} onSearch={() => setPaletteOpen(true)} />
      </aside>

      {/* Mobile drawer */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="flex w-[290px] flex-col gap-0 p-0 sm:max-w-[290px]">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SheetDescription className="sr-only">Admin navigation menu</SheetDescription>
          <div className="flex h-16 items-center px-6">
            <BrandLogo />
          </div>
          <SidebarBody
            collapsed={false}
            onSearch={() => {
              setMobileOpen(false)
              setPaletteOpen(true)
            }}
            onNavigate={() => setMobileOpen(false)}
          />
        </SheetContent>
      </Sheet>

      <div className={cn("flex min-h-dvh flex-col transition-[padding] duration-200", collapsed ? "lg:pl-[76px]" : "lg:pl-[270px]")}>
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-surface/90 px-4 backdrop-blur sm:px-6 lg:px-8">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <Menu />
          </Button>
          <Link to="/" className="lg:hidden" aria-label="Dashboard">
            <BrandLogo showLabel={false} />
          </Link>
          <div className="flex-1" />
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setPaletteOpen(true)} aria-label="Search">
            <Search />
          </Button>
          <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
            <a href={WEBSITE_URL} target="_blank" rel="noopener noreferrer">
              <ExternalLink /> View website
            </a>
          </Button>
          {unread > 0 && (
            <Button asChild variant="ghost" size="icon" className="relative" aria-label={`${unread} new messages`}>
              <Link to="/messages?status=NEW">
                <Bell />
                <span className="absolute top-1.5 right-1.5 size-2.5 rounded-full bg-danger ring-2 ring-surface" />
              </Link>
            </Button>
          )}
          <UserMenu />
        </header>

        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </div>
  )
}
