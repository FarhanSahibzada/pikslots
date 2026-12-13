# Pikslots Documentation

The documentation now lives in the docs site, in [`packages/docs`](../packages/docs). It is the maintained source: it covers the whole codebase, includes the REST API reference generated from the API itself, and is where changes should go.

```bash
bunx nx run docs:dev                # http://localhost:4000
```

The pages are MDX files under [`packages/docs/apps/web/contents/en`](../packages/docs/apps/web/contents/en).

## Where each topic moved

| In this folder | In the docs site |
| --- | --- |
| [architecture.md](architecture.md) | `architecture/` — overview, clean architecture, request lifecycle, multi-tenancy, authentication, roles, availability, notifications, background jobs |
| [guides/getting-started.md](guides/getting-started.md) | `get-started/` — quick start, project structure, configuration, commands |
| [guides/backend-guide.md](guides/backend-guide.md) | `backend/` — overview, use cases, database, validation, caching, email, file uploads, audit log |
| [guides/frontend-guide.md](guides/frontend-guide.md) | `frontend/` — overview, routing, state and data, forms, public booking page, design system |
| [guides/adding-a-feature.md](guides/adding-a-feature.md) | `guides/adding-a-feature.mdx` |
| [api-endpoints.md](api-endpoints.md) | The API reference at `/reference`, generated from the OpenAPI document |
| [database-schema.md](database-schema.md) | `reference/database-schema.mdx` |

> The Markdown files in this folder are the earlier documentation and are no longer updated. Parts of them are out of date: for example they describe JWT bearer authentication and three database tables, while the application now uses cookie sessions and has sixteen tables. Prefer the docs site.
