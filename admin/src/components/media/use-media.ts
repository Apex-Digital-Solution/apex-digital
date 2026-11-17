import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { apiData, errorMessage, request } from "@/lib/api"
import type { Media, Paginated } from "@/lib/types"

export const ACCEPTED_IMAGES = "image/jpeg,image/png,image/webp,image/avif,image/gif,image/svg+xml"
export const MAX_UPLOAD_MB = Number(import.meta.env.VITE_UPLOAD_MAX_MB ?? 5)

export function useMediaList(params: { page: number; pageSize: number; search?: string; kind?: string }) {
  return useQuery({
    queryKey: ["media", params],
    queryFn: () => request<Paginated<Media>>("/admin/media", { query: params }),
    placeholderData: keepPreviousData,
  })
}

/** Uploads one file; validates size/type client-side for a fast, friendly error. */
export function useUploadMedia() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ file, altEn, altMy }: { file: File; altEn?: string; altMy?: string }) => {
      if (file.size > MAX_UPLOAD_MB * 1024 * 1024) throw new Error(`${file.name} is larger than ${MAX_UPLOAD_MB} MB`)
      if (file.type && !ACCEPTED_IMAGES.split(",").includes(file.type)) throw new Error(`${file.name} is not a supported image`)
      const form = new FormData()
      form.append("file", file)
      if (altEn) form.append("altEn", altEn)
      if (altMy) form.append("altMy", altMy)
      return apiData<Media>("/admin/media", { method: "POST", form })
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["media"] }),
    onError: (err) => toast.error(errorMessage(err)),
  })
}
