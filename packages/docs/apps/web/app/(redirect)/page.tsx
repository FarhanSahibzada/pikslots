import { LocaleRedirect } from "@/components/locale-redirect"

/** `/` → `/en/` (or the reader's language). */
export default function RootRedirect() {
  return <LocaleRedirect path="/" />
}
