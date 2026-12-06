import type { DocBlock, DocPage, DocRun } from './docs.ts'
import { numberWord } from '../../lib/words.ts'
import { IPHONE_OS, IPHONE_PRICE, LICENCE_PRICE, PLATFORM, TRIAL_DAYS } from '../../site.ts'

/** A page that sets Devot beside another notes app, from facts that app's own pages state. */
export interface ComparePage extends DocPage {
  /** The other app, as its makers write its name. */
  other: string
  /** ISO date its facts were last checked against the sources the page lists. */
  checked: string
  /** The same date as the page shows it. */
  checkedLabel: string
  /** The pages the other app's facts come from, all on its makers' own sites or its store listing. */
  sources: { text: string; href: string }[]
}

const CHECKED = '2026-11-17'
const CHECKED_LABEL = 'Facts checked 17 November 2026'
const CHECKED_DEC = '2026-12-05'
const CHECKED_DEC_LABEL = 'Facts checked 5 December 2026'

const text = (...runs: DocRun[]): DocBlock => ({ kind: 'text', runs })
const list = (...items: DocRun[][]): DocBlock => ({ kind: 'list', items })
const table = (other: string, rows: [string, string, string][]): DocBlock => ({
  kind: 'table',
  caption: `Devot and ${other} side by side`,
  head: ['', 'Devot', other],
  rows: rows.map((row) => row.map((cell) => [cell])),
})

const devot = {
  price: `A ${numberWord(TRIAL_DAYS)}-day trial, then ${LICENCE_PRICE} once on the Mac or ${IPHONE_PRICE} once on the iPhone; either unlocks both`,
  sync: 'Included, end-to-end encrypted, through your own iCloud or a relay you deploy',
  storage:
    'A database on your device, with an optional folder of Markdown files kept in step both ways',
  platforms: `Mac (${PLATFORM.os}, ${PLATFORM.processor}) and iPhone (${IPHONE_OS})`,
  account: 'None',
  source: 'Public, under FSL-1.1-MIT',
}

const sourcesSection = (
  page: {
    sources: ComparePage['sources']
  },
  readOn = '17 November 2026',
): DocPage['sections'][number] => ({
  id: 'sources',
  title: 'Sources',
  blocks: [
    text(
      `Facts about other apps come from their makers' pages, read on ${readOn}; prices are in US dollars and may differ by country. Devot's own facts are checked against its source.`,
    ),
    list(...page.sources.map((source) => [source])),
  ],
})

const asked = (items: [string, string][]): DocPage['sections'][number] => ({
  id: 'questions',
  title: 'Questions',
  blocks: [
    {
      kind: 'faq',
      items: items.map(([question, answer]) => ({ question, answer: [answer] })),
    },
  ],
})

const moving: DocPage['sections'][number] = {
  id: 'move',
  title: 'Bring your notes',
  blocks: [
    text(
      'Devot imports Markdown files, a Markdown folder with its images, HTML, a Notion Markdown export and Bear TextBundles. ',
      { text: 'Import and export', href: '/docs/import-export' },
      ' lists what each brings over. Export always works, so you can leave as easily.',
    ),
  ],
}

const obsidianSources = [
  { text: 'Obsidian pricing', href: 'https://obsidian.md/pricing' },
  { text: 'Obsidian licence', href: 'https://obsidian.md/license' },
  { text: 'Obsidian home page', href: 'https://obsidian.md/' },
  { text: 'Download and install Obsidian', href: 'https://obsidian.md/help/install' },
]

