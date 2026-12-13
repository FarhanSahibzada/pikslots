import type { ReactNode } from "react"
import { cn } from "@ariadocs/components"

/**
 * The frame every diagram sits in: a graph-paper surface, an optional title bar and a caption.
 * All text is passed in from the MDX page, so diagrams are translated with the page.
 */
export function Diagram({
  title,
  caption,
  scroll = false,
  children,
}: {
  title?: string
  caption?: string
  /** Let wide diagrams scroll sideways on small screens instead of squeezing. */
  scroll?: boolean
  children?: ReactNode
}) {
  return (
    <figure className="not-prose my-8">
      <div className="diagram-surface border">
        {title !== undefined ? (
          <div className="bg-background/70 text-muted-foreground flex items-center gap-2 border-b px-4 py-2 font-mono text-[10.5px] font-medium tracking-[0.14em] uppercase">
            <span className="size-1.5 bg-[var(--amber)]" aria-hidden />
            {title}
          </div>
        ) : null}
        <div className={cn("p-4 sm:p-6", scroll && "overflow-x-auto")}>{children}</div>
      </div>
      {caption !== undefined ? <figcaption className="text-muted-foreground mt-2.5 text-[13px] leading-relaxed">{caption}</figcaption> : null}
    </figure>
  )
}

export type Tone = "neutral" | "brand" | "amber" | "green" | "muted"

export const TONE_BAR: Record<Tone, string> = {
  neutral: "bg-[var(--foreground)]/25",
  brand: "bg-[var(--brand)]",
  amber: "bg-[var(--amber)]",
  green: "bg-emerald-500",
  muted: "bg-[var(--border)]",
}

export const TONE_TEXT: Record<Tone, string> = {
  neutral: "text-muted-foreground",
  brand: "text-[var(--brand)]",
  amber: "text-amber-600 dark:text-[var(--amber)]",
  green: "text-emerald-600 dark:text-emerald-400",
  muted: "text-muted-foreground",
}
