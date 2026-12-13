"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { ThumbsDown, ThumbsUp } from "lucide-react"
import { neutralPath, track } from "@/lib/analytics"
import { useI18n } from "./i18n-provider"

/** "Was this page helpful?" at the end of a page. The answer is recorded as an Umami event. */
export function PageFeedback() {
  const pathname = usePathname()
  const { t } = useI18n()
  const [answer, setAnswer] = useState<boolean | undefined>(undefined)

  // A new page gets a new question.
  useEffect(() => setAnswer(undefined), [pathname])

  const send = (helpful: boolean) => {
    setAnswer(helpful)
    track("page_feedback", { page: neutralPath(pathname), helpful })
  }

  const button =
    "inline-flex h-8 items-center gap-1.5 border px-3 text-[13px] transition-colors hover:border-[var(--brand-line)] hover:bg-[var(--brand-soft)]"

  return (
    <div className="not-prose text-muted-foreground mt-14 flex min-h-8 flex-wrap items-center gap-3 border-t pt-6 text-sm" aria-live="polite">
      {answer === undefined ? (
        <>
          <span>{t.page.feedbackQuestion}</span>
          <button type="button" onClick={() => send(true)} className={button}>
            <ThumbsUp className="size-3.5" />
            {t.page.feedbackYes}
          </button>
          <button type="button" onClick={() => send(false)} className={button}>
            <ThumbsDown className="size-3.5" />
            {t.page.feedbackNo}
          </button>
        </>
      ) : (
        <span className="text-foreground">{t.page.feedbackThanks}</span>
      )}
    </div>
  )
}