const obsidian: ComparePage = {
  slug: 'obsidian',
  other: 'Obsidian',
  title: 'Devot vs Obsidian: local Markdown notes compared · Devot',
  description:
    'An Obsidian alternative on Mac and iPhone: price, sync, where notes live, platforms and source, with a source for every Obsidian fact.',
  heading: 'Devot and Obsidian compared',
  intro:
    'Pick Obsidian if you want a free app on Windows, Linux and Android, or a large catalogue of community plugins. Pick Devot if you want encrypted sync included on Mac and iPhone, an MCP server and public source.',
  summary: 'Free and everywhere, or paid once with sync included.',
  checked: CHECKED,
  checkedLabel: CHECKED_LABEL,
  sources: obsidianSources,
  sections: [
    {
      id: 'glance',
      title: 'At a glance',
      blocks: [
        table('Obsidian', [
          ['Price', devot.price, 'Free for personal and commercial use'],
          [
            'Sync',
            devot.sync,
            'Obsidian Sync, end-to-end encrypted: US$4 a user a month billed yearly, or US$5 monthly',
          ],
          [
            'Where notes live',
            devot.storage,
            'Plain-text Markdown files in a folder on your device',
          ],
          ['Platforms', devot.platforms, 'Windows, macOS, Linux, Android, iPhone and iPad'],
          ['Source code', devot.source, 'Not public'],
        ]),
      ],
    },
    {
      id: 'devot',
      title: 'When Devot fits',
      blocks: [
        list(
          [
            'You want sync without a subscription: Devot syncs end-to-end encrypted through your own iCloud or relay, at no extra cost.',
          ],
          [
            'You use Claude Code, Codex or another MCP client: Devot has an MCP server built in, and each notebook decides whether AI tools may read it.',
          ],
          [
            'You want to read the source, or build the app yourself: every feature works in a build from source.',
          ],
          [
            'You work on a Mac and an iPhone and want one app shaped for them, with statuses, revision history and fast search.',
          ],
        ),
      ],
    },
    {
      id: 'other',
      title: 'When Obsidian fits',
      blocks: [
        list(
          ['You use Windows, Linux or Android: Devot runs only on the Mac and the iPhone.'],
          ['You want to pay nothing and do not need sync, or already sync a folder another way.'],
          [
            'You rely on a large catalogue of community plugins and themes; Devot has a smaller set of sandboxed plugins.',
          ],
        ),
      ],
    },
    moving,
    asked([
      [
        'Is Obsidian free?',
        'Obsidian is free for personal and commercial use. Obsidian Sync is separate: US$4 a user a month billed yearly, or US$5 monthly. Devot includes end-to-end encrypted sync through your own iCloud or a relay you deploy.',
      ],
      [
        'Where does Obsidian run that Devot does not?',
        `Obsidian runs on Windows, macOS, Linux, Android, iPhone and iPad. Devot runs on Mac (${PLATFORM.os}, ${PLATFORM.processor}) and iPhone (${IPHONE_OS}).`,
      ],
      [
        'Can I bring an Obsidian vault into Devot?',
        'Devot imports Markdown files and a Markdown folder with its images. Export always works, so you can leave as easily.',
      ],
    ]),
    sourcesSection({ sources: obsidianSources }),
  ],
}

const bearSources = [
  {
    text: 'Bear in the App Store',
    href: 'https://apps.apple.com/us/app/bear-markdown-notes-journal/id1016366447',
  },
]

const bear: ComparePage = {
  slug: 'bear',
  other: 'Bear',
  title: 'Devot vs Bear: Markdown notes for Mac and iPhone · Devot',
  description:
    'A Bear alternative you pay for once: price, sync, encryption and platforms, with a source for every fact about Bear.',
  heading: 'Devot and Bear compared',
  intro:
    'Pick Bear if you want Apple Watch, Apple Vision Pro, or DocX and ePub export. Pick Devot if you would rather pay once for end-to-end encrypted sync, with an MCP server and public source.',
  summary: 'A subscription for sync, or one purchase with encrypted sync.',
  checked: CHECKED,
  checkedLabel: CHECKED_LABEL,
  sources: bearSources,
  sections: [
    {
      id: 'glance',
      title: 'At a glance',
      blocks: [
        table('Bear', [
          ['Price', devot.price, 'Free app; Bear Pro is US$2.99 a month or US$29.99 a year'],
          ['Sync', devot.sync, 'Through iCloud between iPhone, iPad and Mac, with Bear Pro'],
          [
            'Encryption',
            'Sync is end-to-end encrypted',
            'Single notes can be locked with a password, with Bear Pro',
          ],
          ['Platforms', devot.platforms, 'Mac, iPhone and iPad'],
          ['Account', devot.account, 'None'],
        ]),
      ],
    },
    {
      id: 'devot',
      title: 'When Devot fits',
      blocks: [
        list(
          ['You would rather pay once than renew every year.'],
          [
            'You want your synced notes end-to-end encrypted, or synced through a relay of your own instead of iCloud.',
          ],
          ['You use AI tools over MCP: Devot has a server built in, with access set per notebook.'],
          ['You want to read the source, or build the app yourself.'],
        ),
      ],
    },
    {
      id: 'other',
      title: 'When Bear fits',
      blocks: [
        list(
          ['You want your notes on an Apple Watch or Apple Vision Pro as well.'],
          ['You need exports such as DocX or ePub.'],
          ['You want the app free on one device and no sync.'],
        ),
      ],
    },
    moving,
    asked([
      [
        'How do the prices differ?',
        `${devot.price}. Bear is a free app; Bear Pro is US$2.99 a month or US$29.99 a year, and sync needs Bear Pro.`,
      ],
      [
        'How does sync differ?',
        'Devot sync is end-to-end encrypted, through your own iCloud or a relay you deploy. Bear syncs through iCloud between iPhone, iPad and Mac, with Bear Pro. Single notes can be locked with a password, with Bear Pro.',
      ],
      [
        'When is Bear the better fit?',
        'When you want notes on an Apple Watch or Apple Vision Pro, exports such as DocX or ePub, or the app free on one device and no sync.',
      ],
    ]),
    sourcesSection({ sources: bearSources }),
  ],
}

