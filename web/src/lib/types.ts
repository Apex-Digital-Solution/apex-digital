/** Public API shapes (already localised to a single string per field). */

export interface Media {
  id: number
  url: string
  mimeType: string
  width: number | null
  height: number | null
  alt: string | null
}

export interface SectionItem {
  title?: string
  description?: string
  icon?: string | null
  value?: string | null
  url?: string | null
}

export interface Section {
  key: string
  eyebrow?: string | null
  title?: string | null
  subtitle?: string | null
  body?: string | null
  ctaLabel?: string | null
  ctaUrl?: string | null
  secondaryCtaLabel?: string | null
  secondaryCtaUrl?: string | null
  items?: SectionItem[] | null
  image?: Media | null
}

export interface Page {
  key: string
  navLabel: string
  seoTitle: string
  seoDescription: string
  updatedAt: string
  ogImage: Media | null
  sections: Record<string, Section | undefined>
}

export interface Site {
  locale: "en" | "my"
  settings: {
    siteName: string
    legalName: string
    tagline: string
    logo: Media | null
    footerLogo: Media | null
    favicon: Media | null
    ogImage: Media | null
    primaryColor: string
    defaultSeoTitle: string
    defaultSeoDescription: string
    seoKeywords: string | null
    footerText: string | null
    copyrightText: string | null
    googleSiteVerification: string | null
  }
  contact: {
    phones: string[]
    email: string
    address: string | null
    businessHours: string | null
    telegramUrl: string | null
    viberNumber: string | null
    messengerUrl: string | null
    facebookUrl: string | null
    linkedinUrl: string | null
    instagramUrl: string | null
    youtubeUrl: string | null
    tiktokUrl: string | null
    mapEmbedUrl: string | null
    latitude: string | null
    longitude: string | null
  }
  navigation: { key: string; navLabel: string; showInNav: boolean; sortOrder: number }[]
  services: { slug: string; title: string; icon: string | null }[]
}

export interface ServiceCard {
  id: number
  slug: string
  title: string
  summary: string
  icon: string | null
  features: string[] | null
  image: Media | null
}

export interface ServiceDetail extends ServiceCard {
  description: string
  seoTitle: string | null
  seoDescription: string | null
  updatedAt: string
}

export interface ProjectCard {
  id: number
  slug: string
  title: string
  summary: string
  highlights: string[] | null
  techStack: string[] | null
  liveUrl: string | null
  year: number | null
  isFeatured: boolean
  cover: Media | null
  service: { slug: string; title: string } | null
  client: { name: string; websiteUrl: string | null; logo: Media | null } | null
}

export interface Client {
  id: number
  name: string
  websiteUrl: string | null
  industry: string | null
  logo: Media | null
}

export interface ApproachStep {
  id: number
  title: string
  description: string
  deliverables: string[] | null
  icon: string | null
}

export interface TeamMember {
  id: number
  name: string
  position: string
  bio: string | null
  photo: Media | null
  linkedinUrl: string | null
  email: string | null
}

export interface Testimonial {
  id: number
  quote: string
  authorName: string
  authorRole: string
  company: string | null
  rating: number
  avatar: Media | null
}

export interface Stat {
  id: number
  value: number
  prefix: string | null
  suffix: string | null
  label: string
}

export interface Faq {
  id: number
  question: string
  answer: string
}

export interface PostCard {
  id: number
  slug: string
  title: string
  excerpt: string
  tags: string[] | null
  publishedAt: string
  updatedAt: string
  cover: Media | null
  author: { name: string } | null
}

export interface PostDetail extends PostCard {
  content: string
  seoTitle: string | null
  seoDescription: string | null
}
