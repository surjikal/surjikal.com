import { jsxRenderer } from 'hono/jsx-renderer'
import { Link, Script, ViteClient } from 'vite-ssr-components/hono'

import { buildJsonLd, DocumentMeta } from './seo'
import { SITE } from './site'

export interface RenderPageProps {
  title?: string
  description?: string
  path?: string
}

declare module 'hono' {
  interface ContextRenderer {
    (content: string | Promise<string>, props?: RenderPageProps): Response | Promise<Response>
  }
}

export const renderer = jsxRenderer(({ children, title, description, path }, c) => {
  const origin = new URL(c.req.url).origin
  const canonical = new URL(path ?? c.req.path, origin).toString()
  const pageTitle = title ?? SITE.name
  const pageDescription = description ?? SITE.description
  const jsonLd = buildJsonLd(origin, canonical)

  return (
    <html lang="en">
      <head>
        <DocumentMeta title={pageTitle} description={pageDescription} canonical={canonical} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
        <ViteClient />
        <Link href="/src/style.css" rel="stylesheet" />
        <Script src="/src/client.ts" />
      </head>
      <body>{children}</body>
    </html>
  )
})