const appleNotesSources = [
  { text: 'Notes User Guide for Mac', href: 'https://support.apple.com/guide/notes/welcome/mac' },
  {
    text: 'Import, export and print notes on Mac',
    href: 'https://support.apple.com/guide/notes/import-export-and-print-notes-not201900c07/mac',
  },
]

const appleNotes: ComparePage = {
  slug: 'apple-notes',
  other: 'Apple Notes',
  title: 'Devot vs Apple Notes: Markdown or built-in notes · Devot',
  description:
    'An Apple Notes alternative for Markdown: sync, price and what each is for, with a source for every fact about Apple Notes.',
  heading: 'Devot and Apple Notes compared',
  intro:
    'Pick Apple Notes if you want free notes already on every Mac and iPhone, including drawings in the note. Pick Devot if you want notes kept as Markdown, with statuses, revision history and encrypted sync.',
  summary: 'Free and built in, or Markdown first with more control.',
  checked: CHECKED,
  checkedLabel: CHECKED_LABEL,
  sources: appleNotesSources,
  sections: [
    {
      id: 'glance',
      title: 'At a glance',
      blocks: [
        table('Apple Notes', [
          ['Price', devot.price, 'Free, built into the Mac, iPhone and iPad'],
          [
            'Markdown',
            'Written and kept as Markdown, with a live preview',
            'Imports Markdown files, and exports or copies notes as Markdown',
          ],
          ['Sync', devot.sync, 'Through iCloud or another account, such as Google'],
          ['Platforms', devot.platforms, 'Mac, iPhone and iPad'],
          ['Source code', devot.source, 'Not public'],
        ]),
      ],
    },
    {
      id: 'devot',
      title: 'When Devot fits',
      blocks: [
        list(
          ['You write in Markdown and want it as Markdown, not converted on the way in and out.'],
          [
            'You keep notes for the long run: nested notebooks, tags, statuses, revision history and search with operators.',
          ],
          ['You want AI tools to read some notebooks and not others, over MCP.'],
          ['You want sync that is end-to-end encrypted by design.'],
        ),
      ],
    },
    {
      id: 'other',
      title: 'When Apple Notes fits',
      blocks: [
        list(
          ['You want quick notes that cost nothing and are already on every device.'],
          ['You can draw in a note.'],
        ),
      ],
    },
    moving,
    asked([
      [
        'What does Apple Notes cost?',
        `It is free, built into the Mac, iPhone and iPad. Devot: ${devot.price}.`,
      ],
      [
        'Do both keep notes as Markdown?',
        'Devot writes and keeps notes as Markdown, with a live preview. Apple Notes imports Markdown files, and exports or copies notes as Markdown.',
      ],
      [
        'How does sync differ?',
        'Devot syncs end-to-end encrypted through your own iCloud or a relay you deploy. Apple Notes syncs through iCloud or another account, such as Google.',
      ],
    ]),
    sourcesSection({ sources: appleNotesSources }),
  ],
}

const notionSources = [{ text: 'Notion pricing', href: 'https://www.notion.com/pricing' }]

