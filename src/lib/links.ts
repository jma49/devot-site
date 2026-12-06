import { DEVICES_URL, ISSUES_URL, PRIVACY_EMAIL, REPO_URL, RESEND_URL } from '../site.ts'

const blob = (path: string) => `${REPO_URL}/blob/main/${path}`

export const RELEASES_URL = `${REPO_URL}/releases`
export const INSTALL_URL = `${REPO_URL}#download`
export const STORAGE_DOC_URL = `${blob('README.md')}#app-data-folder`
export const PRICING_PATH = '/#pricing'
export const TERMS_PATH = '/terms'
export const REFUNDS_PATH = '/refunds'
export const MCP_PRIVACY_PATH = '/mcp-privacy'
export const PRIVACY_PATH = '/privacy'
export const SUPPORT_PATH = '/support'
export const DOCS_PATH = '/docs'
export const docPath = (slug: string) => `${DOCS_PATH}/${slug}`
export const BLOG_PATH = '/blog'
export const blogPath = (slug: string) => `${BLOG_PATH}/${slug}`
export const COMPARE_PATH = '/compare'
export const THEMES_PATH = '/themes'
export const LLMS_FULL_PATH = '/llms-full.txt'
/** The link-preview image of one post or comparison. */
export const ogImagePath = (section: 'blog' | 'compare', slug: string) =>
  `/og/${section}/${slug}.png`
export const comparePath = (slug: string) => `${COMPARE_PATH}/${slug}`
export const FEED_PATH = `${BLOG_PATH}/rss.xml`

/** Where the links inside the legal and support pages go, by the id the copy names. */
export const LEGAL_LINKS = {
  terms: TERMS_PATH,
  refunds: REFUNDS_PATH,
  resend: RESEND_URL,
  issues: ISSUES_URL,
  anthropicPrivacy: 'https://www.anthropic.com/legal/privacy',
  privacyEmail: `mailto:${PRIVACY_EMAIL}`,
  privacy: PRIVACY_PATH,
  mcpPrivacy: MCP_PRIVACY_PATH,
  devices: DEVICES_URL,
  appleRefund: 'https://reportaproblem.apple.com',
} as const

export type LegalLinkId = keyof typeof LEGAL_LINKS

export type FooterGroupId = 'product' | 'resources' | 'community' | 'legal'

export interface FooterLink {
  id: string
  href: string
}

export interface FooterGroup {
  id: FooterGroupId
  links: FooterLink[]
}

export const FOOTER_GROUPS: FooterGroup[] = [
  {
    id: 'product',
    links: [
      { id: 'features', href: '/#write' },
      { id: 'cards', href: '/#cards' },
      { id: 'localFirst', href: '/#local-first' },
      { id: 'pricing', href: PRICING_PATH },
      { id: 'download', href: '/#download' },
    ],
  },
  {
    id: 'resources',
    links: [
      { id: 'docs', href: DOCS_PATH },
      { id: 'blog', href: BLOG_PATH },
      { id: 'plugins', href: docPath('plugins') },
      { id: 'themes', href: THEMES_PATH },
      { id: 'compare', href: COMPARE_PATH },
      { id: 'releases', href: RELEASES_URL },
      { id: 'install', href: INSTALL_URL },
      { id: 'development', href: blob('docs/development.md') },
      { id: 'mcp', href: `${REPO_URL}#claude-and-other-mcp-clients` },
    ],
  },
  {
    id: 'community',
    links: [
      { id: 'support', href: SUPPORT_PATH },
      { id: 'github', href: REPO_URL },
      { id: 'issues', href: ISSUES_URL },
      { id: 'pulls', href: `${REPO_URL}/pulls` },
      { id: 'contributing', href: `${REPO_URL}#contributing` },
      { id: 'milestones', href: `${REPO_URL}/milestones` },
    ],
  },
  {
    id: 'legal',
    links: [
      { id: 'licence', href: blob('LICENSE') },
      { id: 'terms', href: TERMS_PATH },
      { id: 'refunds', href: REFUNDS_PATH },
      { id: 'privacy', href: PRIVACY_PATH },
      { id: 'mcpPrivacy', href: MCP_PRIVACY_PATH },
      { id: 'security', href: `${REPO_URL}/security/policy` },
      { id: 'report', href: `${REPO_URL}/security/advisories/new` },
    ],
  },
]

export function footerLinks(): FooterLink[] {
  return FOOTER_GROUPS.flatMap((group) => group.links)
}
