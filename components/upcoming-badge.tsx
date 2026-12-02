export function UpcomingBadge() {
  return (
    <span className="inline-flex w-fit items-center gap-2 whitespace-nowrap rounded-full border border-purple-400/40 bg-purple-500/15 px-3 py-1 text-xs font-medium text-purple-200">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-purple-400 motion-reduce:animate-none" aria-hidden="true" />
      Upcoming
    </span>
  )
}
