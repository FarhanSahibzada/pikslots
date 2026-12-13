#!/usr/bin/env node
/**
 * Replaces identical files in the export with hard links to one copy.
 *
 * Next.js writes the data of each shared layout into every page's folder, and each page's own
 * data twice, so a large part of the export is repeated byte for byte. Hard links keep every
 * path working while the bytes are stored once, which makes the Docker image smaller.
 * Used by the Dockerfile:  node scripts/dedupe.mjs out
 */
import { createHash } from "node:crypto"
import { linkSync, readdirSync, readFileSync, statSync, unlinkSync } from "node:fs"
import { join } from "node:path"

/** Smaller files are not worth a link. */
const MIN_BYTES = 512

const root = process.argv[2] ?? "out"
const first = new Map()
let linked = 0
let saved = 0

for (const name of readdirSync(root, { recursive: true })) {
  const path = join(root, name)
  const stat = statSync(path)
  if (!stat.isFile() || stat.size < MIN_BYTES) continue

  const key = `${stat.size}:${createHash("sha256").update(readFileSync(path)).digest("hex")}`
  const original = first.get(key)
  if (original === undefined) {
    first.set(key, path)
    continue
  }
  unlinkSync(path)
  linkSync(original, path)
  linked += 1
  saved += stat.size
}

console.log(`Linked ${linked} duplicate files, saving ${(saved / 1024 / 1024).toFixed(1)} MB`)
