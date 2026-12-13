import { Children, isValidElement, type ReactElement, type ReactNode } from "react"
import { RotateCw } from "lucide-react"
import { cn } from "@ariadocs/components"

/**
 * A sequence diagram drawn with CSS grid: one column per actor, one row per message.
 *
 * <Sequence>
 *   <Actor id="ui" label="Browser" meta="SvelteKit" />
 *   <Actor id="api" label="API" />
 *   <Phase title="Sign in" />
 *   <Message from="ui" to="api" label="POST /users/login" />
 *   <Message from="api" to="ui" kind="reply" label="Set-Cookie: jid" />
 *   <Message from="api" to="api" label="Validate the DTO" />
 * </Sequence>
 */
interface ActorProps {
  id: string
  label: string
  meta?: string
}
interface MessageProps {
  from: string
  to: string
  label: string
  /** A second line in mono: a function, a SQL statement, a key. */
  detail?: string
  /** "reply" is a dashed return arrow; "async" is a dashed amber arrow (queues, events). */
  kind?: "call" | "reply" | "async"
}
interface PhaseProps {
  title: string
}

/* Data-only: <Sequence> reads the props. */
export function Actor(props: ActorProps) {
  void props
  return null
}
/* Data-only: <Sequence> reads the props. */
export function Message(props: MessageProps) {
  void props
  return null
}
/* Data-only: <Sequence> reads the props. */
export function Phase(props: PhaseProps) {
  void props
  return null
}

const KIND = {
  call: { line: "border-[var(--brand)]", text: "text-[var(--brand)]" },
  reply: { line: "border-dashed border-[var(--muted-foreground)]", text: "text-[var(--muted-foreground)]" },
  async: { line: "border-dashed border-[var(--amber-strong)]", text: "text-[var(--amber-strong)]" },
}

export function Sequence({ children }: { children?: ReactNode }) {
  const items = (Children.toArray(children).filter(isValidElement) as ReactElement<Record<string, unknown>>[]).map(
    (element) => element.props
  )
  const actors = items.filter((props) => "id" in props) as unknown as ActorProps[]
  const rows = items.filter((props) => !("id" in props)) as unknown as (MessageProps | PhaseProps)[]
  const column = new Map(actors.map((actor, index) => [actor.id, index]))
  const columns = { gridTemplateColumns: `repeat(${actors.length}, minmax(0, 1fr))` }
  let step = 0

  return (
    <div style={{ minWidth: `${actors.length * 6.6}rem` }}>
      <div className="grid" style={columns}>
        {actors.map((actor) => (
          <div key={actor.id} className="bg-background mx-1.5 border border-b-2 border-b-[var(--brand)] px-2 py-2 text-center">
            <p className="text-[12.5px] leading-4 font-semibold">{actor.label}</p>
            {actor.meta !== undefined ? <p className="text-muted-foreground mt-0.5 font-mono text-[10px] leading-3">{actor.meta}</p> : null}
          </div>
        ))}
      </div>

      <div className="relative pt-2 pb-3">
        {/* Lifelines */}
        <div className="absolute inset-0 grid" style={columns} aria-hidden>
          {actors.map((actor) => (
            <div key={actor.id} className="mx-auto h-full w-0 border-l border-dashed border-[var(--foreground)]/20" />
          ))}
        </div>

        {rows.map((row, index) => {
          if ("title" in row) {
            return (
              <div key={index} className="relative mt-4 mb-1 flex items-center gap-2 first:mt-1">
                <span className="bg-foreground text-background px-1.5 py-0.5 font-mono text-[10px] font-medium tracking-[0.1em] uppercase">
                  {row.title}
                </span>
                <span className="h-px flex-1 bg-[var(--foreground)]/15" />
              </div>
            )
          }

          step += 1
          const from = column.get(row.from) ?? 0
          const to = column.get(row.to) ?? 0
          const number = (
            <span className="bg-background mr-1.5 inline-flex size-4 shrink-0 items-center justify-center border font-mono text-[9.5px] leading-none font-semibold">
              {step}
            </span>
          )

          if (from === to) {
            return (
              <div key={index} className="relative grid py-1.5" style={columns}>
                <div style={{ gridColumn: from + 1 }} className="flex justify-center px-1">
                  <div className="bg-background flex max-w-full items-start border border-dashed px-2 py-1 text-[11.5px] leading-4">
                    {number}
                    <span className="min-w-0">
                      <RotateCw className="text-muted-foreground mr-1 inline size-3 -translate-y-px" aria-hidden />
                      {row.label}
                      {row.detail !== undefined ? <span className="text-muted-foreground block font-mono text-[10px]">{row.detail}</span> : null}
                    </span>
                  </div>
                </div>
              </div>
            )
          }

          const low = Math.min(from, to)
          const span = Math.abs(to - from) + 1
          const kind = KIND[row.kind ?? "call"]
          const rightward = to > from
          return (
            <div key={index} className="relative grid py-1.5" style={columns}>
              <div style={{ gridColumn: `${low + 1} / span ${span}`, marginInline: `${50 / span}%` }}>
                <p className="flex items-start justify-center px-2 text-center text-[11.5px] leading-4">
                  {number}
                  <span className="bg-[var(--canvas)] px-1">{row.label}</span>
                </p>
                <div className={cn("relative mt-1 flex items-center", kind.text)}>
                  {!rightward ? <span className="size-0 border-y-[4px] border-r-[7px] border-y-transparent border-r-current" /> : null}
                  <span className={cn("h-0 flex-1 border-t-[1.5px]", kind.line)} />
                  {rightward ? <span className="size-0 border-y-[4px] border-l-[7px] border-y-transparent border-l-current" /> : null}
                </div>
                {row.detail !== undefined ? (
                  <p className="text-muted-foreground mt-0.5 text-center font-mono text-[10px] leading-4">
                    <span className="bg-[var(--canvas)] px-1">{row.detail}</span>
                  </p>
                ) : null}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
