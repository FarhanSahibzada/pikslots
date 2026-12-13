"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu } from "lucide-react"
import { Docs } from "@ariadocs/components"
import type { NavItem } from "@ariadocs/core"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@workspace/ui/components/sheet"
import { site } from "@/lib/site"
import { useI18n } from "./i18n-provider"
import { GitHubIcon } from "./icons"
import { LanguageSwitcher } from "./language-switcher"
import { Logo } from "./logo"
import { SearchButton } from "./search"
import { ThemeToggle } from "./theme-toggle"

function SidebarBody({ items, onNavigate }: { items: NavItem[]; onNavigate?: () => void }) {
  const pathname = usePathname()
  const { t, href } = useI18n()

  return (
    <div className="flex h-full flex-col">
      <div className="space-y-4 px-4 pt-5 pb-4">
        <Link href={href("/")} onClick={onNavigate} aria-label={t.nav.home} className="flex px-2">
          <Logo label={t.nav.docs} />
        </Link>
        <SearchButton />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-6">
        <Docs.Nav items={items} activeHref={pathname} linkAs={Link} onNavigate={onNavigate} />
      </div>
      <div className="space-y-2 border-t px-4 py-3">
        <LanguageSwitcher className="px-2" />
        <div className="flex items-center justify-between px-2">
          <a
            href={site.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.nav.github}
            className="text-muted-foreground hover:text-foreground -ml-2 inline-flex size-9 items-center justify-center transition-colors"
          >
            <GitHubIcon />
          </a>
          <ThemeToggle />
        </div>
      </div>
    </div>
  )
}

/** Desktop: sticky sidebar. Mobile: a top bar with search and a drawer. */
export function DocsSidebar({ items }: { items: NavItem[] }) {
  const [open, setOpen] = useState(false)
  const { t, href } = useI18n()

  return (
    <>
      <aside className="sticky top-0 hidden h-dvh border-r bg-[var(--canvas)] lg:block">
        <SidebarBody items={items} />
      </aside>

      <header className="bg-background/90 sticky top-0 z-30 flex h-14 items-center gap-1 border-b pr-2 pl-4 backdrop-blur lg:hidden">
        <Link href={href("/")} aria-label={t.nav.home} className="flex flex-1">
          <Logo label={t.nav.docs} />
        </Link>
        <SearchButton compact />
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            aria-label={t.nav.openNavigation}
            data-menu-toggle
            className="text-muted-foreground hover:text-foreground inline-flex size-10 items-center justify-center"
          >
            <Menu className="size-[18px]" />
          </SheetTrigger>
          <SheetContent side="left" className="w-[19rem] gap-0 p-0">
            <SheetHeader className="sr-only">
              <SheetTitle>{t.nav.navigation}</SheetTitle>
            </SheetHeader>
            <SidebarBody items={items} onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
      </header>
    </>
  )
}
