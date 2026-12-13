# Pikslots Docs

The developer documentation for [Pikslots](https://github.com/AfaqJaved/pikslots), the open-source scheduling platform: architecture, backend and frontend guides, the REST API reference and the database schema.

It is a Next.js site. Pages are MDX, the API reference is generated from the API's own OpenAPI document, and the diagrams are components, so everything can be themed and translated.

## Run it

From the repository root:

```bash
bun install
bunx nx run docs:dev -- -p 3001     # http://localhost:3001 (the API uses 3000)
```

| Command | Does |
| --- | --- |
| `bunx nx run docs:dev` | Start the site in watch mode. Builds the vendored packages first. |
| `bunx nx run docs:build` | Production build. Every page is rendered, so a broken MDX file fails here. |
| `bunx nx run docs:start` | Serve the production build |
| `bunx nx run docs:lint` | ESLint |
| `bunx nx run docs:typecheck` | TypeScript |
| `bunx nx run docs:openapi:sync` | Refresh the API reference from a running API |

Set `DOCS_URL` at build time to the site's public origin (default `https://docs.pikslots.com`). It is used for canonical links and `llms.txt`.

## Where things are

```
packages/docs/
├── apps/web/                   The site
│   ├── contents/
│   │   ├── en/                 The pages (MDX), one folder per sidebar section
│   │   └── openapi/            Snapshot of the API's OpenAPI document
│   ├── dictionaries/en.json    Every short text outside the pages
│   ├── app/[lang]/             Routes: home, /docs, /reference
│   ├── components/             Layout, MDX blocks and diagrams
│   ├── lib/                    Languages, navigation, search index, llms.txt
│   ├── scripts/sync-openapi.mjs
│   └── proxy.ts                Sends URLs without a language code to the reader's language
└── packages/                   Vendored Ariadocs libraries the site is built on
    ├── lib-mdx, lib-openapi, lib-components, lib-core
    └── ui, eslint-config, typescript-config
```

## Writing

Add a page by creating an `.mdx` file under `apps/web/contents/en/<section>/` and listing it in that folder's `_meta.json`. Search, the sidebar, previous and next links and `llms.txt` pick it up.

Pages can use callouts, cards, steps, tabs and a set of diagram components (tiers, sequence, flow, rings, the package graph and the database relationship map). The site documents them, with live examples, in **Guides → Writing docs** (`contents/en/guides/writing-docs.mdx`).

## The API reference

`/reference` is generated from `apps/web/contents/openapi/pikslots.json`. After changing endpoints, DTOs or Swagger decorators, start the API with `ENABLE_API_DOCS=true` and run:

```bash
bunx nx run docs:openapi:sync
API_URL=https://api.example.com bunx nx run docs:openapi:sync   # from another API
```

The script fetches `/api-json` and tidies it for publication: it describes the real cookie authentication, marks the public routes, gives operations readable ids, and names and orders the tags.

## Languages

The site is built to be translated. Every URL starts with a language code (`/en/docs/…`), interface text comes from `dictionaries/<language>.json`, and pages live in `contents/<language>/`. A language can be switched on before any page is translated: untranslated pages show the English text with a notice.

It ships in English. To add Russian or another language, follow **Guides → Translating the docs** (`contents/en/guides/translating-the-docs.mdx`). In short:

1. Add the code to `locales` and `localeNames` in `apps/web/lib/i18n.ts`.
2. Copy `dictionaries/en.json`, translate it, and register it in `apps/web/lib/dictionary.ts`.
3. Create `contents/<code>/` and translate pages into it one at a time.

## Design

The theme mirrors the product and the marketing site: indigo primary, amber accent, purple-tinted neutrals and square corners. Tokens are in `apps/web/app/site.css`; fonts are set in `apps/web/app/[lang]/layout.tsx` (Inter, Bricolage Grotesque for headings, Fira Code, and Roboto Bold for the wordmark).

## Built on Ariadocs

The site is built with [Ariadocs](https://github.com/nisabmohd/Aria-Docs) by Nisab Mohd (MIT). Its packages are vendored in `packages/` and consumed as workspace packages; `skills/` holds its agent skills, and `PUBLISH.md` and the READMEs inside `packages/lib-*` are upstream documents about those libraries. See `LICENSE.txt`.

```bash
bunx nx run-many -t test -p "@ariadocs/*"     # the vendored packages' own tests
```
