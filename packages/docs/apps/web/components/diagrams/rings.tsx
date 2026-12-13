import type { ReactNode } from "react"
import { cn } from "@ariadocs/components"

/**
 * Nested boxes for "what may depend on what": the innermost ring is the core.
 *
 * <Ring title="Delivery" meta="packages/api" items="Controllers, DTOs">
 *   <Ring title="Domain" tone="brand" items="Entities, Use cases" />
 * </Ring>
 */
export function Ring({
  title,
  meta,
  items,
  note,
  tone = "neutral",
  children,
}: {
  title: string
  meta?: string
  /** Comma-separated things that live in this ring, shown as chips. */
  items?: string
  note?: string
  tone?: "neutral" | "brand"
  children?: ReactNode
}) {
  const filled = tone === "brand"
  return (
    <div className={cn("border p-3 sm:p-4", filled ? "border-transparent bg-[var(--brand-700)] text-white" : "bg-background/80")}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
        <p className="text-[13px] font-semibold">{title}</p>
        {meta !== undefined ? <p className={cn("font-mono text-[10.5px]", filled ? "text-white/75" : "text-muted-foreground")}>{meta}</p> : null}
      </div>
      {items !== undefined ? (
        <ul className="mt-2 flex list-none flex-wrap gap-1.5 p-0">
          {items.split(",").map((item) => (
            <li
              key={item}
              className={cn("border px-1.5 py-0.5 font-mono text-[10.5px] leading-4", filled ? "border-white/25 bg-white/10" : "bg-[var(--canvas)] text-muted-foreground")}
            >
              {item.trim()}
            </li>
          ))}
        </ul>
      ) : null}
      {note !== undefined ? <p className={cn("mt-2 text-[12px] leading-[1.5]", filled ? "text-white/85" : "text-muted-foreground")}>{note}</p> : null}
      {children !== undefined ? <div className="mt-3">{children}</div> : null}
    </div>
  )
}
