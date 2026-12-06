import type { Messages } from '../i18n/en.ts'
import { blogPath, comparePath } from './links.ts'
import { SITE_URL } from '../site.ts'

interface SitemapItem {
  url: string
  lastmod?: string
}

/**
 * Dates each blog post's sitemap entry by the day it went up and each comparison's by the day its
 * facts were checked; other pages carry no date they could not keep.
 */
export function datedSitemapItem<T extends SitemapItem>(t: Messages, item: T): T {
  const at = (path: string) => new URL(path, SITE_URL).href === item.url
  const post = t.blog.posts.find(({ slug }) => at(blogPath(slug)))
  if (post) return { ...item, lastmod: post.published }
  const comparison = t.compare.pages.find(({ slug }) => at(comparePath(slug)))
  return comparison ? { ...item, lastmod: comparison.checked } : item
}
