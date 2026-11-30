import { jsxRenderer } from 'hono/jsx-renderer'
import { Link, ViteClient } from 'vite-ssr-components/hono'

import { buildJsonLd, DocumentMeta } from './head'
import { SITE } from './site'

function buildJsonLdHtml(origin: string, canonical: string): { __html: string } {
  return { __html: buildJsonLd(origin, canonical) }
}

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

  return (
    <html lang="en">
      <head>
        <DocumentMeta title={pageTitle} description={pageDescription} canonical={canonical} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={buildJsonLdHtml(origin, canonical)}
        />
        <ViteClient />
        <Link href="/src/style.css" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  )
})
