import { defaultLocale, LOCALE_COOKIE, locales } from "@/lib/i18n"

/**
 * A page for a URL without a language code, such as `/` or `/docs/get-started/quick-start`.
 *
 * The site is static, so nothing on the server can pick a language. This page does it in the
 * browser: the language the reader chose with the switcher, else the first browser language
 * the docs exist in, else English. Then it goes to the same path under that language.
 * Without JavaScript, the link and the meta refresh lead to the English page.
 */
export function LocaleRedirect({ path }: { path: string }) {
  const fallback = `/${defaultLocale}${path}`
  const script = `(function () {
  var locales = ${JSON.stringify(locales)};
  var locale = ${JSON.stringify(defaultLocale)};
  var saved = document.cookie.match(/(?:^|; )${LOCALE_COOKIE}=([^;]+)/);
  if (saved && locales.indexOf(saved[1]) !== -1) {
    locale = saved[1];
  } else {
    var wanted = navigator.languages || [navigator.language || ""];
    for (var i = 0; i < wanted.length; i++) {
      var code = String(wanted[i]).toLowerCase().split("-")[0];
      if (locales.indexOf(code) !== -1) { locale = code; break; }
    }
  }
  location.replace("/" + locale + location.pathname + location.search + location.hash);
})();`

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: script }} />
      <noscript>
        <meta httpEquiv="refresh" content={`0; url=${fallback}`} />
      </noscript>
      <p style={{ fontFamily: "system-ui, sans-serif", padding: "2rem" }}>
        <a href={fallback}>Pikslots Docs</a>
      </p>
    </>
  )
}
