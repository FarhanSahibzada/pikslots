"use client"

import { Children, isValidElement, useState, type ReactElement, type ReactNode } from "react"
import { CodeTabs } from "@ariadocs/components"

/** One panel of `<Tabs>`. */
export function Tab({ children }: { value: string; children?: ReactNode }) {
  return <>{children}</>
}

/**
 * Tabs around code blocks in MDX:
 *
 * <Tabs items="Docker, Host">
 *   <Tab value="Docker">```bash …```</Tab>
 *   <Tab value="Host">```bash …```</Tab>
 * </Tabs>
 */
export function Tabs({ items, children }: { items: string; children?: ReactNode }) {
  const labels = items.split(",").map((item) => item.trim())
  const [value, setValue] = useState(labels[0] ?? "")
  const panels = Children.toArray(children).filter(
    (child): child is ReactElement<{ value: string; children?: ReactNode }> => isValidElement(child)
  )
  const current = panels.find((panel) => panel.props.value === value) ?? panels[0]

  return (
    <div className="not-prose my-6 overflow-hidden border bg-[var(--aria-code-background)] [&_.rehype-code-title]:hidden [&_[data-slot=pre]_pre]:m-0 [&_[data-slot=pre]_pre]:border-0 [&_pre]:overflow-x-auto [&_pre]:p-4 [&_pre]:font-mono [&_pre]:text-[13px] [&_pre]:leading-relaxed">
      <div className="flex h-10 items-center border-b pl-1">
        <CodeTabs label="Code" value={value} options={labels.map((label) => ({ value: label, label }))} onChange={setValue} />
      </div>
      <div role="tabpanel">{current?.props.children}</div>
    </div>
  )
}
