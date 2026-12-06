import { expect, it } from 'vitest'
import { en } from '../../src/i18n/en.ts'
import { zhHans } from '../../src/i18n/zh-Hans.ts'
import { BLOG_PATH, COMPARE_PATH, DOCS_PATH, docPath } from '../../src/lib/links.ts'
import {
  blogIndex,
  blogPosting,
  compareIndex,
  comparison,
  docsIndex,
  jsonLd,
  LOGO_PATH,
  structuredData,
  techArticle,
} from '../../src/lib/structured-data.ts'
import {
  IPHONE_AMOUNT,
  IPHONE_OS,
  IPHONE_PRICE,
  DOWNLOAD_URL,
  LICENCE_AMOUNT,
  LICENCE_CURRENCY,
  LICENCE_PRICE,
  OG_IMAGE,
  PLATFORM,
  PLUGIN_REPO_URL,
  REPO_URL,
  SITE_URL,
} from '../../src/site.ts'

const graph = structuredData(en)['@graph']
const app = graph.find((node) => node['@type'] === 'SoftwareApplication')
const site = graph.find((node) => node['@type'] === 'WebSite')

it('describes Devot as a macOS productivity app with the page description', () => {
  expect(structuredData(en)['@context']).toBe('https://schema.org')
  expect(app).toMatchObject({
    name: en.siteName,
    description: en.meta.description,
    url: SITE_URL,
    applicationCategory: 'ProductivityApplication',
    downloadUrl: DOWNLOAD_URL,
    image: new URL(OG_IMAGE.path, SITE_URL).href,
  })
})

it('states the platform the download requirements name, however the copy words them', () => {
  expect(app?.operatingSystem).toBe(`${PLATFORM.os}, ${IPHONE_OS}`)
  expect(app?.processorRequirements).toBe(PLATFORM.processor)
  expect(en.download.requirements).toContain(PLATFORM.os)
  expect(en.download.requirements).toContain(PLATFORM.processor)
  expect(en.download.requirements).toContain(IPHONE_OS)
})

it('describes each home page in its own language, at its own address', () => {
  for (const [locale, t, url] of [
    ['en', en, SITE_URL],
    ['zh-Hans', zhHans, `${SITE_URL}zh`],
  ] as const) {
    const page = structuredData(t, locale)['@graph'].find((node) => node['@type'] === 'WebPage')
    expect(page).toMatchObject({ url, inLanguage: locale, name: t.meta.title })
  }
})

it('places every docs page under the docs index as a TechArticle', () => {
  for (const page of en.docs.pages) {
    const url = new URL(docPath(page.slug), SITE_URL).href
    const [article, trail] = techArticle(en, page)['@graph']
    expect(article).toMatchObject({ '@type': 'TechArticle', headline: page.heading, url })
    expect(trail?.itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, name: en.siteName, item: SITE_URL },
      {
        '@type': 'ListItem',
        position: 2,
        name: en.docs.index.heading,
        item: new URL(DOCS_PATH, SITE_URL).href,
      },
      { '@type': 'ListItem', position: 3, name: page.heading, item: url },
    ])
  }
})

it('dates the Chinese guides, posts and comparisons at their /zh address, in Chinese', () => {
  const at = (path: string) => new URL(path, SITE_URL).href
  const [guide, guideTrail] = techArticle(zhHans, zhHans.docs.pages[0]!, 'zh-Hans')['@graph']
  expect(guide).toMatchObject({
    url: at(`/zh/docs/${zhHans.docs.pages[0]!.slug}`),
    inLanguage: 'zh-Hans',
  })
  expect(guideTrail?.itemListElement[0]?.item).toBe(at('/zh'))
  expect(guideTrail?.itemListElement[1]?.item).toBe(at('/docs'))
  const [post] = blogPosting(zhHans, zhHans.blog.posts[0]!, 'zh-Hans')['@graph']
  expect(post).toMatchObject({
    url: at(`/zh/blog/${zhHans.blog.posts[0]!.slug}`),
    inLanguage: 'zh-Hans',
  })
  const [article, trail, faq] = comparison(zhHans, zhHans.compare.pages[0]!, 'zh-Hans')['@graph']
  const url = at(`/zh/compare/${zhHans.compare.pages[0]!.slug}`)
  expect(article).toMatchObject({ url, inLanguage: 'zh-Hans' })
  expect(trail?.itemListElement[1]).toMatchObject({
    name: zhHans.compare.index.heading,
    item: at('/zh/compare'),
  })
  expect(trail?.itemListElement[0]?.item).toBe(at('/zh'))
  expect(faq).toMatchObject({ inLanguage: 'zh-Hans' })
})

it('offers the Mac licence and Devot Pro at the prices the pricing section shows', () => {
  const url = new URL('/#pricing', SITE_URL).href
  expect(app?.offers).toEqual([
    {
      '@type': 'Offer',
      name: en.pricing.licence.name,
      price: LICENCE_AMOUNT,
      priceCurrency: LICENCE_CURRENCY,
      url,
    },
    {
      '@type': 'Offer',
      name: `${en.siteName} Pro`,
      price: IPHONE_AMOUNT,
      priceCurrency: LICENCE_CURRENCY,
      url,
    },
  ])
  expect(LICENCE_PRICE).toBe(`US$${LICENCE_AMOUNT}`)
  expect(IPHONE_PRICE).toBe(`US$${IPHONE_AMOUNT}`)
  expect(en.pricing.iphone.body).toContain('Devot Pro')
  expect(en.pricing.iphone.body).toContain(IPHONE_PRICE)
  expect(LICENCE_CURRENCY).toBe('USD')
})

