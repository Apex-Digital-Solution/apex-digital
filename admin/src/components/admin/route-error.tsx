import { AlertTriangle, RotateCcw } from "lucide-react"
import { isRouteErrorResponse, Link, useRouteError } from "react-router"
import { Button } from "@/components/ui/button"

/** Friendly fallback for unexpected errors in a screen (instead of a blank page). */
export function RouteError() {
  const error = useRouteError()
  const message = isRouteErrorResponse(error) ? `${error.status} ${error.statusText}` : error instanceof Error ? error.message : "Unknown error"
  // a stale chunk after a deploy: reloading fetches the new build
  const staleChunk = /dynamically imported module|Failed to fetch/i.test(message)

  return (
    <div className="grid min-h-dvh place-items-center bg-background px-6">
      <div className="flex max-w-md flex-col items-center gap-4 text-center">
        <div className="grid size-14 place-items-center rounded-2xl bg-danger-container text-danger">
          <AlertTriangle className="size-7" />
        </div>
        <h1 className="text-title-lg">{staleChunk ? "A new version is available" : "Something went wrong"}</h1>
        <p className="text-on-surface-variant">
          {staleChunk ? "Reload the page to continue." : "This screen hit an unexpected error. Your saved content is safe."}
        </p>
        {!staleChunk && import.meta.env.DEV && <pre className="max-w-full overflow-x-auto rounded-xl bg-surface-container p-3 text-left text-body-sm">{message}</pre>}
        <div className="flex gap-2">
          <Button onClick={() => window.location.reload()}>
            <RotateCcw /> Reload
          </Button>
          <Button asChild variant="outline">
            <Link to="/">Dashboard</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
