import { cn } from "@ariadocs/components"

/**
 * The Pikslots wordmark, as in the product (packages/ui/src/lib/components/pikslots-logo.svelte):
 * Roboto Bold, an indigo "p", and the picked slot in amber as the dot on the i.
 * It scales with font-size.
 *
 * A dotless ı carries the amber square. In Roboto Bold the ı stem spans 0.065–0.21em across
 * and its top sits 0.69em above the box bottom, so the square matches the stem's width and
 * floats 0.1em above it.
 */
export function Wordmark({ tone = "brand", className }: { tone?: "brand" | "inherit"; className?: string }) {
  return (
    <span
      role="img"
      aria-label="Pikslots"
      className={cn("inline-block leading-none font-bold whitespace-nowrap", className)}
      style={{ fontFamily: "var(--font-logo), var(--font-sans), sans-serif", letterSpacing: "-0.05em" }}
    >
      <span aria-hidden>
        <span className={cn(tone === "brand" && "text-[var(--brand-700)] dark:text-[var(--brand-300)]")}>p</span>
        <span className="relative inline-block">
          ı<span className="absolute bottom-[0.79em] left-[0.065em] size-[0.145em] bg-[var(--amber)]" />
        </span>
        kslots
      </span>
    </span>
  )
}

/** Wordmark plus a small "Docs" tag: the logo of this site. */
export function Logo({ label, className }: { label: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Wordmark className="text-[1.45rem]" />
      <span className="text-muted-foreground border px-1.5 py-0.5 font-mono text-[10px] leading-none font-medium tracking-[0.12em] uppercase">
        {label}
      </span>
    </span>
  )
}
