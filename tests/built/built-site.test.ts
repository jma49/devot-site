import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { en } from '../../src/i18n/en.ts'
import { zhHans } from '../../src/i18n/zh-Hans.ts'
import { LOCALES, localeOf, messages } from '../../src/i18n/index.ts'
import { llmsFullTxt, llmsTxt } from '../../src/lib/llms-txt.ts'
import { blogFeed } from '../../src/lib/feed.ts'
import { buildCommit } from '../../src/lib/indexnow.ts'
import {
  blogIndex,
  blogPosting,
  compareIndex,
  comparison,
  docsIndex,
  structuredData,
  supportData,
  techArticle,
} from '../../src/lib/structured-data.ts'
import {
  comparePath,
  docPath,
  FEED_PATH,
  ogImagePath,
  PRICING_PATH,
  THEMES_PATH,
} from '../../src/lib/links.ts'
import { previewPath } from '../../src/lib/theme-preview.ts'
import { DOWNLOAD_URL, OG_IMAGE, SITE_URL } from '../../src/site.ts'
import { catalogStrings, pageCopy } from '../support/copy-policy.ts'
import { fetches } from '../support/csp-fetches.ts'
import { allows, directives, siteCsp } from '../support/headers.ts'
import { scripts, tags } from '../support/html.ts'
import { pngSize } from '../support/png.ts'
import { filesUnder, readRepoFile, REPO } from '../support/source-files.ts'

// The output of `pnpm build`, checked against the policy Cloudflare will serve with it.

