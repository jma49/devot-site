import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { setTimeout } from 'node:timers/promises'
import {
  INDEXNOW_ENDPOINT,
  indexNowPayload,
  sitemapUrls,
  waitForDeploy,
} from '../../src/lib/indexnow.ts'
import { SITE_URL } from '../../src/site.ts'

// Run after a deploy: tells IndexNow engines (Bing, Yandex and others) about every page in the
// live sitemap, so new pages are crawled within hours instead of waiting to be found.
// With --after-deploy it first waits until the live site serves the build in dist/.
const DEPLOY_FILES = ['llms-full.txt', 'sitemap-0.xml']

async function text(url: string): Promise<string> {
  const response = await fetch(url, { cache: 'no-store' })
  if (!response.ok) throw new Error(`E_INDEXNOW_FETCH ${response.status} ${url}`)
  return response.text()
}

if (process.argv.includes('--after-deploy')) {
  const expected = new Map(
    DEPLOY_FILES.map((file) => [
      new URL(file, SITE_URL).href,
      readFileSync(join(process.cwd(), 'dist', file), 'utf8'),
    ]),
  )
  const attempts = await waitForDeploy(expected, text, (ms) => setTimeout(ms))
  console.log(`Live site matches this build after ${attempts} tries`)
}

const index = await text(new URL('sitemap-index.xml', SITE_URL).href)
const parts = await Promise.all(sitemapUrls(index).map(text))
const payload = indexNowPayload(parts.flatMap(sitemapUrls))
const response = await fetch(INDEXNOW_ENDPOINT, {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
})
console.log(`IndexNow ${response.status}: ${payload.urlList.length} URLs`)
if (response.status >= 300) process.exitCode = 1
