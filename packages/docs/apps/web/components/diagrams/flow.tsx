import { Children, isValidElement, type ReactElement, type ReactNode } from "react"
import { ArrowRight } from "lucide-react"
import { cn } from "@ariadocs/components"
import { TONE_BAR, TONE_TEXT, type Tone } from "./frame"

/**
 * A numbered pipeline of cards. The order is carried by the numbers, so it reads
 * correctly however the grid wraps.
 *
 * <Flow columns="3">
 *   <FlowStep title="Use case interface" tag="domain" tone="brand" meta="usecases/update.x.usecase.ts">…</FlowStep>
 * </Flow>
 */
const COLUMNS = { "2": "sm:grid-cols-2", "3": "sm:grid-cols-2 lg:grid-cols-3", "4": "sm:grid-cols-2 lg:grid-cols-4", "5": "sm:grid-cols-3 lg:grid-cols-5", "6": "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6" }

interface FlowStepProps {
  title: string
  /** A small label above the title, e.g. the package a step happens in. */
  tag?: string
  /** A file path or other technical label, set in mono. */
  meta?: string
  tone?: Tone
  children?: ReactNode
}

/* Data-only: <Flow> reads the props. */
export function FlowStep(props: FlowStepProps) {
  void props
  return null
}

export function Flow({ columns = "3", numbered = "true", children }: { columns?: keyof typeof COLUMNS; numbered?: "true" | "false"; children?: ReactNode }) {
  const steps = (Children.toArray(children).filter(isValidElement) as ReactElement<FlowStepProps>[]).map((element) => element.props)
  return (
    <ol className={cn("grid list-none gap-2.5 p-0", COLUMNS[columns])}>
      {steps.map((step, index) => {
        const tone = step.tone ?? "neutral"
        return (
          <li key={index} className="bg-background relative flex flex-col border p-3 pt-3.5">
            <span className={cn("absolute inset-x-0 top-0 h-[3px]", TONE_BAR[tone])} aria-hidden />
            <div className="flex items-center gap-2">
              {numbered === "true" ? (
                <span className="text-muted-foreground font-mono text-[10.5px] font-semibold">{String(index + 1).padStart(2, "0")}</span>
              ) : null}
              {step.tag !== undefined ? (
                <span className={cn("font-mono text-[10px] font-semibold tracking-[0.1em] uppercase", TONE_TEXT[tone])}>{step.tag}</span>
              ) : null}
              {index < steps.length - 1 ? <ArrowRight className="text-muted-foreground/60 ml-auto size-3.5" aria-hidden /> : null}
            </div>
            <p className="mt-1.5 text-[13px] leading-5 font-semibold">{step.title}</p>
            {step.meta !== undefined ? <p className="text-muted-foreground mt-0.5 font-mono text-[10.5px] leading-4 break-words">{step.meta}</p> : null}
            {step.children !== undefined ? <p className="text-muted-foreground mt-1.5 text-[12px] leading-[1.5]">{step.children}</p> : null}
          </li>
        )
      })}
    </ol>
  )
}
