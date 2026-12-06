import type { DocBlock, DocRun, DocSection } from '../i18n/en/docs.ts'
import type { Messages } from '../i18n/en.ts'
import { DOWNLOAD_URL, LICENCE_PRICE, PLUGIN_REPO_URL, REPO_URL, SITE_URL } from '../site.ts'
import {
  blogPath,
  comparePath,
  docPath,
  FOOTER_GROUPS,
  LLMS_FULL_PATH,
  THEMES_PATH,
} from './links.ts'
import { plainRuns } from './structured-data.ts'

type Run = string | { code: string }

const prose = (runs: readonly Run[]) =>
  runs.map((run) => (typeof run === 'string' ? run : `\`${run.code}\``)).join('')
const item = (label: string, text: string) => `- **${label}:** ${text}`
const link = (label: string, href: string) => `- [${label}](${new URL(href, SITE_URL).href})`

// Footer links that lead to a document; the rest point back into the home page or at forms.
const DOC_LINKS = new Set([
  'install',
  'releases',
  'development',
  'mcp',
  'support',
  'licence',
  'terms',
  'refunds',
  'privacy',
  'mcpPrivacy',
])

/** `/llms.txt`: the site's facts as Markdown for language models, from the page's own copy. */
export function llmsTxt(t: Messages): string {
  const docs = FOOTER_GROUPS.flatMap((group) =>
    group.links
      .filter(({ id }) => DOC_LINKS.has(id))
      .map(({ id, href }) => {
        const labels: Record<string, string> = t.footer.groups[group.id].links
        return link(labels[id] ?? id, href)
      }),
  )
  const { trial, licence, after, selfBuild } = t.pricing
  const questions = t.support.sections.find((section) => section.questions?.length)
  return [
    `# ${t.siteName}`,
    '',
    `> ${t.meta.description}`,
    '',
    t.hero.lead,
    '',
    t.privacy.body,
    '',
    `## ${t.llms.facts.title}`,
    '',
    item(t.llms.facts.platform, t.download.requirements),
    item(t.llms.facts.download, `[${t.download.label}](${DOWNLOAD_URL})`),
    item(t.llms.facts.source, `[${t.footer.licence}](${REPO_URL})`),
    '',
    `## ${t.llms.features}`,
    '',
    ...t.features.items.map((feature) => item(feature.name, prose(feature.body))),
    ...Object.values(t.cards.items).map((card) => item(card.label, prose(card.body))),
    '',
    `## ${t.llms.ai.title}`,
    '',
    t.llms.ai.body,
    '',
    link(t.llms.ai.plugin, PLUGIN_REPO_URL),
    '',
    `## ${t.pricing.label}`,
    '',
    item(trial.name, trial.terms),
    item(licence.name, `${LICENCE_PRICE}. ${licence.terms}`),
    ...licence.items.map((line) => `    - ${line}`),
    item(after.title, after.body),
    item(selfBuild.title.replace(/\?$/, ''), selfBuild.body),
    '',
    ...(questions
      ? [
          `## ${questions.title}`,
          '',
          ...questions.questions!.flatMap((question) => [
            `### ${question.name}`,
            '',
            plainRuns(question.answer),
            '',
          ]),
        ]
      : []),
    `## ${t.llms.docs}`,
    '',
    ...t.docs.pages.map((page) => `${link(page.heading, docPath(page.slug))}: ${page.summary}`),
    ...docs,
    '',
    `## ${t.compare.index.heading}`,
    '',
    ...t.compare.pages.map(
      (page) => `${link(page.heading, comparePath(page.slug))}: ${page.summary}`,
    ),
    '',
    `## ${t.themes.heading}`,
    '',
    `${link(t.themes.heading, THEMES_PATH)}: ${t.themes.description}`,
    '',
    `## ${t.blog.index.heading}`,
    '',
    ...t.blog.posts.map((post) => `${link(post.heading, blogPath(post.slug))}: ${post.intro}`),
    '',
    `## ${t.llms.optional}`,
    '',
    link(t.llms.full, LLMS_FULL_PATH),
    '',
  ].join('\n')
}

const absolute = (href: string) => new URL(href, SITE_URL).href

const docRuns = (runs: readonly DocRun[]) =>
  runs
    .map((run) => {
      if (typeof run === 'string') return run
      if ('code' in run) return `\`${run.code}\``
      return `[${run.text}](${absolute(run.href)})`
    })
    .join('')

const cell = (runs: readonly DocRun[]) => docRuns(runs).replaceAll('|', '\\|')

function docBlock(block: DocBlock): string[] {
  switch (block.kind) {
    case 'text':
      return [docRuns(block.runs)]
    case 'list':
      return block.items.map(
        (runs, index) => `${block.ordered ? `${index + 1}.` : '-'} ${docRuns(runs)}`,
      )
    case 'code':
      return ['```', ...block.lines, '```']
    case 'table':
      return [
        `*${block.caption}*`,
        '',
        `| ${block.head.join(' | ')} |`,
        `|${block.head.map(() => ' --- |').join('')}`,
        ...block.rows.map((row) => `| ${row.map(cell).join(' | ')} |`),
      ]
    case 'faq':
      return block.items.flatMap(({ question, answer }) => [
        `**${question}**`,
        '',
        docRuns(answer),
        '',
      ])
  }
}

interface Readable {
  heading: string
  intro: string
  sections: DocSection[]
}

const article = (page: Readable, path: string, dateline?: string) => [
  `### ${page.heading}`,
  '',
  absolute(path),
  '',
  ...(dateline ? [dateline, ''] : []),
  page.intro,
  '',
  ...page.sections.flatMap((section) => [
    `#### ${section.title}`,
    '',
    ...section.blocks.flatMap((block) => [...docBlock(block), '']),
  ]),
]

/** `/llms-full.txt`: every docs page, comparison and post in full, for models that read it all. */
export function llmsFullTxt(t: Messages): string {
  const text = [
    `# ${t.siteName}`,
    '',
    `> ${t.meta.description}`,
    '',
    `## ${t.llms.docs}`,
    '',
    ...t.docs.pages.flatMap((page) => article(page, docPath(page.slug))),
    `## ${t.compare.index.heading}`,
    '',
    ...t.compare.pages.flatMap((page) => article(page, comparePath(page.slug), page.checkedLabel)),
    `## ${t.blog.index.heading}`,
    '',
    ...t.blog.posts.flatMap((post) => article(post, blogPath(post.slug), post.publishedLabel)),
  ].join('\n')
  return `${text.replace(/\n{3,}/g, '\n\n').trimEnd()}\n`
}
