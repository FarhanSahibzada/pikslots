import { fileURLToPath } from "node:url"

/** @type {import('next').NextConfig} */
const nextConfig = {
  // The site is exported as plain files (`out/`) and served by a static file server:
  // there is no Node.js server in production. See packages/docs/Dockerfile.
  output: "export",
  // Each page is written as <path>/index.html, which any static server can serve.
  trailingSlash: true,
  transpilePackages: ["@workspace/ui"],
  turbopack: {
    root: fileURLToPath(new URL("../../../../", import.meta.url)),
  },
}

export default nextConfig