const notion: ComparePage = {
  slug: 'notion',
  other: 'Notion',
  title: 'Devot vs Notion: local notes or a cloud workspace · Devot',
  description:
    'A Notion alternative for notes on your device: accounts, offline use and price, with a source for every fact about Notion.',
  heading: 'Devot and Notion compared',
  intro:
    'Pick Notion if you share pages with a team, or need databases on Windows, Android or the web. Pick Devot if your notes stay on your device and you would rather pay once.',
  summary: 'A shared cloud workspace, or private notes on your device.',
  checked: CHECKED,
  checkedLabel: CHECKED_LABEL,
  sources: notionSources,
  sections: [
    {
      id: 'glance',
      title: 'At a glance',
      blocks: [
        table('Notion', [
          ['Price', devot.price, 'Free plan; Plus is US$10 a seat a month'],
          ['Where notes live', devot.storage, 'In your Notion workspace, after you sign up'],
          ['Offline', 'Every feature works offline', 'Offline use in the desktop and mobile apps'],
          ['Format', 'Markdown', 'Pages and databases, with Markdown export'],
          ['Account', devot.account, 'Sign up to start'],
        ]),
      ],
    },
    {
      id: 'devot',
      title: 'When Devot fits',
      blocks: [
        list(
          ['Your notes are personal and you want them on your device, not in a workspace.'],
          [
            'You want Markdown files too: the mirror folder keeps every note as one, for Git or other editors.',
          ],
          ['You want to pay once instead of per seat each month.'],
          ['You want AI tools to see only the notebooks you choose, through MCP on your Mac.'],
        ),
      ],
    },
    {
      id: 'other',
      title: 'When Notion fits',
      blocks: [
        list(
          ['You work with a team in shared pages.'],
          [
            "You build databases with views and relations; Devot's Note Query plugin lists notes by tag, status and dates, but is no database.",
          ],
          ['You need it on Windows, Android or the web.'],
        ),
      ],
    },
    moving,
    asked([
      [
        'Where do the notes live?',
        'Devot keeps a database on your device, with an optional folder of Markdown files kept in step both ways, and needs no account. Notion keeps pages in your workspace after you sign up.',
      ],
      [
        'What does Notion cost?',
        `Notion has a free plan; Plus is US$10 a seat a month. Devot: ${devot.price}.`,
      ],
      [
        'When is Notion the better fit?',
        "When you work with a team in shared pages, build databases with views and relations, or need Windows, Android or the web. Devot's Note Query plugin lists notes by tag, status and dates, but is no database.",
      ],
    ]),
    sourcesSection({ sources: notionSources }),
  ],
}

const logseqSources = [
  { text: 'Logseq on GitHub', href: 'https://github.com/logseq/logseq' },
  {
    text: 'Logseq in the App Store',
    href: 'https://apps.apple.com/us/app/logseq/id1601013908',
  },
]

