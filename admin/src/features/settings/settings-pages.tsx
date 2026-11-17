import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLink } from "lucide-react"
import { useMemo } from "react"
import { useAuth } from "@/auth/auth-context"
import { ErrorState } from "@/components/admin/data-table"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { apiData, errorMessage, WEBSITE_URL } from "@/lib/api"
import type { EntityRecord } from "@/lib/types"
import type { FormSource } from "../resources/form-model"
import { SingletonForm } from "../resources/singleton-form"

const PHONE = /^\+?[\d\s()-]{6,20}$/

const SETTINGS_FORM: FormSource = {
  sections: [
    {
      title: "Brand",
      description: "Company name and headline used across the website, titles and footer.",
      fields: [
        { kind: "localized", name: "siteName", label: "Website name", required: true, placeholder: "Apex Digital" },
        { kind: "text", name: "legalName", label: "Legal company name", required: true, maxLength: 160, placeholder: "Apex Digital Solution" },
        { kind: "localized", name: "tagline", label: "Tagline", required: true, multiline: true, rows: 2, hint: "Also used as the default home page headline." },
      ],
    },
    {
      title: "Search & sharing defaults",
      description: "Used by pages that don’t set their own SEO title or description.",
      fields: [
        { kind: "localized", name: "defaultSeoTitle", label: "Default title", required: true, recommended: 60 },
        { kind: "localized", name: "defaultSeoDescription", label: "Default meta description", required: true, multiline: true, rows: 3, recommended: 155 },
        { kind: "localized", name: "seoKeywords", label: "Keywords", hint: "Comma separated. A minor signal — focus on great titles and descriptions." },
        {
          kind: "text",
          name: "googleSiteVerification",
          label: "Google Search Console verification",
          placeholder: "e.g. 1a2B3c…",
          hint: "The content value of the google-site-verification meta tag.",
          pattern: /^[\w-]+$/,
          patternMessage: "Letters, numbers, _ and - only",
        },
      ],
    },
    {
      title: "Footer",
      fields: [
        { kind: "localized", name: "footerText", label: "Footer text", multiline: true, rows: 2 },
        { kind: "localized", name: "copyrightText", label: "Copyright line", placeholder: "All rights reserved." },
      ],
    },
    {
      title: "Logos & icon",
      aside: true,
      fields: [
        { kind: "media", name: "logoId", relation: "logo", label: "Header logo", aspect: "logo", hint: "SVG recommended. Shown on light backgrounds." },
        { kind: "media", name: "footerLogoId", relation: "footerLogo", label: "Logo on dark", aspect: "logo", hint: "White version for the footer." },
        { kind: "media", name: "faviconId", relation: "favicon", label: "Favicon / app icon", aspect: "square", hint: "Square SVG or PNG (512×512). Shown in browser tabs and Google results." },
      ],
    },
    {
      title: "Social share image",
      aside: true,
      fields: [{ kind: "media", name: "ogImageId", relation: "ogImage", label: "Default image", aspect: "wide", hint: "1200×630, used when links are shared on Facebook, Telegram, Viber…" }],
    },
    {
      title: "Theme",
      aside: true,
      fields: [{ kind: "color", name: "primaryColor", label: "Brand colour", hint: "Primary colour of buttons and highlights on the website." }],
    },
  ],
}

