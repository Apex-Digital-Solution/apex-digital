import { FileQuestion } from "lucide-react"
import { Link } from "react-router"
import { Button } from "@/components/ui/button"

export function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-24 text-center">
      <div className="grid size-14 place-items-center rounded-2xl bg-surface-container text-on-surface-variant">
        <FileQuestion className="size-7" />
      </div>
      <h1 className="text-title-lg">Page not found</h1>
      <p className="text-on-surface-variant">The page you’re looking for doesn’t exist or was moved.</p>
      <Button asChild variant="outline">
        <Link to="/">Back to dashboard</Link>
      </Button>
    </div>
  )
}