const logseq: ComparePage = {
  slug: 'logseq',
  other: 'Logseq',
  title: 'Devot vs Logseq: Markdown notes or an outliner · Devot',
  description:
    'A Logseq alternative on Mac and iPhone: price, sync, file format, platforms and licence, with a source for every Logseq fact.',
  heading: 'Devot and Logseq compared',
  intro:
    'Pick Logseq if you want a free AGPL-3.0 outliner with Org-mode, whiteboards and PDF annotation across Windows, Linux and Android. Pick Devot if you want document-first Markdown notes on Mac and iPhone with encrypted sync included and an MCP server.',
  summary: 'An AGPL-3.0 outliner everywhere, or document-first notes with sync.',
  checked: CHECKED_DEC,
  checkedLabel: CHECKED_DEC_LABEL,
  sources: logseqSources,
  sections: [
    {
      id: 'glance',
      title: 'At a glance',
      blocks: [
        table('Logseq', [
          ['Price', devot.price, 'Free'],
          ['Sync', devot.sync, 'Local files; DB version with real-time sync in alpha'],
          ['Where notes live', devot.storage, 'Local plain-text Markdown and Org-mode files'],
          ['Platforms', devot.platforms, 'macOS, Windows, Linux, iOS and Android'],
          ['Source code', devot.source, 'Public, under AGPL-3.0'],
        ]),
      ],
    },
    {
      id: 'devot',
      title: 'When Devot fits',
      blocks: [
        list(
          [
            'You prefer document-first Markdown notes with live preview, statuses and revision history over an outliner.',
          ],
          [
            'You want end-to-end encrypted sync through your own iCloud or a relay you deploy, ready out of the box.',
          ],
          [
            'You use Claude Code, Codex or another MCP client and want per-notebook AI access built in.',
          ],
          [
            'You work on a Mac and an iPhone and want one app shaped for them, with an optional two-way Markdown mirror.',
          ],
        ),
      ],
    },
    {
      id: 'other',
      title: 'When Logseq fits',
      blocks: [
        list(
          [
            'You want an outliner on local Markdown or Org-mode files, with backlinks, queries, whiteboards, PDF annotation, tasks, SRS or Zotero.',
          ],
          ['You want a free app under the AGPL-3.0 licence.'],
          ['You use Windows, Linux or Android alongside or instead of Mac and iPhone.'],
        ),
      ],
    },
    moving,
    asked([
      [
        'Is Logseq free, and what is its licence?',
        `Logseq is free, with public source under AGPL-3.0. Devot: ${devot.price}, with public source under FSL-1.1-MIT.`,
      ],
      [
        'How do Devot and Logseq handle files and formats?',
        'Logseq is an outliner that works on top of local plain-text Markdown and Org-mode files. Devot stores notes in a local database as Markdown documents, with an optional folder of Markdown files kept in step both ways.',
      ],
      [
        'When is Logseq the better fit?',
        'When you want an outliner with Org-mode, whiteboards, queries, PDF annotation, tasks, SRS or Zotero, or need Windows, Linux or Android.',
      ],
    ]),
    sourcesSection({ sources: logseqSources }, '5 December 2026'),
  ],
}

const craftSources = [
  { text: 'Craft pricing', href: 'https://www.craft.do/pricing' },
  { text: 'Download Craft', href: 'https://www.craft.do/download' },
]

const craft: ComparePage = {
  slug: 'craft',
  other: 'Craft',
  title: 'Devot vs Craft: local Markdown or cloud docs · Devot',
  description:
    'A Craft alternative you pay for once: price, sync, offline editing, exports and platforms, with a source for every Craft fact.',
  heading: 'Devot and Craft compared',
  intro:
    'Pick Craft if you want docs on Windows, Android, iPad, visionOS or the web, with Team or Family plans and built-in AI models. Pick Devot if you want local Markdown notes you pay for once, with no account and public source.',
  summary: 'Cloud docs across every platform, or local Markdown paid once.',
  checked: CHECKED_DEC,
  checkedLabel: CHECKED_DEC_LABEL,
  sources: craftSources,
  sections: [
    {
      id: 'glance',
      title: 'At a glance',
      blocks: [
        table('Craft', [
          [
            'Price',
            devot.price,
            'Starter US$0 (1,500 blocks, 1 GB, 7-day history); Plus subscription for unlimited; Team US$5/member/month (min 3); Family US$9/month (up to 6 accounts)',
          ],
          ['Sync', devot.sync, 'Real-time sync with offline access and editing'],
          [
            'Export',
            'Markdown, HTML and PDF, plus two-way Markdown mirror',
            'PDF, Markdown, docx and PNG',
          ],
          ['Platforms', devot.platforms, 'macOS, Windows, iOS, iPadOS, Android, visionOS and web'],
          ['Account', devot.account, 'Craft account (Team and Family plans available)'],
        ]),
      ],
    },
    {
      id: 'devot',
      title: 'When Devot fits',
      blocks: [
        list(
          ['You want to pay once rather than renew a subscription, with no block or storage caps.'],
          [
            'You want notes kept locally as Markdown with no account, synced end-to-end encrypted through your own iCloud or relay.',
          ],
          [
            'You use Claude Code, Codex or another MCP client and want per-notebook AI access on your Mac.',
          ],
          ['You want public source under FSL-1.1-MIT.'],
        ),
      ],
    },
    {
      id: 'other',
      title: 'When Craft fits',
      blocks: [
        list(
          ['You need Windows, iPadOS, Android, visionOS or web access.'],
          [
            'You want Team or Family plans, or a free Starter tier for up to 1,500 blocks and 1 GB.',
          ],
          ['You want built-in AI models or docx and PNG export.'],
        ),
      ],
    },
    moving,
    asked([
      [
        'How do Devot and Craft prices compare?',
        `Craft has a US$0 Starter plan (1,500 blocks, 1 GB, 7-day version history), a Plus subscription for unlimited use and thirty-day version history, Team at US$5 a member a month (minimum 3), and Family at US$9 a month for up to 6 accounts. Devot: ${devot.price}.`,
      ],
      [
        'Do both work offline?',
        'Yes. Devot works completely offline on your device with no account. Craft also supports offline access and editing alongside real-time sync.',
      ],
      [
        'When is Craft the better fit?',
        'When you need Windows, iPadOS, Android, visionOS or the web, Team or Family plans, built-in AI models, or docx and PNG export.',
      ],
    ]),
    sourcesSection({ sources: craftSources }, '5 December 2026'),
  ],
}

