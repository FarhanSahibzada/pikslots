import type { ReactNode } from "react"
import { cn } from "@ariadocs/components"
import { Icon } from "../icon"
import { TONE_BAR, TONE_TEXT, type Tone } from "./frame"

/**
 * Layered system diagrams: stacked tiers of nodes with labelled wires between them.
 *
 * <Tiers>
 *   <Tier label="Clients"><Node title="Customers" meta="{slug}.example.com" icon="users" /></Tier>
 *   <Wires><Wire label="HTTPS" /></Wires>
 *   <Tier label="packages/ui" tone="brand" columns="1">…</Tier>
 * </Tiers>
 */
export function Tiers({ children }: { children?: ReactNode }) {
  return <div className="mx-auto flex max-w-3xl flex-col">{children}</div>
}

const COLUMNS = { "1": "", "2": "sm:grid-cols-2", "3": "sm:grid-cols-3", "4": "grid-cols-2 sm:grid-cols-4" }

export function Tier({
  label,
  meta,
  tone = "neutral",
  columns = "2",
  children,
}: {
  label: string
  meta?: string
  tone?: Tone
  columns?: keyof typeof COLUMNS
  children?: ReactNode
}) {
  return (
    <section className="bg-background relative border">
      <span className={cn("absolute inset-y-0 left-0 w-[3px]", TONE_BAR[tone])} aria-hidden />
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 border-b px-4 py-2 pl-5">
        <h4 className={cn("font-mono text-[11px] font-semibold tracking-[0.08em] uppercase", TONE_TEXT[tone])}>{label}</h4>
        {meta !== undefined ? <p className="text-muted-foreground text-[11.5px]">{meta}</p> : null}
      </header>
      <div className={cn("grid gap-2.5 p-3 pl-4", COLUMNS[columns])}>{children}</div>
    </section>
  )
}

export function Node({
  title,
  meta,
  icon,
  tone = "neutral",
  children,
}: {
  title: string
  /** A short technical label under the title, set in mono: a URL, a library, a file. */
  meta?: string
  icon?: string
  /** "brand" fills the node with indigo to mark the heart of the diagram. */
  tone?: "neutral" | "brand"
  children?: ReactNode
}) {
  const filled = tone === "brand"
  return (
    <div className={cn("flex gap-3 border p-3", filled ? "border-transparent bg-[var(--brand-700)] text-white" : "bg-[var(--canvas)]")}>
      {icon !== undefined ? (
        <span
          className={cn(
            "flex size-8 shrink-0 items-center justify-center border",
            filled ? "border-white/25 bg-white/10 text-white" : "bg-background text-[var(--brand)]"
          )}
        >
          <Icon name={icon} className="size-4" />
        </span>
      ) : null}
      <div className="min-w-0">
        <p className="text-[13px] leading-5 font-semibold">{title}</p>
        {meta !== undefined ? (
          <p className={cn("font-mono text-[10.5px] leading-4 break-words", filled ? "text-white/75" : "text-muted-foreground")}>{meta}</p>
        ) : null}
        {children !== undefined ? (
          <p className={cn("mt-1 text-[12px] leading-[1.45]", filled ? "text-white/85" : "text-muted-foreground")}>{children}</p>
        ) : null}
      </div>
    </div>
  )
}

/** The gap between two tiers. Holds one `<Wire>` per connection. */
export function Wires({ children }: { children?: ReactNode }) {
  return <div className="flex justify-around gap-2 px-4">{children}</div>
}

export function Wire({
  label,
  kind = "sync",
  dir = "down",
}: {
  label?: string
  /** "async" draws a dashed line: queues, events, websockets. */
  kind?: "sync" | "async"
  dir?: "down" | "up" | "both"
}) {
  const line = cn("w-0 flex-1 border-l", kind === "async" ? "border-dashed border-[var(--amber-strong)]" : "border-[var(--brand)]")
  const head = cn("size-0 border-x-[4px] border-x-transparent", kind === "async" ? "text-[var(--amber-strong)]" : "text-[var(--brand)]")
  return (
    <div className="flex min-h-14 flex-col items-center">
      {dir !== "down" ? <span className={cn(head, "border-b-[6px] border-b-current")} aria-hidden /> : null}
      <span className={cn(line, "min-h-2")} aria-hidden />
      {label !== undefined ? (
        <span className="bg-background text-foreground border px-1.5 py-0.5 text-center font-mono text-[10.5px] leading-4">{label}</span>
      ) : null}
      <span className={cn(line, "min-h-2")} aria-hidden />
      {dir !== "up" ? <span className={cn(head, "border-t-[6px] border-t-current")} aria-hidden /> : null}
    </div>
  )
}
