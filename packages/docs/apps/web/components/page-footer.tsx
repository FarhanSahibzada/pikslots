import Link from "next/link"
import { ArrowLeft, ArrowRight } from "lucide-react"
import type { PageLink } from "@/lib/navigation"

/** Previous / Next cards at the end of a page. */
export function PageNav({
  previous,
  next,
  labels,
}: {
  previous?: PageLink
  next?: PageLink
  labels: { previous: string; next: string }
}) {
  if (previous === undefined && next === undefined) return null
  const card = "group flex flex-col gap-1 border px-4 py-3.5 transition-colors hover:border-[var(--brand-line)] hover:bg-[var(--brand-soft)]"

  return (
    <nav aria-label="Pagination" className="not-prose mt-16 grid gap-3 sm:grid-cols-2">
      {previous !== undefined ? (
        <Link href={previous.href} data-pagination="previous" className={card}>
          <span className="text-muted-foreground font-mono text-[11px] tracking-[0.08em] uppercase">{labels.previous}</span>
          <span className="flex items-center gap-2 font-medium">
            <ArrowLeft className="size-4 text-[var(--brand)] transition-transform group-hover:-translate-x-0.5" />
            {previous.title}
          </span>
        </Link>
      ) : (
        <span className="hidden sm:block" />
      )}
      {next !== undefined ? (
        <Link href={next.href} data-pagination="next" className={`${card} items-end text-right`}>
          <span className="text-muted-foreground font-mono text-[11px] tracking-[0.08em] uppercase">{labels.next}</span>
          <span className="flex items-center gap-2 font-medium">
            {next.title}
            <ArrowRight className="size-4 text-[var(--brand)] transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>
      ) : null}
    </nav>
  )
}
