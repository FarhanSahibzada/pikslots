import type { ReactNode } from "react"
import { Languages } from "lucide-react"
import { Docs } from "@ariadocs/components"
import type { TocItem } from "@ariadocs/core"
import type { Dictionary } from "@/lib/dictionary"
import type { PageLink } from "@/lib/navigation"
import { PageFeedback } from "./page-feedback"
import { PageNav } from "./page-footer"

/** An MDX page: section label, title row, content, previous/next, and the table of contents. */
export function MdxPage({
  title,
  description,
  section,
  toc,
  editUrl,
  previous,
  next,
  untranslated = false,
  dictionary,
  children,
}: {
  title?: string
  description?: string
  /** The sidebar section the page belongs to, shown above the title. */
  section?: string
  toc: TocItem[]
  editUrl?: string
  previous?: PageLink
  next?: PageLink
  /** True when the page has no translation and the English text is shown instead. */
  untranslated?: boolean
  dictionary: Dictionary
  children: ReactNode
}) {
  const t = dictionary.page
  return (
    <div className="mx-auto flex max-w-[76rem] justify-center gap-14 px-5 pt-10 pb-24 sm:px-10 lg:pt-14">
      <article className="w-full max-w-3xl min-w-0">
        {untranslated ? (
          <div data-untranslated className="mb-8 flex gap-3 border border-[var(--brand-line)] bg-[var(--brand-soft)] p-4 text-sm">
            <Languages className="mt-0.5 size-4 shrink-0 text-[var(--brand)]" />
            <p>
              <strong className="font-medium">{t.untranslatedTitle}.</strong>{" "}
              <span className="text-muted-foreground">{t.untranslatedBody}</span>{" "}
              {editUrl !== undefined ? (
                <a href={editUrl} target="_blank" rel="noopener noreferrer" data-track="help-translate" className="font-medium text-[var(--brand)] underline underline-offset-4">
                  {t.helpTranslate}
                </a>
              ) : null}
            </p>
          </div>
        ) : null}
        {section !== undefined ? (
          <p className="mb-3 flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.14em] text-[var(--brand)] uppercase">
            <span className="size-1.5 bg-[var(--amber)]" aria-hidden />
            {section}
          </p>
        ) : null}
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          {title !== undefined ? <Docs.Page.Title>{title}</Docs.Page.Title> : null}
          {editUrl !== undefined && !untranslated ? (
            <a
              href={editUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-track="edit-page"
              className="text-muted-foreground hover:text-foreground text-[13px] transition-colors"
            >
              {t.editOnGithub}
            </a>
          ) : null}
        </div>
        {description !== undefined ? <Docs.Page.Description>{description}</Docs.Page.Description> : null}
        <Docs.Page.Content>{children}</Docs.Page.Content>
        <PageFeedback />
        <PageNav previous={previous} next={next} labels={{ previous: t.previous, next: t.next }} />
      </article>
      <aside className="sticky top-14 hidden h-fit w-52 shrink-0 xl:block">
        <Docs.Toc items={toc} title={t.onThisPage} />
      </aside>
    </div>
  )
}
