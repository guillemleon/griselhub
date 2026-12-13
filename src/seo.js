// Single source of truth for SEO metadata. Used by the build-time prerender
// (scripts/prerender.mjs) to bake each page's <head>, and by the app to keep
// document.title in sync during client-side navigation.
import { translations } from './i18n/translations.js'
import { APPS, screenshotUrls } from './apps.js'

export const SITE_URL = 'https://griselhub.com'
export const CONTACT_EMAIL = 'support@griselhub.com'

// Route → head metadata. Titles ≤ ~60 chars, descriptions ≤ ~155 chars.
export const PAGES = {
  '/': {
    title: 'griselhub — Privacy-first iOS apps: Fulcrum, Crescia, Yantar & Aire',
    description:
      'Independent iOS studio: Fulcrum (gym & calories), Crescia (finance), Yantar (fasting) and Aire (quit smoking & drinking). No accounts, no tracking.',
  },
  '/privacy': {
    title: 'Privacy Policy — griselhub',
    description:
      'How griselhub apps (Fulcrum, Crescia, Yantar, Aire) handle your data: stored on your device or your own iCloud, no accounts, no analytics SDKs, no ads.',
  },
  '/terms': {
    title: 'Terms of Service — griselhub',
    description:
      'Terms of Service for Fulcrum, Crescia, Yantar and Aire, the iOS apps published by griselhub: subscriptions, free trials, health disclaimers and more.',
  },
  '/support': {
    title: 'Support & FAQ — griselhub',
    description:
      'Get help with Fulcrum, Crescia, Yantar and Aire: answers to common questions about subscriptions, iCloud sync, privacy and contacting griselhub support.',
  },
}

for (const app of APPS) PAGES[`/${app.slug}`] = app.seo

export const NOT_FOUND = {
  title: 'Page not found — griselhub',
  description: 'This page does not exist. Explore Fulcrum, Crescia, Yantar and Aire, the privacy-first iOS apps by griselhub.',
}

/** schema.org JSON-LD graph: the studio, the website, and the three apps. */
export function structuredData(path) {
  const org = {
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: 'griselhub',
    url: SITE_URL,
    logo: `${SITE_URL}/icon-512.png`,
    email: CONTACT_EMAIL,
    description: 'Independent studio building privacy-first iOS apps.',
  }
  const website = {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: SITE_URL,
    name: 'griselhub',
    inLanguage: 'en',
    publisher: { '@id': `${SITE_URL}/#organization` },
  }
  const graph = [org, website]
  const appNode = (app) => ({
    '@type': 'MobileApplication',
    name: app.name,
    operatingSystem: 'iOS',
    applicationCategory: app.category,
    description: translations.en[`${app.slug}.description`],
    image: `${SITE_URL}${app.icon}`,
    screenshot: screenshotUrls(app, 'en').map((u) => `${SITE_URL}${u}`),
    ...(app.appStoreUrl && { installUrl: app.appStoreUrl, sameAs: app.appStoreUrl }),
    url: `${SITE_URL}/${app.slug}`,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
    publisher: { '@id': `${SITE_URL}/#organization` },
  })
  if (path === '/') graph.push(...APPS.map(appNode))
  const current = APPS.find((a) => path === `/${a.slug}`)
  if (current) graph.push(appNode(current))
  return { '@context': 'https://schema.org', '@graph': graph }
}

/** Metadata for a pathname (falls back to the 404 entry). */
export function metaFor(pathname) {
  return PAGES[pathname] ?? NOT_FOUND
}
