import { describe, expect, it } from 'vitest'
import { alternates, localeOf, localised, translated } from '../../src/i18n/index.ts'

describe('localeOf', () => {
  it('reads Simplified Chinese from the /zh pages and English from the rest', () => {
    expect(localeOf('/zh')).toBe('zh-Hans')
    expect(localeOf('/zh.html')).toBe('zh-Hans')
    expect(localeOf('/zh/support')).toBe('zh-Hans')
    expect(localeOf('/zh/support.html')).toBe('zh-Hans')
    expect(localeOf('/')).toBe('en')
    expect(localeOf('/support')).toBe('en')
    expect(localeOf('/zhuyin')).toBe('en')
  })
})

describe('localised', () => {
  it('points the translated pages and the home sections at their Chinese pages', () => {
    expect(localised('/', 'zh-Hans')).toBe('/zh')
    expect(localised('/#pricing', 'zh-Hans')).toBe('/zh#pricing')
    expect(localised('/support', 'zh-Hans')).toBe('/zh/support')
    expect(localised('/compare', 'zh-Hans')).toBe('/zh/compare')
    expect(localised('/compare/obsidian', 'zh-Hans')).toBe('/zh/compare/obsidian')
    expect(localised('/docs/sync#relay', 'zh-Hans')).toBe('/zh/docs/sync#relay')
    expect(localised('/blog/claude-code-markdown-notes-mcp', 'zh-Hans')).toBe(
      '/zh/blog/claude-code-markdown-notes-mcp',
    )
  })

  it('leaves pages without a translation, other sites and English links as they are', () => {
    expect(localised('/terms', 'zh-Hans')).toBe('/terms')
    expect(localised('/docs/install', 'zh-Hans')).toBe('/docs/install')
    expect(localised('https://github.com/devot-notes/devot', 'zh-Hans')).toBe(
      'https://github.com/devot-notes/devot',
    )
    expect(localised('mailto:a@b.c', 'zh-Hans')).toBe('mailto:a@b.c')
    expect(localised('/#pricing', 'en')).toBe('/#pricing')
  })
})

describe('alternates', () => {
  it('names each language of a translated page, English as the default', () => {
    expect(alternates('/zh/support')).toEqual([
      { locale: 'en', path: '/support' },
      { locale: 'zh-Hans', path: '/zh/support' },
    ])
    expect(alternates('/')).toEqual([
      { locale: 'en', path: '/' },
      { locale: 'zh-Hans', path: '/zh' },
    ])
  })

  it('names both languages of a translated guide, post or comparison', () => {
    expect(alternates('/docs/markdown-mirror')).toEqual([
      { locale: 'en', path: '/docs/markdown-mirror' },
      { locale: 'zh-Hans', path: '/zh/docs/markdown-mirror' },
    ])
    expect(alternates('/zh/blog/notes-app-without-a-subscription')).toEqual([
      { locale: 'en', path: '/blog/notes-app-without-a-subscription' },
      { locale: 'zh-Hans', path: '/zh/blog/notes-app-without-a-subscription' },
    ])
    expect(alternates('/docs')).toEqual([])
    expect(alternates('/docs/install')).toEqual([])
  })

  it('has none for a page in English only', () => {
    expect(alternates('/terms')).toEqual([])
    expect(translated('/terms')).toBe(false)
    expect(translated('/support.html')).toBe(true)
  })
})
