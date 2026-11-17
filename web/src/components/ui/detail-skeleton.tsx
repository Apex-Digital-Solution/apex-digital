import { Container } from "./section-heading"

/** Instant placeholder shown while a detail page streams in. */
export function DetailSkeleton() {
  return (
    <div className="pt-32 pb-24 lg:pt-40" aria-busy="true">
      <Container className="max-w-[880px] animate-pulse">
        <div className="h-4 w-32 rounded-full bg-surface-container" />
        <div className="mt-10 h-14 w-4/5 rounded-2xl bg-surface-container" />
        <div className="mt-4 h-14 w-3/5 rounded-2xl bg-surface-container" />
        <div className="mt-8 h-5 w-2/3 rounded-full bg-surface-container" />
        <div className="mt-14 aspect-[16/8] rounded-[28px] bg-surface-container" />
      </Container>
    </div>
  )
}