it('lists the features the home page names', () => {
  expect(app?.featureList).toEqual([
    ...en.features.items.map((item) => item.title),
    ...Object.values(en.cards.items).map((card) => card.label),
  ])
})

it('claims no ratings or reviews the site does not have', () => {
  expect(app).not.toHaveProperty('aggregateRating')
  expect(app).not.toHaveProperty('review')
})

it('names the website', () => {
  expect(site).toMatchObject({ name: en.siteName, url: SITE_URL })
})

it('carries the name, the app and the notes people search Devot by in the home title and description', () => {
  for (const words of [en.meta.title, en.meta.description]) {
    expect(words).toMatch(/^Devot\b/)
    expect(words).toMatch(/\bnotes app\b/)
  }
  expect(en.siteAlternateNames).toEqual(expect.arrayContaining(['Devot app', 'Devot Notes']))
  expect(en.siteAlternateNames).toContain(new URL(SITE_URL).hostname)
})

it('names the app and the site by the words people search for it with', () => {
  expect(en.siteAlternateNames.length).toBeGreaterThan(0)
  for (const name of en.siteAlternateNames) expect(name.toLowerCase()).toContain('devot')
  expect(site).toMatchObject({ name: en.siteName, alternateName: en.siteAlternateNames })
  expect(app).toMatchObject({ alternateName: en.siteAlternateNames, sameAs: [REPO_URL] })
})

it('serialises to JSON that cannot close its script element', () => {
  const text = jsonLd({ note: '</script><script>alert(1)</script>' })
  expect(text).not.toContain('<')
  expect(JSON.parse(text)).toEqual({ note: '</script><script>alert(1)</script>' })
})

it('names Devot as the organisation behind the app and the site, tied to its repository', () => {
  const organization = graph.find((node) => node['@type'] === 'Organization')
  expect(organization).toMatchObject({
    name: en.siteName,
    url: SITE_URL,
    logo: new URL(LOGO_PATH, SITE_URL).href,
    sameAs: [REPO_URL, PLUGIN_REPO_URL],
  })
  const id = organization?.['@id']
  expect(id).toBe(`${SITE_URL}#organization`)
  expect(app).toMatchObject({ publisher: { '@id': id } })
  expect(site).toMatchObject({ publisher: { '@id': id } })
})

it('answers the questions of a docs page as an FAQPage beside its TechArticle', () => {
  for (const slug of ['install', 'ai-tools', 'sync']) {
    const page = en.docs.pages.find((entry) => entry.slug === slug)!
    const faq = techArticle(en, page)['@graph'].find(
      (node) => (node as { '@type': string })['@type'] === 'FAQPage',
    ) as { mainEntity: { name: string; acceptedAnswer: { text: string } }[] } | undefined
    expect(faq?.mainEntity.length, slug).toBeGreaterThan(0)
    for (const question of faq?.mainEntity ?? []) {
      expect(question.name).toMatch(/\?$/)
      expect(question.acceptedAnswer.text.length).toBeGreaterThan(0)
    }
  }
})

it('lists every docs page, post and comparison, in order, on its index as a CollectionPage', () => {
  for (const [data, path, count] of [
    [docsIndex(en), DOCS_PATH, en.docs.pages.length],
    [blogIndex(en), BLOG_PATH, en.blog.posts.length],
    [compareIndex(en), COMPARE_PATH, en.compare.pages.length],
  ] as const) {
    const [page, trail] = data['@graph']
    const url = new URL(path, SITE_URL).href
    expect(page).toMatchObject({ '@type': 'CollectionPage', url })
    expect(page.mainEntity['@type']).toBe('ItemList')
    expect(page.mainEntity.itemListElement).toHaveLength(count)
    expect(page.mainEntity.itemListElement.map(({ position }) => position)).toEqual(
      Array.from({ length: count }, (_, index) => index + 1),
    )
    for (const item of page.mainEntity.itemListElement)
      expect(item.url).toMatch(/^https:\/\/devot\.online\//)
    expect(trail.itemListElement.at(-1)).toMatchObject({ position: 2, item: url })
  }
})

it('lists the Chinese comparisons at their /zh addresses, in Chinese', () => {
  const [page, trail] = compareIndex(zhHans, 'zh-Hans')['@graph']
  const url = new URL('/zh/compare', SITE_URL).href
  expect(page).toMatchObject({ '@type': 'CollectionPage', url, inLanguage: 'zh-Hans' })
  for (const [index, item] of page.mainEntity.itemListElement.entries())
    expect(item.url).toBe(
      new URL(`/zh/compare/${zhHans.compare.pages[index]!.slug}`, SITE_URL).href,
    )
  expect(trail.itemListElement.map(({ item }) => item)).toEqual([
    new URL('/zh', SITE_URL).href,
    url,
  ])
})
