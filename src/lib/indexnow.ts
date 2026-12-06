import { SITE_URL } from '../site.ts'

/**
 * The site's IndexNow key, served as `public/<key>.txt` so search engines can check that a
 * submission comes from the site. It is public by design: it proves ownership, it grants nothing.
 */
export const INDEXNOW_KEY = '913f9e6ffba4f1ea55f4d50e33af6ccc'
export const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow'

/** The `<loc>` addresses of a sitemap, in order. */
export function sitemapUrls(xml: string): string[] {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1] ?? '')
}

/** The body IndexNow takes for a list of the site's own addresses; any other host is left out. */
export function indexNowPayload(urls: string[]) {
  const site = new URL(SITE_URL)
  return {
    host: site.host,
    key: INDEXNOW_KEY,
    keyLocation: new URL(`/${INDEXNOW_KEY}.txt`, site).href,
    urlList: urls.filter((url) => new URL(url).host === site.host),
  }
}

export interface DeployWait {
  attempts: number
  intervalMs: number
}

/** Cloudflare Pages usually serves a merge within a few minutes; give it twenty. */
export const DEPLOY_WAIT: DeployWait = { attempts: 40, intervalMs: 30_000 }

/**
 * Resolves once the live site serves every file of this build, so IndexNow is told about the
 * pages the deploy added rather than the ones it replaced. `expected` maps live URLs to the text
 * this build made for them.
 */
export async function waitForDeploy(
  expected: ReadonlyMap<string, string>,
  fetchText: (url: string) => Promise<string>,
  sleep: (ms: number) => Promise<void>,
  wait: DeployWait = DEPLOY_WAIT,
): Promise<number> {
  for (let attempt = 1; ; attempt++) {
    const stale: string[] = []
    for (const [url, text] of expected) {
      const live = await fetchText(url).catch(() => undefined)
      if (live !== text) stale.push(url)
    }
    if (stale.length === 0) return attempt
    if (attempt >= wait.attempts) {
      throw new Error(
        `E_INDEXNOW_DEPLOY the live site still differs from this build after ${attempt} tries: ${stale.join(', ')}`,
      )
    }
    await sleep(wait.intervalMs)
  }
}

/** Names the commit a build came from, so a check can tell when the live site serves it. */
export const BUILD_PATH = '/build.txt'

/** The commit Cloudflare Pages (or GitHub Actions) built, or `local` for a build on a laptop. */
export const buildCommit = (env: Readonly<Record<string, string | undefined>>) =>
  env.CF_PAGES_COMMIT_SHA || env.GITHUB_SHA || 'local'
