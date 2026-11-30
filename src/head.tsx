import { MUSIC_LINKS, SITE } from './site'

export interface DocumentMetaProps {
  title: string
  description: string
  canonical: string
}

export function buildJsonLd(origin: string, canonical: string): string {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${origin}/#person`,
        name: SITE.artist,
        alternateName: SITE.name,
        url: `${origin}/`,
        description: `${SITE.artist} (${SITE.name}) — music artist based in ${SITE.location}.`,
        sameAs: MUSIC_LINKS.map((link) => link.href),
        homeLocation: {
          '@type': 'Place',
          name: SITE.location,
        },
      },
      {
        '@type': 'WebSite',
        '@id': `${origin}/#website`,
        url: `${origin}/`,
        name: SITE.name,
        description: SITE.description,
        publisher: {
          '@id': `${origin}/#person`,
        },
      },
      {
        '@type': 'ProfilePage',
        '@id': `${origin}/#webpage`,
        url: canonical,
        name: SITE.name,
        isPartOf: {
          '@id': `${origin}/#website`,
        },
        mainEntity: {
          '@id': `${origin}/#person`,
        },
      },
    ],
  }).replaceAll('<', '\\u003c')
}

export function DocumentMeta({ title, description, canonical }: DocumentMetaProps) {
  return (
    <>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="author" content={SITE.artist} />
      <meta name="creator" content={SITE.artist} />
      <meta name="robots" content="index, follow, max-image-preview:large" />
      <meta name="googlebot" content="index, follow, max-image-preview:large" />
      <meta name="theme-color" content={SITE.themeColor} />
      <link rel="canonical" href={canonical} />
      <link rel="manifest" href="/site.webmanifest" />
      <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
      <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      <link rel="icon" href="/favicon.ico" sizes="any" />
      <link
        rel="preload"
        href="/fonts/unbounded-900.woff2"
        as="font"
        type="font/woff2"
        crossorigin="anonymous"
      />
      <meta name="geo.region" content={SITE.geoRegion} />
      <meta name="geo.placename" content={SITE.location} />
      <meta property="og:type" content="profile" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} />
      <meta property="og:site_name" content={SITE.artist} />
      <meta property="og:locale" content="en_US" />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
    </>
  )
}
