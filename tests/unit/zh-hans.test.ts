import { describe, expect, it } from 'vitest'
import { en } from '../../src/i18n/en.ts'
import { zhHans } from '../../src/i18n/zh-Hans.ts'
import { IPHONE_PRICE, LICENCE_PRICE, PRIVACY_EMAIL } from '../../src/site.ts'

// The namespaces the Chinese pages show; the docs, blog and legal pages stay English.
const TRANSLATED = [
  'download',
  'meta',
  'notFound',
  'chrome',
  'hero',
  'edge',
  'install',
  'whatsNew',
  'iphone',
  'features',
  'cards',
  'privacy',
  'closing',
  'footer',
  'pricing',
  'legal',
  'support',
  'media',
  'demo',
  'clipControl',
] as const

// Text that reads the same in both languages: names, keys, codes and prices.
const SAME = new Set([
  'iPhone',
  'GitHub',
  'AI',
  'Pro',
  'book:',
  'tag:',
  'status:',
  '[[',
  '{{date}}',
  '{{title}}',
  '⇧⌘D',
  '⇥',
  '⌘K',
  '⌥⌘Y',
  '⌘T',
  'sync',
  'meaning',
  'review',
  'source',
  'write',
  'organise',
  'find',
  'active',
  'on_hold',
  'completed',
  'dropped',
  'none',
  LICENCE_PRICE,
  IPHONE_PRICE,
  PRIVACY_EMAIL,
])

function leaves(value: unknown, path: string, out: Map<string, string>): Map<string, string> {
  if (typeof value === 'string') out.set(path, value)
  else if (typeof value === 'function') leaves(value('Name', 1, 2), `${path}()`, out)
  else if (value !== null && typeof value === 'object')
    for (const [key, child] of Object.entries(value)) leaves(child, `${path}.${key}`, out)
  return out
}

describe('the Simplified Chinese catalog', () => {
  it('translates every text of the pages it covers', () => {
    const untranslated = TRANSLATED.flatMap((namespace) => {
      const chinese = leaves(zhHans[namespace], namespace, new Map())
      return [...leaves(en[namespace], namespace, new Map())]
        .filter(([path, text]) => chinese.get(path) === text && !SAME.has(text))
        .filter(([path]) => !path.endsWith('.link') && path !== 'footer.copyright()')
        .map(([path]) => path)
    })
    expect(untranslated).toEqual([])
  })

  it('has the shape of the English one, run for run', () => {
    for (const namespace of TRANSLATED) {
      expect([...leaves(zhHans[namespace], namespace, new Map()).keys()]).toEqual([
        ...leaves(en[namespace], namespace, new Map()).keys(),
      ])
    }
  })

  it('keeps the English of the pages it does not cover', () => {
    expect(zhHans.terms).toBe(en.terms)
    expect(zhHans.plugins).toBe(en.plugins)
    expect(zhHans.themes).toBe(en.themes)
  })

  it('names its own language for the switch on the English pages', () => {
    expect(en.chrome.language.name).toBe('English')
    expect(zhHans.chrome.language.name).not.toBe('English')
  })
})

// Kept as written in both languages: addresses, names, dates and code.
const VERBATIM = /\.(slug|other|checked|published|href|code|label)$|\.(lines|head)\.\d+$/

const ARTICLES = [
  ['compare', zhHans.compare.pages, en.compare.pages],
  ['docs', zhHans.docs.pages, en.docs.pages],
  ['blog', zhHans.blog.posts, en.blog.posts],
] as const

describe('the Chinese guides, posts and comparisons', () => {
  it.each(ARTICLES)('in %s match an English page block for block', (namespace, pages, english) => {
    expect(pages.length).toBeGreaterThan(0)
    for (const page of pages) {
      const source = english.find(({ slug }) => slug === page.slug)
      expect(source, `${namespace}/${page.slug}`).toBeDefined()
      const chinese = leaves(page, page.slug, new Map())
      const original = leaves(source, page.slug, new Map())
      expect([...chinese.keys()]).toEqual([...original.keys()])
      const untranslated = [...original]
        .filter(([path, text]) => chinese.get(path) === text && !VERBATIM.test(path))
        .filter(([, text]) => text.includes(' ') && !SAME.has(text))
        .map(([path]) => path)
      expect(untranslated).toEqual([])
    }
  })

  it('keep the English hrefs, sources and dates of each comparison', () => {
    for (const page of zhHans.compare.pages) {
      const source = en.compare.pages.find(({ slug }) => slug === page.slug)
      expect(page.sources.map(({ href }) => href)).toEqual(source?.sources.map(({ href }) => href))
      expect(page.checked).toBe(source?.checked)
    }
    expect(zhHans.compare.pages.map(({ slug }) => slug)).toEqual(
      en.compare.pages.map(({ slug }) => slug),
    )
  })

  it('translate the namespace text around the pages', () => {
    expect(zhHans.compare.index.title).not.toBe(en.compare.index.title)
    expect(zhHans.docs.onThisPage).not.toBe(en.docs.onThisPage)
    expect(zhHans.blog.allPosts).not.toBe(en.blog.allPosts)
  })
})
