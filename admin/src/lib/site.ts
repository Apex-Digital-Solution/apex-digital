import { useQuery } from "@tanstack/react-query"
import { apiData } from "./api"

interface PublicSite {
  settings: {
    siteName: string
    legalName: string
    logo: { url: string } | null
    favicon: { url: string } | null
  }
}

/** Brand name + logo for the admin chrome, read from the public site endpoint. */
export function useBrand() {
  const { data } = useQuery({
    queryKey: ["brand"],
    queryFn: () => apiData<PublicSite>("/public/site", { query: { locale: "en" } }),
    staleTime: 5 * 60_000,
  })
  return {
    name: data?.settings.siteName ?? "Apex Digital",
    logoUrl: data?.settings.logo?.url ?? null,
    faviconUrl: data?.settings.favicon?.url ?? null,
  }
}