const CONTACT_FORM: FormSource = {
  sections: [
    {
      title: "Contact details",
      columns: 2,
      fields: [
        { kind: "tags", name: "phones", label: "Phone numbers", placeholder: "+95 9 …", max: 5, full: true, hint: "Press Enter after each number." },
        { kind: "text", name: "email", label: "E-mail", inputType: "email", required: true, full: true },
        { kind: "localized", name: "address", label: "Address", multiline: true, rows: 2, full: true },
        { kind: "localized", name: "businessHours", label: "Business hours", full: true, placeholder: "Mon – Sat, 9:00 AM – 6:00 PM" },
      ],
    },
    {
      title: "Chat & “Start Project”",
      description: "The Start Project button on the website opens the Messenger link.",
      columns: 2,
      fields: [
        { kind: "text", name: "messengerUrl", label: "Facebook Messenger link", inputType: "url", placeholder: "https://m.me/your-page", full: true, hint: "Use https://m.me/<page-id or username>." },
        { kind: "text", name: "telegramUrl", label: "Telegram", inputType: "url", placeholder: "https://t.me/username" },
        { kind: "text", name: "viberNumber", label: "Viber number", placeholder: "+959…", pattern: PHONE, patternMessage: "Enter a phone number" },
      ],
    },
    {
      title: "Social profiles",
      columns: 2,
      fields: [
        { kind: "text", name: "facebookUrl", label: "Facebook", inputType: "url" },
        { kind: "text", name: "linkedinUrl", label: "LinkedIn", inputType: "url" },
        { kind: "text", name: "instagramUrl", label: "Instagram", inputType: "url" },
        { kind: "text", name: "youtubeUrl", label: "YouTube", inputType: "url" },
        { kind: "text", name: "tiktokUrl", label: "TikTok", inputType: "url" },
      ],
    },
    {
      title: "Map",
      aside: true,
      fields: [
        {
          kind: "text",
          name: "mapEmbedUrl",
          label: "Google Maps embed URL",
          inputType: "url",
          hint: "Google Maps › Share › Embed a map › copy the src=\"https://www.google.com/maps/embed?…\" value.",
        },
        { kind: "text", name: "latitude", label: "Latitude", placeholder: "16.8409", pattern: /^-?\d{1,2}(\.\d+)?$/, patternMessage: "e.g. 16.8409" },
        { kind: "text", name: "longitude", label: "Longitude", placeholder: "96.1735", pattern: /^-?\d{1,3}(\.\d+)?$/, patternMessage: "e.g. 96.1735" },
      ],
    },
  ],
}

const withCoords = (r: EntityRecord): EntityRecord => ({
  ...r,
  latitude: r.latitude ? String(Number(r.latitude)) : "",
  longitude: r.longitude ? String(Number(r.longitude)) : "",
})

function useSingleton(key: string, path: string) {
  const qc = useQueryClient()
  const query = useQuery({ queryKey: [key], queryFn: () => apiData<EntityRecord>(path) })
  const save = useMutation({
    mutationFn: (payload: Record<string, unknown>) => apiData<EntityRecord>(path, { method: "PATCH", body: payload }),
    onSuccess: (data) => {
      qc.setQueryData([key], data)
      void qc.invalidateQueries({ queryKey: ["brand"] })
    },
  })
  return { query, save }
}

function Loading() {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-96 rounded-[20px]" />
    </div>
  )
}

export function SiteSettingsPage() {
  const { can } = useAuth()
  const { query, save } = useSingleton("settings", "/admin/settings")
  if (query.isLoading) return <Loading />
  if (query.error || !query.data) return <ErrorState message={errorMessage(query.error)} onRetry={() => void query.refetch()} />
  return (
    <SingletonForm
      source={SETTINGS_FORM}
      record={query.data}
      onSave={(p) => save.mutateAsync(p)}
      readOnly={!can("settings", "update")}
      title="Site settings"
      description="Brand identity, logos and default SEO for the whole website."
      successMessage="Site settings saved — the website updates in a few seconds"
      headerActions={
        <Button asChild variant="outline">
          <a href={WEBSITE_URL} target="_blank" rel="noopener noreferrer">
            <ExternalLink /> Preview site
          </a>
        </Button>
      }
    />
  )
}

export function ContactInfoPage() {
  const { can } = useAuth()
  const { query, save } = useSingleton("contact-info", "/admin/contact-info")
  // Decimal coordinates arrive as strings like "16.8409000"; show them trimmed.
  const record = useMemo(() => (query.data ? withCoords(query.data) : null), [query.data])
  if (query.isLoading) return <Loading />
  if (query.error || !record) return <ErrorState message={errorMessage(query.error)} onRetry={() => void query.refetch()} />
  return (
    <SingletonForm
      source={CONTACT_FORM}
      record={record}
      onSave={async (p) => {
        const saved = await save.mutateAsync({ ...p, latitude: p.latitude || null, longitude: p.longitude || null })
        return withCoords(saved)
      }}
      readOnly={!can("contact_info", "update")}
      title="Contact info"
      description="How customers reach you: shown in the header, footer, contact page and the Start Project button."
    />
  )
}