const typoraSources = [{ text: 'Typora home page', href: 'https://typora.io/' }]

const typora: ComparePage = {
  slug: 'typora',
  other: 'Typora',
  title: 'Devot vs Typora: Markdown notes or file editor · Devot',
  description:
    'A Typora alternative for Mac and iPhone: price, sync, organisation, exports and platforms, with a source for every Typora fact.',
  heading: 'Devot and Typora compared',
  intro:
    'Pick Typora if you want a one-time Markdown file editor on Windows, Linux or Mac with docx, LaTeX and Epub export. Pick Devot if you want a notes library on Mac and iPhone with tags, statuses, encrypted sync and an MCP server.',
  summary: 'A focused Markdown file editor, or a synced notes app for Mac and iPhone.',
  checked: CHECKED_DEC,
  checkedLabel: CHECKED_DEC_LABEL,
  sources: typoraSources,
  sections: [
    {
      id: 'glance',
      title: 'At a glance',
      blocks: [
        table('Typora', [
          [
            'Price',
            devot.price,
            '15-day free trial, then US$14.99 once (excluding tax) for up to 3 devices',
          ],
          ['Sync', devot.sync, 'Put your folder in a sync service such as Dropbox or iCloud'],
          ['Where notes live', devot.storage, 'Markdown files in a folder tree on your device'],
          ['Export', 'Markdown, HTML and PDF', 'PDF, docx, OpenOffice, LaTeX, MediaWiki and Epub'],
          ['Platforms', devot.platforms, 'macOS, Windows (64-bit, 32-bit, ARM) and Linux'],
        ]),
      ],
    },
    {
      id: 'devot',
      title: 'When Devot fits',
      blocks: [
        list(
          ['You want your notes on both Mac and iPhone, with end-to-end encrypted sync included.'],
          [
            'You want a notes library with nested notebooks, tags, statuses, revision history, saved searches and backlinks, not only a file tree.',
          ],
          [
            'You use Claude Code, Codex or other MCP clients and want per-notebook AI access built in.',
          ],
          ['You want public source under FSL-1.1-MIT.'],
        ),
      ],
    },
    {
      id: 'other',
      title: 'When Typora fits',
      blocks: [
        list(
          [
            'You want a lower one-time price (US$14.99 excluding tax, for up to 3 devices) and only need a desktop editor.',
          ],
          [
            'You use Windows or Linux, or prefer editing Markdown files directly in a folder tree with custom CSS themes.',
          ],
          ['You need exports to docx, OpenOffice, LaTeX, MediaWiki or Epub.'],
        ),
      ],
    },
    moving,
    asked([
      [
        'How do the one-time prices compare?',
        `Typora has a 15-day free trial and then costs US$14.99 once (excluding tax) for up to 3 devices. Devot: ${devot.price}.`,
      ],
      [
        'Does Typora have an iPhone app or built-in sync?',
        'Typora runs on macOS, Windows and Linux; to sync files you place your folder in a service such as Dropbox or iCloud. Devot runs on Mac and iPhone and includes end-to-end encrypted sync through your own iCloud or a relay you deploy.',
      ],
      [
        'When is Typora the better fit?',
        'When you want a desktop Markdown file editor on Windows, Linux or Mac for US$14.99 once, custom CSS themes, or export to docx, OpenOffice, LaTeX, MediaWiki or Epub.',
      ],
    ]),
    sourcesSection({ sources: typoraSources }, '5 December 2026'),
  ],
}