const csp = directives(siteCsp(readRepoFile('dist/_headers')))
const pages = filesUnder('dist').filter((file) => file.endsWith('.html'))
// Pages build to `<name>.html`, which Cloudflare Pages serves at `/<name>`.
const pageUrl = (page: string) =>
  new URL(page.replace(/^dist\//, '').replace(/(index)?\.html$/, ''), SITE_URL).href
// Cloudflare serves it, with status 404, for any path that matches no file.
const NOT_FOUND = 'dist/404.html'
const indexed = pages.filter((page) => page !== NOT_FOUND)
const localeOfPage = (page: string) => localeOf(page.replace(/^dist/, ''))
/** A post and a comparison show their own preview image; every other page the site's. */
const previewOf = (page: string) => {
  const t = messages(localeOfPage(page))
  const [, section, slug] = /^dist\/(?:zh\/)?(blog|compare)\/([a-z0-9-]+)\.html$/.exec(page) ?? []
  const own =
    section === 'blog'
      ? t.blog.posts.find((post) => post.slug === slug)
      : section === 'compare'
        ? t.compare.pages.find((entry) => entry.slug === slug)
        : undefined
  return own && (section === 'blog' || section === 'compare')
    ? { path: ogImagePath(section, own.slug), alt: own.heading }
    : { path: OG_IMAGE.path, alt: t.meta.imageAlt }
}
// The language switch names each language in that language.
const languageNames = Object.values(LOCALES).map((catalog) => catalog.chrome.language.name)
const meta = (html: string, key: string) =>
  tags(html, 'meta')
    .find(({ attrs }) => attrs.get('name') === key || attrs.get('property') === key)
    ?.attrs.get('content')
const canonicalOf = (html: string) =>
  tags(html, 'link')
    .find(({ attrs }) => attrs.get('rel') === 'canonical')
    ?.attrs.get('href')

it('builds the home page, the legal pages, the support page and a 404 page', () => {
  expect(pages).toContain('dist/index.html')
  expect(pages).toContain('dist/terms.html')
  expect(pages).toContain('dist/refunds.html')
  expect(pages).toContain('dist/mcp-privacy.html')
  expect(pages).toContain('dist/privacy.html')
  expect(pages).toContain('dist/support.html')
  expect(pages).toContain(NOT_FOUND)
})

describe.each(pages)('%s', (page) => {
  const html = readRepoFile(page)

  it('has no inline <script> the CSP would block', () => {
    const inline = scripts(html).filter(
      ({ attrs }) =>
        !/\bsrc\s*=/.test(attrs) && !/\btype\s*=\s*["']?application\/ld\+json/.test(attrs),
    )
    expect(inline.map(({ body }) => body.slice(0, 80))).toEqual([])
  })

  it('has no inline styles, event handlers or javascript: URLs', () => {
    expect(html).not.toMatch(/<style\b/i)
    const offending = tags(html).flatMap(({ name, attrs }) =>
      [...attrs]
        .filter(
          ([attr, value]) =>
            attr === 'style' || attr.startsWith('on') || /^\s*javascript:/i.test(value),
        )
        .map(([attr]) => `<${name} ${attr}>`),
    )
    expect(offending).toEqual([])
  })

  it('loads every script, stylesheet and image from a source the CSP allows', () => {
    const loads = fetches(html)
    expect(loads.length).toBeGreaterThan(0)
    const blocked = loads.filter(({ directive, url }) => {
      const sources = csp.get(directive) ?? csp.get('default-src') ?? []
      return directive === 'unknown' || !allows(sources, url, pageUrl(page))
    })
    expect(blocked).toEqual([])
  })

  it('points at files that exist in the build', () => {
    const missing = fetches(html)
      .map(({ url }) => new URL(url, pageUrl(page)))
      .filter((url) => url.origin === new URL(SITE_URL).origin)
      .filter(({ pathname }) => !existsSync(join(REPO, 'dist', decodeURIComponent(pathname))))
      .map(({ pathname }) => pathname)
    expect(missing).toEqual([])
  })

  it('is in its language, with a title, a description, one heading and link previews', () => {
    expect(tags(html, 'html')[0]?.attrs.get('lang')).toBe(localeOfPage(page))
    expect(html).toMatch(/<title>[^<]+<\/title>/)
    expect(meta(html, 'description')).toBeTruthy()
    expect(meta(html, 'og:title')).toBeTruthy()
    expect(meta(html, 'twitter:card')).toBe('summary_large_image')
    // One per scheme, or the night's alone on a page that wears it in either.
    const night = tags(html, 'html')[0]?.attrs.get('data-scope') === 'dark'
    expect(
      tags(html, 'meta').filter(({ attrs }) => attrs.get('name') === 'theme-color'),
    ).toHaveLength(night ? 1 : 2)
    expect(tags(html, 'h1')).toHaveLength(1)
  })

  it('announces a large link-preview image with its size and a description', () => {
    const preview = previewOf(page)
    const image = new URL(preview.path, SITE_URL).href
    expect(existsSync(join(REPO, 'dist', preview.path))).toBe(true)
    expect(meta(html, 'og:image')).toBe(image)
    expect(meta(html, 'og:image:type')).toBe('image/png')
    expect(meta(html, 'og:image:width')).toBe(String(OG_IMAGE.width))
    expect(meta(html, 'og:image:height')).toBe(String(OG_IMAGE.height))
    expect(meta(html, 'og:image:alt')).toBe(preview.alt)
    expect(meta(html, 'twitter:image')).toBe(image)
    expect(meta(html, 'twitter:image:alt')).toBe(preview.alt)
    expect(meta(html, 'twitter:title')).toBe(meta(html, 'og:title'))
    expect(meta(html, 'twitter:description')).toBe(meta(html, 'og:description'))
  })

  it('takes all its text from the catalog of its language', () => {
    const catalog = catalogStrings(messages(localeOfPage(page)), [new Date().getFullYear()])
    for (const name of languageNames) catalog.add(name)
    expect(pageCopy(html).filter((text) => !catalog.has(text))).toEqual([])
  })

  it('links the square icons at stable, unhashed paths', () => {
    const icons = tags(html, 'link')
      .filter(({ attrs }) => /icon/.test(attrs.get('rel') ?? ''))
      .map(({ attrs }) => `${attrs.get('rel')} ${attrs.get('href')}`)
    expect(icons).toEqual([
      'icon /favicon.svg',
      'icon /favicon-192.png',
      'apple-touch-icon /apple-touch-icon.png',
    ])
  })
})

describe.each(indexed)('%s, a page for search engines', (page) => {
  const html = readRepoFile(page)

  it('names its canonical URL on devot.online', () => {
    expect(canonicalOf(html)).toBe(pageUrl(page))
    expect(meta(html, 'og:url')).toBe(pageUrl(page))
    expect(meta(html, 'robots')).toBeUndefined()
  })
})

describe('the 404 page', () => {
  const html = pages.includes(NOT_FOUND) ? readRepoFile(NOT_FOUND) : ''

  it('asks not to be indexed and claims no URL of its own', () => {
    expect(meta(html, 'robots')).toBe('noindex')
    expect(canonicalOf(html)).toBeUndefined()
    expect(meta(html, 'og:url')).toBeUndefined()
  })

  it('loads its files from the site root, so it works at any depth', () => {
    const relative = fetches(html)
      .map(({ url }) => url)
      .filter((url) => !/^(\/|https:\/\/)/.test(url))
    expect(relative).toEqual([])
  })
})

describe('icons', () => {
  it('serves the app icon’s small cut as a square SVG favicon', () => {
    const svg = readRepoFile('dist/favicon.svg')
    const [, , width, height] = (/viewBox="([^"]+)"/.exec(svg)?.[1] ?? '').split(/\s+/)
    expect(width).toBeTruthy()
    expect(width).toBe(height)
  })

  it('serves square PNGs for browsers and home screens that want one', () => {
    const size = (file: string) => pngSize(readFileSync(join(REPO, 'dist', file)))
    expect(size('favicon-192.png')).toEqual({ width: 192, height: 192 })
    expect(size('apple-touch-icon.png')).toEqual({ width: 180, height: 180 })
  })
})

describe('link-preview image', () => {
  it('is in the build at the size the pages announce, small enough for every preview', () => {
    const file = join(REPO, 'dist', OG_IMAGE.path)
    expect(existsSync(file)).toBe(true)
    const png = readFileSync(file)
    expect(pngSize(png)).toEqual({ width: OG_IMAGE.width, height: OG_IMAGE.height })
    expect(png.byteLength).toBeLessThan(600 * 1024)
  })
})

describe('built CSS', () => {
  const sheets = filesUnder('dist/_astro').filter((file) => file.endsWith('.css'))

  it('pulls nothing from other origins or data: URLs', () => {
    expect(sheets.length).toBeGreaterThan(0)
    const urls = sheets.flatMap((sheet) =>
      [...readRepoFile(sheet).matchAll(/url\(\s*['"]?([^'")]+)|@import\s+['"]([^'"]+)/g)].map(
        (m) => `${sheet}: ${m[1] ?? m[2]}`,
      ),
    )
    expect(urls.filter((entry) => /: (data:|https?:|\/\/)/.test(entry))).toEqual([])
  })
})

it('builds the docs index and a page for each guide', () => {
  expect(pages).toContain('dist/docs.html')
  for (const { slug } of en.docs.pages) expect(pages).toContain(`dist/docs/${slug}.html`)
})

it('builds the blog index and a page for each post', () => {
  expect(pages).toContain('dist/blog.html')
  for (const { slug } of en.blog.posts) expect(pages).toContain(`dist/blog/${slug}.html`)
})

describe('the Chinese pages', () => {
  const links = (page: string, rel: string) =>
    tags(readRepoFile(page), 'link')
      .filter(({ attrs }) => attrs.get('rel') === rel && attrs.has('hreflang'))
      .map(({ attrs }) => `${attrs.get('hreflang')} ${attrs.get('href')}`)
  const switchTo = (page: string) =>
    tags(readRepoFile(page), 'a')
      .filter(({ attrs }) => attrs.has('hreflang'))
      .map(({ attrs }) => `${attrs.get('hreflang')} ${attrs.get('href')}`)

  it('build beside the English home and support pages', () => {
    expect(pages).toContain('dist/zh.html')
    expect(pages).toContain('dist/zh/support.html')
    expect(pages).toContain('dist/zh/compare.html')
    expect(pages).toContain('dist/zh/compare/obsidian.html')
    expect(pages).toContain('dist/zh/docs/ai-tools.html')
    expect(pages).toContain('dist/zh/blog/claude-code-markdown-notes-mcp.html')
    expect(pages).not.toContain('dist/zh/docs/install.html')
  })

  it('name each other as alternates, English as the default', () => {
    const home = [`en ${SITE_URL}`, `zh-Hans ${SITE_URL}zh`, `x-default ${SITE_URL}`]
    expect(links('dist/index.html', 'alternate')).toEqual(home)
    expect(links('dist/zh.html', 'alternate')).toEqual(home)
    expect(links('dist/zh/support.html', 'alternate')).toEqual([
      `en ${SITE_URL}support`,
      `zh-Hans ${SITE_URL}zh/support`,
      `x-default ${SITE_URL}support`,
    ])
    expect(links('dist/terms.html', 'alternate')).toEqual([])
    const guide = [
      `en ${SITE_URL}docs/sync`,
      `zh-Hans ${SITE_URL}zh/docs/sync`,
      `x-default ${SITE_URL}docs/sync`,
    ]
    expect(links('dist/docs/sync.html', 'alternate')).toEqual(guide)
    expect(links('dist/zh/docs/sync.html', 'alternate')).toEqual(guide)
    expect(links('dist/docs/install.html', 'alternate')).toEqual([])
  })

  it('switch to the same page in the other language', () => {
    expect(switchTo('dist/index.html')).toEqual(['zh-Hans /zh'])
    expect(switchTo('dist/zh.html')).toEqual(['en /'])
    expect(switchTo('dist/zh/support.html')).toEqual(['en /support'])
    expect(switchTo('dist/terms.html')).toEqual([])
    expect(switchTo('dist/zh/compare/obsidian.html')).toEqual(['en /compare/obsidian'])
    expect(switchTo('dist/blog/claude-code-markdown-notes-mcp.html')).toEqual([
      'zh-Hans /zh/blog/claude-code-markdown-notes-mcp',
    ])
  })

  it('link the sections of the Chinese home page', () => {
    const hrefs = tags(readRepoFile('dist/zh.html'), 'a').map(({ attrs }) => attrs.get('href'))
    expect(hrefs).toContain('/zh#pricing')
    expect(hrefs).toContain('/zh/support')
    expect(hrefs).toContain('/zh/compare')
    expect(hrefs).not.toContain('/#pricing')
    expect(hrefs).not.toContain('/compare')
  })
})

describe('structured data', () => {
  const ldJson = (html: string) =>
    scripts(html)
      .filter(({ attrs }) => /\btype\s*=\s*["']?application\/ld\+json/.test(attrs))
      .map(({ body }) => JSON.parse(body) as unknown)

  const posts = [
    ...en.blog.posts.map((post) => `dist/blog/${post.slug}.html`),
    ...zhHans.blog.posts.map((post) => `dist/zh/blog/${post.slug}.html`),
  ]

  it('describes the app once, on each home page, in its language', () => {
    expect(ldJson(readRepoFile('dist/index.html'))).toEqual([structuredData(en)])
    expect(ldJson(readRepoFile('dist/zh.html'))).toEqual([
      structuredData(messages('zh-Hans'), 'zh-Hans'),
    ])
  })

  it('describes each blog post as a BlogPosting of its own', () => {
    for (const post of en.blog.posts) {
      expect(ldJson(readRepoFile(`dist/blog/${post.slug}.html`))).toEqual([blogPosting(en, post)])
    }
  })

  it('describes each Chinese post, guide and comparison in Chinese at its /zh address', () => {
    for (const post of zhHans.blog.posts) {
      expect(ldJson(readRepoFile(`dist/zh/blog/${post.slug}.html`))).toEqual([
        blogPosting(zhHans, post, 'zh-Hans'),
      ])
    }
    for (const page of zhHans.docs.pages) {
      expect(ldJson(readRepoFile(`dist/zh${docPath(page.slug)}.html`))).toEqual([
        techArticle(zhHans, page, 'zh-Hans'),
      ])
    }
    for (const page of zhHans.compare.pages) {
      expect(ldJson(readRepoFile(`dist/zh${comparePath(page.slug)}.html`))).toEqual([
        comparison(zhHans, page, 'zh-Hans'),
      ])
    }
  })

  it('describes the docs index, the blog and the comparisons as collections of their pages', () => {
    expect(ldJson(readRepoFile('dist/docs.html'))).toEqual([docsIndex(en)])
    expect(ldJson(readRepoFile('dist/blog.html'))).toEqual([blogIndex(en)])
    expect(ldJson(readRepoFile('dist/compare.html'))).toEqual([compareIndex(en)])
    expect(ldJson(readRepoFile('dist/zh/compare.html'))).toEqual([compareIndex(zhHans, 'zh-Hans')])
  })

  it('describes each docs page as a TechArticle of its own', () => {
    for (const page of en.docs.pages) {
      expect(ldJson(readRepoFile(`dist${docPath(page.slug)}.html`))).toEqual([
        techArticle(en, page),
      ])
    }
  })

  it('names every cell of a comparison by its column, for the stacked phone layout', () => {
    for (const page of en.compare.pages) {
      const html = readRepoFile(`dist${comparePath(page.slug)}.html`)
      expect(tags(html, 'caption')).toHaveLength(1)
      const labels = tags(html, 'td').map(({ attrs }) => attrs.get('data-label'))
      expect(labels.length).toBeGreaterThan(0)
      expect(new Set(labels)).toEqual(new Set(['Devot', page.other]))
    }
  })

  it('shows every theme by its own preview, described for screen readers', () => {
    const images = tags(readRepoFile(`dist${THEMES_PATH}.html`), 'img')
    expect(images.map(({ attrs }) => attrs.get('src'))).toEqual(en.themes.gallery.map(previewPath))
    expect(images.map(({ attrs }) => attrs.get('alt'))).toEqual(
      en.themes.gallery.map((theme) => theme.alt),
    )
    for (const theme of en.themes.gallery) {
      expect(readRepoFile(`dist${previewPath(theme)}`)).toMatch(/^<svg /)
    }
  })

  it('describes each comparison as an Article of its own', () => {
    for (const page of en.compare.pages) {
      expect(ldJson(readRepoFile(`dist${comparePath(page.slug)}.html`))).toEqual([
        comparison(en, page),
      ])
    }
  })

  it('answers the support questions as FAQPage in each language', () => {
    expect(ldJson(readRepoFile('dist/support.html'))).toEqual([supportData(en, 'en')])
    expect(ldJson(readRepoFile('dist/zh/support.html'))).toEqual([supportData(zhHans, 'zh-Hans')])
  })

  it('carries none on the other pages', () => {
    const homes = ['dist/index.html', 'dist/zh.html']
    const supportPages = ['dist/support.html', 'dist/zh/support.html']
    const indexes = [
      'dist/docs.html',
      'dist/blog.html',
      'dist/compare.html',
      'dist/zh/compare.html',
    ]
    const articles = [
      ...en.docs.pages.map((page) => `dist${docPath(page.slug)}.html`),
      ...en.compare.pages.map((page) => `dist${comparePath(page.slug)}.html`),
      ...zhHans.docs.pages.map((page) => `dist/zh${docPath(page.slug)}.html`),
      ...zhHans.compare.pages.map((page) => `dist/zh${comparePath(page.slug)}.html`),
    ]
    const others = pages.filter(
      (page) =>
        !homes.includes(page) &&
        !posts.includes(page) &&
        !articles.includes(page) &&
        !supportPages.includes(page) &&
        !indexes.includes(page),
    )
    expect(others.flatMap((page) => ldJson(readRepoFile(page)))).toEqual([])
  })
})

describe('files for Cloudflare and crawlers', () => {
  it('redirects the short paths a post or a listing may use', () => {
    const rules = readRepoFile('dist/_redirects')
      .trim()
      .split('\n')
      .map((line) => line.split(/\s+/))
    expect(rules).toEqual([
      ['/download', DOWNLOAD_URL, '302'],
      ['/pricing', PRICING_PATH, '301'],
    ])
    for (const [from] of rules) expect(pages).not.toContain(`dist${from}.html`)
  })

  it('serves llms.txt at the site root', () => {
    expect(readRepoFile('dist/llms.txt')).toBe(llmsTxt(en))
  })

  it('serves llms-full.txt at the site root', () => {
    expect(readRepoFile('dist/llms-full.txt')).toBe(llmsFullTxt(en))
  })

  it('names the commit it was built from at /build.txt', () => {
    expect(readRepoFile('dist/build.txt')).toBe(`${buildCommit(process.env)}\n`)
  })

  it('ships public/_headers unchanged', () => {
    expect(readRepoFile('dist/_headers')).toBe(readRepoFile('public/_headers'))
  })

  it('lists every page in the sitemap that robots.txt names', () => {
    const robots = readRepoFile('dist/robots.txt')
    const sitemap = /^Sitemap: (\S+)$/m.exec(robots)?.[1] ?? ''
    expect(sitemap).toBe(new URL('sitemap-index.xml', SITE_URL).href)
    const index = readRepoFile('dist/sitemap-index.xml')
    const parts = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1] as string)
    expect(parts.length).toBeGreaterThan(0)
    const listed = parts.flatMap((part) =>
      [...readRepoFile(`dist${new URL(part).pathname}`).matchAll(/<loc>([^<]+)<\/loc>/g)].map(
        (m) => m[1],
      ),
    )
    expect(listed.toSorted()).toEqual(indexed.map(pageUrl).toSorted())
  })

  it('names the Chinese pages beside the English ones in the sitemap', () => {
    const sitemap = readRepoFile('dist/sitemap-0.xml')
    const entry = (url: string) =>
      new RegExp(`<url><loc>${url}</loc>(.*?)</url>`).exec(sitemap)?.[1] ?? ''
    const pair = (english: string, zh: string) =>
      `<xhtml:link rel="alternate" hreflang="en" href="${english}"/>` +
      `<xhtml:link rel="alternate" hreflang="zh-Hans" href="${zh}"/>`
    expect(entry(SITE_URL)).toBe(pair(SITE_URL, `${SITE_URL}zh`))
    expect(entry(`${SITE_URL}zh`)).toBe(pair(SITE_URL, `${SITE_URL}zh`))
    expect(entry(`${SITE_URL}zh/support`)).toBe(pair(`${SITE_URL}support`, `${SITE_URL}zh/support`))
    expect(entry(`${SITE_URL}terms`)).toBe('')
  })

  it('serves the blog feed every page announces', () => {
    expect(readRepoFile(`dist${FEED_PATH}`)).toBe(blogFeed(en))
    for (const page of indexed) {
      const feeds = tags(readRepoFile(page), 'link').filter(
        ({ attrs }) => attrs.get('type') === 'application/rss+xml',
      )
      expect(feeds.map(({ attrs }) => attrs.get('href'))).toEqual([FEED_PATH])
    }
  })

  it('announces blog posts as articles with their date, and other pages as a website', () => {
    for (const post of en.blog.posts) {
      const html = readRepoFile(`dist/blog/${post.slug}.html`)
      expect(meta(html, 'og:type')).toBe('article')
      expect(meta(html, 'article:published_time')).toBe(post.published)
    }
    expect(meta(readRepoFile('dist/index.html'), 'og:type')).toBe('website')
    expect(meta(readRepoFile('dist/zh.html'), 'og:locale:alternate')).toBe('en_US')
    expect(meta(readRepoFile('dist/index.html'), 'og:locale:alternate')).toBe('zh_CN')
  })
})
