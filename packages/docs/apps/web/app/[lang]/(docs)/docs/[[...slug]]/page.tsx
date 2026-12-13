import { createMdxRoute } from "@/lib/mdx-route"

const route = createMdxRoute()

export default route.Page
export const generateMetadata = route.generateMetadata
export const generateStaticParams = route.generateStaticParams
export const dynamicParams = false
