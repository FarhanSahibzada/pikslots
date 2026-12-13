import { getLlmsFullTxt } from "@/lib/llms"

// Built once at build time: the full text of every page.
export const dynamic = "force-static"

export async function GET() {
  return new Response(await getLlmsFullTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  })
}
