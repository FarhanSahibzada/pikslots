import { fileURLToPath } from "node:url"

/** @type {import('next').NextConfig} */
const nextConfig = {
  // The site is exported as plain files (`out/`) and served by a static file server:
  // there is no Node.js server in production. See packages/docs/Dockerfile.
  output: "export",
  // Each page is written as <path>/index.html, which any static server can serve.
  trailingSlash: true,
  transpilePackages: ["@workspace/ui"],
  experimental: {
    // The root layout sits under app/[lang], so the 404 page for unmatched URLs is its own
    // document: app/global-not-found.tsx, exported as 404.html.
    globalNotFound: true,
  },
  turbopack: {
    root: fileURLToPath(new URL("../../../../", import.meta.url)),
  },
}

export default nextConfig
