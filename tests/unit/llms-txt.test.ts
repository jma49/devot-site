import { describe, expect, it } from 'vitest'
import { en } from '../../src/i18n/en.ts'
import { blogPath, comparePath, docPath } from '../../src/lib/links.ts'
import { llmsFullTxt, llmsTxt } from '../../src/lib/llms-txt.ts'
import { DOWNLOAD_URL, LICENCE_PRICE, PLUGIN_REPO_URL, REPO_URL, SITE_URL } from '../../src/site.ts'

const text = llmsTxt(en)
const lines = text.split('\n')
const links = [...text.matchAll(/\]\(([^)]+)\)/g)].map((match) => match[1] ?? '')

it('follows the llms.txt layout: a title, a summary quote, then sections', () => {
  expect(lines[0]).toBe(`# ${en.siteName}`)
  expect(lines[1]).toBe('')
  expect(lines[2]).toBe(`> ${en.meta.description}`)
  expect(lines.filter((line) => line.startsWith('## ')).length).toBeGreaterThanOrEqual(4)
  expect(lines.filter((line) => line.startsWith('# '))).toHaveLength(1)
  expect(text.endsWith('\n')).toBe(true)
})

it('states the platform, the price and the trial as the page does', () => {
  expect(text).toContain(en.download.requirements)
  expect(text).toContain(LICENCE_PRICE)
  expect(text).toContain(en.pricing.trial.terms)
  expect(text).toContain(en.pricing.after.body)
  for (const line of en.pricing.licence.items) expect(lines).toContain(`    - ${line}`)
})

it('lists each link once', () => {
  expect(new Set(links).size).toBe(links.length)
})

it('lists every feature the page shows, code runs in backticks', () => {
  for (const item of en.features.items) expect(text).toContain(`**${item.name}:**`)
  expect(text).toContain('`book:`')
  for (const card of Object.values(en.cards.items)) expect(text).toContain(`**${card.label}:**`)
})

it('links only to absolute https addresses on this site or the Devot repository', () => {
  expect(links.length).toBeGreaterThan(5)
  for (const link of links) {
    expect(new URL(link).protocol, link).toBe('https:')
    const official =
      link.startsWith(SITE_URL) ||
      link === REPO_URL ||
      link.startsWith(`${REPO_URL}/`) ||
      link.startsWith(`${REPO_URL}#`) ||
      link === PLUGIN_REPO_URL
    expect(official, link).toBe(true)
  }
  expect(links).toContain(DOWNLOAD_URL)
  expect(links).toContain(PLUGIN_REPO_URL)
  expect(links).toContain(new URL('/mcp-privacy', SITE_URL).href)
})

it('quotes each support question so an answer engine can cite it', () => {
  const questions = en.support.sections.flatMap((section) => section.questions ?? [])
  expect(questions.length).toBeGreaterThanOrEqual(5)
  for (const question of questions) {
    expect(text).toContain(`### ${question.name}`)
  }
})

it('links every docs page with its summary', () => {
  for (const page of en.docs.pages) {
    expect(text).toContain(
      `- [${page.heading}](${new URL(`/docs/${page.slug}`, SITE_URL).href}): ${page.summary}`,
    )
  }
})

it('carries no markup a reader would see as raw HTML', () => {
  expect(text).not.toMatch(/<[a-z/]/i)
})

describe('llms-full.txt', () => {
  const full = llmsFullTxt(en)

  it('is linked from llms.txt as optional reading', () => {
    expect(links).toContain(new URL('/llms-full.txt', SITE_URL).href)
  })

  it('carries every docs page, comparison and post with its address and every section', () => {
    for (const [pages, path] of [
      [en.docs.pages, docPath],
      [en.compare.pages, comparePath],
      [en.blog.posts, blogPath],
    ] as const) {
      for (const page of pages) {
        expect(full).toContain(
          `### ${page.heading}\n\n${new URL(path(page.slug), SITE_URL).href}\n`,
        )
        for (const section of page.sections) expect(full).toContain(`#### ${section.title}\n`)
      }
    }
  })

  it('writes links as absolute Markdown links and tables as Markdown tables', () => {
    expect(full).toContain('](https://devot.online/docs/markdown-mirror)')
    expect(full).toMatch(/^\| {2}\| Devot \| .+ \|$/m)
    expect(full).not.toMatch(/\]\(\//)
  })

  it('keeps each table caption, each post date and when each comparison was checked', () => {
    expect(full).toContain('*Devot prices, tax included*')
    const datelines = [
      ...en.blog.posts.map((post) => [blogPath(post.slug), post.publishedLabel] as const),
      ...en.compare.pages.map((page) => [comparePath(page.slug), page.checkedLabel] as const),
    ]
    for (const [path, dateline] of datelines) {
      expect(full).toContain(`${new URL(path, SITE_URL).href}\n\n${dateline}\n`)
    }
  })

  it('ends with one newline and never leaves two blank lines', () => {
    expect(full.endsWith('\n')).toBe(true)
    expect(full.endsWith('\n\n')).toBe(false)
    expect(full).not.toMatch(/\n{3}/)
  })
})
