"use client"

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { CornerDownLeft, FileText, Hash, Search } from "lucide-react"
import { cn, MethodBadge } from "@ariadocs/components"
import { clip, currentPage, neutralPath, track } from "@/lib/analytics"
import { format } from "@/lib/dictionary"
import type { SearchEntry } from "@/lib/search-index"
import { useI18n } from "./i18n-provider"

/** Downloaded once per page load, the first time search is opened or its button is hovered. */
let cache: { src: string; entries: Promise<SearchEntry[]> } | undefined

function loadIndex(src: string): Promise<SearchEntry[]> {
  if (cache?.src !== src) {
    const entries = fetch(src)
      .then((response) => (response.ok ? (response.json() as Promise<SearchEntry[]>) : []))
      .catch(() => {
        cache = undefined // let the next open try again
        return [] as SearchEntry[]
      })
    cache = { src, entries }
  }
  return cache.entries
}

const SearchContext = createContext<{ open: () => void; warm: () => void }>({ open: () => {}, warm: () => {} })

/**
 * Holds the ⌘K dialog; any `SearchButton` below can open it. `src` is the language's static
 * search index (/en/search.json), fetched on demand so pages stay small.
 */
export function SearchProvider({ src, children }: { src: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [entries, setEntries] = useState<SearchEntry[] | undefined>(undefined)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setOpen((value) => {
          if (!value) track("search_open", { source: "shortcut", page: currentPage() })
          return !value
        })
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  useEffect(() => {
    if (!open) return
    let current = true
    void loadIndex(src).then((loaded) => {
      if (current) setEntries(loaded)
    })
    return () => {
      current = false
    }
  }, [open, src])

  const context = useMemo(
    () => ({
      open: () => {
        track("search_open", { source: "button", page: currentPage() })
        setOpen(true)
      },
      warm: () => void loadIndex(src),
    }),
    [src]
  )

  return (
    <SearchContext.Provider value={context}>
      {children}
      {open ? <SearchDialog entries={entries ?? []} loading={entries === undefined} onClose={() => setOpen(false)} /> : null}
    </SearchContext.Provider>
  )
}

export function SearchButton({ compact = false, className }: { compact?: boolean; className?: string }) {
  const { open, warm } = useContext(SearchContext)
  const { t } = useI18n()

  if (compact) {
    return (
      <button
        type="button"
        aria-label={t.search.label}
        onClick={open}
        onPointerEnter={warm}
        onFocus={warm}
        className={cn(
          "text-muted-foreground hover:text-foreground inline-flex size-10 items-center justify-center transition-colors",
          className
        )}
      >
        <Search className="size-[18px]" />
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={open}
      onPointerEnter={warm}
      onFocus={warm}
      className={cn(
        "text-muted-foreground hover:text-foreground bg-background flex h-9 w-full items-center gap-2 border px-2.5 text-[13px] transition-colors hover:border-[var(--brand-line)]",
        className
      )}
    >
      <Search className="size-[15px]" />
      <span className="flex-1 text-left">{t.search.label}</span>
      <kbd className="text-muted-foreground border px-1 font-mono text-[10px] leading-4">⌘K</kbd>
    </button>
  )
}

const KIND_RANK = { page: 0, endpoint: 1, heading: 2 } as const

function SearchDialog({ entries, loading, onClose }: { entries: SearchEntry[]; loading: boolean; onClose: () => void }) {
  const [query, setQuery] = useState("")
  const [active, setActive] = useState(0)
  const router = useRouter()
  const { t } = useI18n()
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const terms = useMemo(() => query.trim().toLowerCase().split(/\s+/).filter(Boolean), [query])

  const results = useMemo(() => {
    if (terms.length === 0) return entries.filter((entry) => entry.kind === "page").slice(0, 8)
    return entries
      .map((entry) => {
        const title = entry.title.toLowerCase()
        const text = `${title} ${entry.group ?? ""} ${entry.section} ${entry.keywords ?? ""}`.toLowerCase()
        if (!terms.every((term) => text.includes(term))) return undefined
        const first = terms[0] ?? ""
        const titleScore = title.startsWith(first) ? 0 : title.includes(first) ? 2 : 6
        return { entry, score: titleScore + KIND_RANK[entry.kind] }
      })
      .filter((item) => item !== undefined)
      .sort((a, b) => a.score - b.score)
      .slice(0, 40)
      .map((item) => item.entry)
  }, [entries, terms])

  useEffect(() => setActive(0), [query])

  // Record a query once the reader pauses on it, not every keystroke.
  useEffect(() => {
    const text = query.trim().toLowerCase()
    if (loading || text.length < 2) return
    const timer = window.setTimeout(() => {
      track("search_query", { query: clip(text, 60), results: results.length })
      if (results.length === 0) track("search_no_results", { query: clip(text, 60) })
    }, 1200)
    return () => window.clearTimeout(timer)
  }, [query, results.length, loading])
  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" })
  }, [active])

  const go = (entry?: SearchEntry) => {
    if (entry === undefined) return
    const [path = "", hash] = entry.href.split("#")
    track("search_select", {
      query: clip(query.trim().toLowerCase(), 60),
      to: `${neutralPath(path)}${hash === undefined ? "" : `#${hash}`}`,
      kind: entry.kind,
      position: results.indexOf(entry) + 1,
    })
    onClose()
    router.push(entry.href)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-[12vh]" role="dialog" aria-modal="true" aria-label={t.search.label}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" onClick={onClose} />
      <div className="bg-popover text-popover-foreground relative w-full max-w-xl overflow-hidden border shadow-2xl">
        <div className="flex items-center gap-2 border-b px-4">
          <Search className="size-4 text-[var(--brand)]" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault()
                setActive((i) => Math.min(i + 1, results.length - 1))
              } else if (event.key === "ArrowUp") {
                event.preventDefault()
                setActive((i) => Math.max(i - 1, 0))
              } else if (event.key === "Enter") {
                go(results[active])
              } else if (event.key === "Escape") {
                onClose()
              }
            }}
            aria-label={t.search.label}
            placeholder={t.search.placeholder}
            className="placeholder:text-muted-foreground h-12 flex-1 bg-transparent text-sm outline-none"
          />
          <kbd className="text-muted-foreground border px-1.5 font-mono text-[10px]">Esc</kbd>
        </div>
        {terms.length === 0 ? (
          <p className="text-muted-foreground px-5 pt-3 font-mono text-[10px] tracking-[0.12em] uppercase">{t.search.suggested}</p>
        ) : null}
        <ul ref={listRef} className="max-h-[55vh] overflow-y-auto p-2">
          {loading ? (
            <li className="text-muted-foreground px-3 py-8 text-center text-sm" aria-busy="true">
              …
            </li>
          ) : results.length === 0 ? (
            <li className="text-muted-foreground px-3 py-8 text-center text-sm">
              {terms.length === 0 ? "" : format(t.search.noResults, { query })}
            </li>
          ) : (
            results.map((entry, index) => (
              <li key={entry.href} data-index={index}>
                <button
                  type="button"
                  onMouseMove={() => setActive(index)}
                  onClick={() => go(entry)}
                  className={cn(
                    "flex w-full items-center gap-3 px-3 py-2 text-left text-sm",
                    index === active ? "bg-[var(--brand-soft)] text-foreground" : "text-muted-foreground"
                  )}
                >
                  {entry.badge !== undefined ? (
                    <MethodBadge method={entry.badge} size="sm" variant="text" />
                  ) : entry.kind === "heading" ? (
                    <Hash className="size-4 shrink-0 opacity-60" />
                  ) : (
                    <FileText className="size-4 shrink-0 opacity-60" />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="text-foreground block truncate">{entry.title}</span>
                    <span className="block truncate text-xs">
                      {entry.section}
                      {entry.group !== undefined ? ` · ${entry.group}` : ""}
                    </span>
                  </span>
                  {index === active ? <CornerDownLeft className="size-3.5 opacity-60" /> : null}
                </button>
              </li>
            ))
          )}
        </ul>
        <div className="text-muted-foreground flex gap-4 border-t px-4 py-2 font-mono text-[10px]">
          <span>↑↓ {t.search.hintNavigate}</span>
          <span>↵ {t.search.hintOpen}</span>
          <span>esc {t.search.hintClose}</span>
        </div>
      </div>
    </div>
  )
}