const upnoteSources = [
  { text: 'UpNote home page', href: 'https://getupnote.com/' },
  {
    text: 'UpNote in the App Store',
    href: 'https://apps.apple.com/us/app/upnote-notes-diary-journal/id1389634515',
  },
]

const upnote: ComparePage = {
  slug: 'upnote',
  other: 'UpNote',
  title: 'Devot vs UpNote: local-first or cross-platform · Devot',
  description:
    'An UpNote alternative for Mac and iPhone: price, sync, accounts, Markdown files and platforms, with a source for every UpNote fact.',
  heading: 'Devot and UpNote compared',
  intro:
    'Pick UpNote if you want notes across Windows, Linux, Android, Mac and iPhone, a browser web clipper, or Evernote and Simplenote import. Pick Devot if you want no account, end-to-end encrypted sync, a Markdown mirror and public source.',
  summary: 'Cross-platform with an account, or local-first with encrypted sync.',
  checked: CHECKED_DEC,
  checkedLabel: CHECKED_DEC_LABEL,
  sources: upnoteSources,
  sections: [
    {
      id: 'glance',
      title: 'At a glance',
      blocks: [
        table('UpNote', [
          [
            'Price',
            devot.price,
            'Free up to 50 notes; Premium is US$1.99 a month or US$39.99 lifetime',
          ],
          [
            'Sync',
            devot.sync,
            'Automatic sync across devices with an UpNote account; works offline',
          ],
          ['Account', devot.account, 'Sign in to an UpNote account to sync Premium'],
          ['Platforms', devot.platforms, 'Mac, Windows, Linux, iOS and Android'],
          ['Source code', devot.source, 'Not public'],
        ]),
      ],
    },
    {
      id: 'devot',
      title: 'When Devot fits',
      blocks: [
        list(
          [
            'You want no account at all, with end-to-end encrypted sync through your own iCloud or a relay you deploy.',
          ],
          ['You want a two-way folder of Markdown files on disk for Git, grep and other editors.'],
          ['You use Claude Code, Codex or other MCP clients with per-notebook AI access.'],
          [
            'You want public source under FSL-1.1-MIT, and a lower one-time price than UpNote Lifetime.',
          ],
        ),
      ],
    },
    {
      id: 'other',
      title: 'When UpNote fits',
      blocks: [
        list(
          ['You use Windows, Linux or Android alongside Mac or iPhone.'],
          [
            'You want a web clipper for Chrome, Safari or Firefox, or direct import from Evernote, Apple Notes, Bear or Simplenote.',
          ],
          ['You want to lock notes with a passcode, or use up to 50 notes for free.'],
        ),
      ],
    },
    moving,
    asked([
      [
        'How do Devot and UpNote prices compare?',
        `UpNote is free for up to 50 notes, with Premium at US$1.99 a month or US$39.99 lifetime (purchased in the iOS, Android or Mac app). Devot: ${devot.price}.`,
      ],
      [
        'Do either need an account to sync?',
        'UpNote asks you to sign in to an UpNote account to sync Premium across devices. Devot needs no account and syncs end-to-end encrypted through your own iCloud or a relay you deploy.',
      ],
      [
        'When is UpNote the better fit?',
        'When you need Windows, Linux or Android, a web clipper for Chrome, Safari or Firefox, passcode lock, direct Evernote or Simplenote import, or up to 50 free notes.',
      ],
    ]),
    sourcesSection({ sources: upnoteSources }, '5 December 2026'),
  ],
}

export const compareCopy = {
  compare: {
    index: {
      title: 'Devot: how it compares with other notes apps',
      description:
        'Devot compared with Obsidian, Bear, Apple Notes, Notion, Logseq, Craft, Typora and UpNote: price, sync, privacy and platforms, each fact with its source.',
      heading: 'Compare',
      intro:
        'Devot beside other notes apps, fairly: what each does better, from facts their makers publish.',
      listLabel: 'Comparisons',
    },
    allComparisons: 'All comparisons',
    pages: [
      obsidian,
      bear,
      appleNotes,
      notion,
      logseq,
      craft,
      typora,
      upnote,
    ] satisfies ComparePage[],
  },
}
