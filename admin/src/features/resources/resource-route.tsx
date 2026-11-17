import { useParams } from "react-router"
import { RequirePermission } from "@/auth/require-auth"
import { NotFound } from "@/components/admin/not-found"
import { RESOURCES } from "./configs"
import { ResourceEditorPage } from "./resource-editor-page"
import { ResourceListPage } from "./resource-list-page"

/** /content/:resource(/:id) → the configured collection, guarded by its module permission. */
export function ResourceRoute({ editor }: { editor?: boolean }) {
  const { resource = "" } = useParams()
  const config = RESOURCES[resource]
  if (!config) return <NotFound />
  return (
    <RequirePermission module={config.module}>
      {editor ? <ResourceEditorPage key={resource} config={config} /> : <ResourceListPage key={resource} config={config} />}
    </RequirePermission>
  )
}
