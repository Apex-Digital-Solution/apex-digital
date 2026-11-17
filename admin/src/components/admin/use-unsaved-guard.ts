import { useCallback, useEffect, useRef } from "react"
import { useBlocker } from "react-router"

/**
 * Warns before leaving a form with unsaved changes (in-app navigation and tab close).
 * Call the returned `allowNavigation()` right before an intentional redirect (after save/delete).
 */
export function useUnsavedChangesGuard(dirty: boolean) {
  const bypass = useRef(false)
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) => dirty && !bypass.current && currentLocation.pathname !== nextLocation.pathname,
  )

  useEffect(() => {
    if (blocker.state !== "blocked") return
    if (window.confirm("You have unsaved changes. Leave this page and discard them?")) blocker.proceed()
    else blocker.reset()
  }, [blocker])

  useEffect(() => {
    if (!dirty) return
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener("beforeunload", onBeforeUnload)
    return () => window.removeEventListener("beforeunload", onBeforeUnload)
  }, [dirty])

  return useCallback(() => {
    bypass.current = true
    setTimeout(() => (bypass.current = false), 0)
  }, [])
}

/** Component form of the guard, for forms that only sometimes own the page (only one blocker may exist). */
export function NavigationGuard({ dirty }: { dirty: boolean }) {
  useUnsavedChangesGuard(dirty)
  return null
}
