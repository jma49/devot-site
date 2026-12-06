import type { Messages } from '../i18n/en.ts'
import { LOCALES, localised, type Locale } from '../i18n/index.ts'
import { blogPath } from './links.ts'
import { SITE_URL } from '../site.ts'

interface SitemapItem {
  url: string
  lastmod?: string
}

const locales = Object.keys(LOCALES) as Locale[]

/** Dates each blog post's sitemap entry, in every language, by the day it went up; other pages carry no date they could not keep. */
export function datedSitemapItem<T extends SitemapItem>(t: Messages, item: T): T {
  const post = t.blog.posts.find(({ slug }) =>
    locales.some(
      (locale) => new URL(localised(blogPath(slug), locale), SITE_URL).href === item.url,
    ),
  )
  return post ? { ...item, lastmod: post.published } : item
}
