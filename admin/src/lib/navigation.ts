import {
  BarChart3,
  Building2,
  FileText,
  Footprints,
  HelpCircle,
  Images,
  Inbox,
  LayoutDashboard,
  type LucideIcon,
  MessageSquareQuote,
  Newspaper,
  PanelsTopLeft,
  Phone,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  UsersRound,
  FolderKanban,
} from "lucide-react"
import type { PermissionModule } from "./types"

export interface NavItem {
  label: string
  to: string
  icon: LucideIcon
  module?: PermissionModule
  /** Resource key when the item has a "create" action for the quick menu. */
  createTo?: string
  keywords?: string
}

export interface NavGroup {
  label: string
  items: NavItem[]
}

export const NAV: NavGroup[] = [
  {
    label: "Overview",
    items: [{ label: "Dashboard", to: "/", icon: LayoutDashboard, keywords: "home overview" }],
  },
  {
    label: "Website",
    items: [
      { label: "Pages & SEO", to: "/pages", icon: PanelsTopLeft, module: "pages", keywords: "seo hero sections meta" },
      { label: "Services", to: "/content/services", icon: Sparkles, module: "services", createTo: "/content/services/new" },
      { label: "Approach", to: "/content/approach", icon: Footprints, module: "approach", createTo: "/content/approach/new", keywords: "process steps" },
      { label: "Projects", to: "/content/projects", icon: FolderKanban, module: "projects", createTo: "/content/projects/new", keywords: "portfolio work" },
      { label: "Clients", to: "/content/clients", icon: Building2, module: "clients", createTo: "/content/clients/new", keywords: "logos" },
      { label: "Team", to: "/content/team", icon: UsersRound, module: "team", createTo: "/content/team/new", keywords: "people members" },
      { label: "Testimonials", to: "/content/testimonials", icon: MessageSquareQuote, module: "testimonials", createTo: "/content/testimonials/new", keywords: "reviews quotes" },
      { label: "Stats", to: "/content/stats", icon: BarChart3, module: "stats", createTo: "/content/stats/new", keywords: "numbers counters" },
      { label: "FAQs", to: "/content/faqs", icon: HelpCircle, module: "faqs", createTo: "/content/faqs/new", keywords: "questions" },
      { label: "Blog", to: "/content/blog", icon: Newspaper, module: "blog", createTo: "/content/blog/new", keywords: "posts articles insights" },
    ],
  },
  {
    label: "Library",
    items: [{ label: "Media", to: "/media", icon: Images, module: "media", keywords: "images uploads files" }],
  },
  {
    label: "Settings",
    items: [
      { label: "Site Settings", to: "/settings", icon: Settings, module: "settings", keywords: "brand logo colour seo" },
      { label: "Contact Info", to: "/contact-info", icon: Phone, module: "contact_info", keywords: "phone email telegram viber messenger" },
    ],
  },
  {
    label: "Inbox",
    items: [{ label: "Messages", to: "/messages", icon: Inbox, module: "messages", keywords: "inquiries contact form leads" }],
  },
  {
    label: "Administration",
    items: [
      { label: "Users", to: "/users", icon: Users, module: "users", keywords: "accounts staff" },
      { label: "Roles & Permissions", to: "/roles", icon: ShieldCheck, module: "roles", keywords: "access" },
    ],
  },
]

export const PROFILE_ITEM: NavItem = { label: "My Profile", to: "/profile", icon: FileText, keywords: "password account" }

/** Singular nouns for "New …" actions. */
export const SINGULAR: Record<string, string> = {
  Services: "Service",
  Approach: "Approach step",
  Projects: "Project",
  Clients: "Client",
  Team: "Team member",
  Testimonials: "Testimonial",
  Stats: "Stat",
  FAQs: "FAQ",
  Blog: "Blog post",
}
