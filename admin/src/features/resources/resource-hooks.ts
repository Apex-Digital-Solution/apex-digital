import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { apiData, errorMessage, request } from "@/lib/api"
import type { EntityRecord, Paginated } from "@/lib/types"
import type { ResourceConfig } from "./types"

export function useResourceList(config: ResourceConfig, query: Record<string, string | number | undefined>) {
  return useQuery({
    queryKey: [config.key, "list", query],
    queryFn: () => request<Paginated<EntityRecord>>(config.endpoint, { query }),
    placeholderData: keepPreviousData,
  })
}

export function useResourceRecord(config: ResourceConfig, id: number | null) {
  return useQuery({
    queryKey: [config.key, "detail", id],
    queryFn: () => apiData<EntityRecord>(`${config.endpoint}/${id}`),
    enabled: id !== null,
  })
}

export function useResourceMutations(config: ResourceConfig) {
  const qc = useQueryClient()
  const invalidate = () => qc.invalidateQueries({ queryKey: [config.key] })

  const save = useMutation({
    mutationFn: ({ id, payload }: { id: number | null; payload: Record<string, unknown> }) =>
      id === null
        ? apiData<EntityRecord>(config.endpoint, { method: "POST", body: payload })
        : apiData<EntityRecord>(`${config.endpoint}/${id}`, { method: "PATCH", body: payload }),
    onSuccess: (_row, vars) => {
      void invalidate()
      toast.success(vars.id === null ? `${config.singular} created` : `${config.singular} saved`)
    },
  })

  const patch = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Record<string, unknown> }) =>
      apiData<EntityRecord>(`${config.endpoint}/${id}`, { method: "PATCH", body: payload }),
    onSuccess: () => void invalidate(),
    onError: (err) => toast.error(errorMessage(err)),
  })

  const remove = useMutation({
    mutationFn: (id: number) => apiData(`${config.endpoint}/${id}`, { method: "DELETE" }),
    onSuccess: (_data, id) => {
      // drop the deleted record's cache instead of re-fetching it (which would 404)
      qc.removeQueries({ queryKey: [config.key, "detail", id] })
      void qc.invalidateQueries({ queryKey: [config.key, "list"] })
      toast.success(`${config.singular} deleted`)
    },
    onError: (err) => toast.error(errorMessage(err)),
  })

  const reorder = useMutation({
    mutationFn: (ids: number[]) => apiData(`${config.endpoint}/reorder`, { method: "PATCH", body: { ids } }),
    onSuccess: () => {
      void invalidate()
      toast.success("Display order saved")
    },
    onError: (err) => toast.error(errorMessage(err)),
  })

  return { save, patch, remove, reorder }
}
