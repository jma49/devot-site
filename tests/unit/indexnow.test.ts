import { describe, expect, it } from 'vitest'
import {
  buildCommit,
  INDEXNOW_KEY,
  indexNowPayload,
  sitemapUrls,
  waitForDeploy,
} from '../../src/lib/indexnow.ts'
import { SITE_URL } from '../../src/site.ts'
import { readRepoFile } from '../support/source-files.ts'

it('serves the key at the site root, as IndexNow checks it', () => {
  expect(INDEXNOW_KEY).toMatch(/^[a-f0-9]{32}$/)
  expect(readRepoFile(`public/${INDEXNOW_KEY}.txt`).trim()).toBe(INDEXNOW_KEY)
})

it('reads the addresses of a sitemap in order', () => {
  const xml =
    '<urlset><url><loc>https://devot.online/</loc></url><url><loc>https://devot.online/docs</loc></url></urlset>'
  expect(sitemapUrls(xml)).toEqual(['https://devot.online/', 'https://devot.online/docs'])
})

it('submits only the site own pages, with the key and where to find it', () => {
  expect(
    indexNowPayload(['https://devot.online/', 'https://devot.online/blog', 'https://example.com/']),
  ).toEqual({
    host: new URL(SITE_URL).host,
    key: INDEXNOW_KEY,
    keyLocation: `https://devot.online/${INDEXNOW_KEY}.txt`,
    urlList: ['https://devot.online/', 'https://devot.online/blog'],
  })
})

describe('waitForDeploy', () => {
  const expected = new Map([['https://devot.online/llms-full.txt', 'new']])
  const wait = { attempts: 3, intervalMs: 5 }

  it('waits until the live site serves this build', async () => {
    const served = ['old', 'old', 'new']
    const sleeps: number[] = []
    const attempts = await waitForDeploy(
      expected,
      () => Promise.resolve(served.shift() ?? ''),
      (ms) => {
        sleeps.push(ms)
        return Promise.resolve()
      },
      wait,
    )
    expect(attempts).toBe(3)
    expect(sleeps).toEqual([5, 5])
  })

  it('treats a failed fetch as not deployed yet', async () => {
    let calls = 0
    const fetchText = () =>
      calls++ === 0 ? Promise.reject(new Error('503')) : Promise.resolve('new')
    expect(await waitForDeploy(expected, fetchText, () => Promise.resolve(), wait)).toBe(2)
  })

  it('fails with E_INDEXNOW_DEPLOY and the stale address when the deploy never lands', async () => {
    await expect(
      waitForDeploy(
        expected,
        () => Promise.resolve('old'),
        () => Promise.resolve(),
        wait,
      ),
    ).rejects.toThrow(/^E_INDEXNOW_DEPLOY .*https:\/\/devot\.online\/llms-full\.txt/)
  })
})

describe('buildCommit', () => {
  it('names the commit Cloudflare Pages built, then the one GitHub Actions built', () => {
    expect(buildCommit({ CF_PAGES_COMMIT_SHA: 'abc', GITHUB_SHA: 'def' })).toBe('abc')
    expect(buildCommit({ GITHUB_SHA: 'def' })).toBe('def')
  })

  it('says local for a build outside CI', () => {
    expect(buildCommit({})).toBe('local')
    expect(buildCommit({ CF_PAGES_COMMIT_SHA: '' })).toBe('local')
  })
})
