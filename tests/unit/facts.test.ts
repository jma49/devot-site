import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { en, type Messages } from '../../src/i18n/en.ts'
import type { FeatureText } from '../../src/i18n/en/features.ts'
import {
  checkFacts,
  DEVOT_FILES,
  LINKED_FILES,
  linkedDevotFiles,
  shortcutGlyphs,
  shortcutSpoken,
  type FactCode,
} from '../../scripts/facts/check.ts'
import { annotate, factsReport } from '../../scripts/facts/report.ts'
import {
  devotSource,
  FetchFailure,
  readDevotFiles,
  FactSourceError,
  type Retry,
} from '../../scripts/facts/source.ts'
import { tempDir } from '../support/temp-dirs.ts'

// A Devot that backs every claim the page makes, cut down to the lines the check reads.
const DEVOT: Record<string, string> = {
  ...Object.fromEntries(LINKED_FILES.map((path) => [path, ''])),
  'src/renderer/src/commands/registry.ts': `export const COMMANDS = [
  {
    id: 'palette.open',
    label: 'command.palette',
    keys: ['Mod+K'],
    palette: false,
  },
  { id: 'note.newFromTemplate', label: 'command.newFromTemplate', keys: ['Mod+T'] },
  { id: 'note.history', label: 'noteMenu.history', keys: ['Mod+Alt+Y'] },
  { id: 'view.focus', label: 'mode.focus', group: 'view', scope: 'window', keys: ['Mod+Shift+D'] },
  { id: 'view.sort', label: 'command.sort', keys: [] },
  { id: 'table.nextCell', label: 'command.tableNextCell', keys: ['Tab'], palette: false },
]
`,
  'src/core/search.ts': `//   -anything              excludes what the clause matches
const QUALIFIERS = new Map<string, SearchField>([
  ['title', 'title'],
  ['book', 'book'],
  ['tag', 'tag'],
  ['status', 'status'],
])
`,
  'src/core/storage.ts': `export const NOTE_STATUSES = ['none', 'active', 'on_hold', 'completed', 'dropped'] as const\n`,
  'src/core/revisions.ts': `// Versions are local to this device: they are not synced, and carry no HLC.
export const REVISION_PAUSE_MS = 60_000
export const REVISION_EVERY_MS = 10 * 60_000
    if (age < DAY_MS) return
    const bucket = age < WEEK_MS ? \`h\${Math.floor(revision.at / HOUR_MS)}\` : \`d\${dayOf(revision.at)}\`
`,
  'src/core/time.ts': `export const MINUTE_MS = 60_000
export const HOUR_MS = 60 * MINUTE_MS
export const DAY_MS = 24 * HOUR_MS
export const WEEK_MS = 7 * DAY_MS
`,
  'src/core/templates.ts': `const DATE_FORMATS: Readonly<Record<string, string>> = {
  date: 'YYYY-MM-DD',
  time: 'HH:mm',
}
    if (name === 'title' && format === undefined && context.title !== undefined) {
`,
  'src/renderer/src/i18n/en/sidebar.ts': `export const strings = {
  'status.none': 'No Status',
  'status.active': 'Active',
  'status.on_hold': 'On Hold',
  'status.completed': 'Completed',
  'status.dropped': 'Dropped',
  'sidebar.templates': 'Templates',
}
`,
  'src/renderer/src/i18n/en/noteList.ts': `export const strings = {
  'noteMenu.history': 'Revision History\\u2026',
}
`,
  'src/renderer/src/i18n/en/editor.ts': `export const strings = {
  'mode.focus': 'Focus Mode',
  'noteInfo.backlinks': 'Backlinks',
}
`,
  'src/renderer/src/i18n/en/commands.ts': `export const strings = {
  'command.palette':
    'Command Palette',
}
`,
  'src/renderer/src/i18n/en/settings.ts': `export const strings = {
  'appearanceSettings.themeIvory': 'Ivory',
  'appearanceSettings.themeDawn': 'Dawn',
  'appearanceSettings.themeTide': 'Tide',
  'appearanceSettings.themeSage': 'Sage',
  'appearanceSettings.themeEmber': 'Ember',
}
`,
  'design/tokens/backdrops.tokens.json': JSON.stringify({
    $description: 'The gradient themes.',
    backdrop: Object.fromEntries([
      ['$type', 'gradient'],
      ...['dawn', 'tide', 'sage', 'ember'].map((name) => [name, { light: {}, dark: {} }]),
    ]),
  }),
  'src-tauri/src/updates.rs': `const FEED_BASE: &str = "https://github.com/devot-notes/devot/releases/download/updater";
/// Betas ship several times a day.
const CHECK_EVERY_BETA: Duration = Duration::from_secs(60 * 60);
`,
  'src-tauri/src/licence/schedule.rs': `pub(crate) const FIRST_CHECK: Duration = Duration::from_secs(30);
pub(crate) const CHECK_EVERY: Duration = Duration::from_secs(24 * 60 * 60);
`,
  'src-tauri/src/licence/trial.rs': `const MINUTE_MS: i64 = 60_000;
const HOUR_MS: i64 = 60 * MINUTE_MS;
pub(crate) const LENGTH_MS: i64 = 30 * 24 * HOUR_MS;
`,
  'src/core/entitlements.ts': `export const FEATURES = [
  'localNotes',
  'editing',
  'sync',
  'aiProviders',
] as const
export const PLAN_GATED_FEATURES: readonly Feature[] = [
  'editing',
  'sync',
  'aiProviders',
]
`,
  LICENSE:
    '# Functional Source License, Version 1.1, MIT Future License\n\n## Abbreviation\n\nFSL-1.1-MIT\n\n## Notice\n\nCopyright 2026 devot.online\n',
  'src-tauri/gen/apple/project.yml': `name: devot
options:
  bundleIdPrefix: io.github.jma49.devot
  deploymentTarget:
    iOS: 26.0
`,
  'src-tauri/apple/DevotStore/DevotStore.storekit': JSON.stringify({
    products: [
      { displayPrice: '29.99', referenceName: 'Devot Pro', type: 'NonConsumable' },
      { displayPrice: '0.0', referenceName: '30-day Trial', type: 'NonConsumable' },
    ],
  }),
  'src-tauri/tauri.conf.json': JSON.stringify({
    productName: 'Devot',
    bundle: { macOS: { minimumSystemVersion: '15.0' } },
  }),
  '.github/workflows/release.yml': `          mv signed/Devot.dmg "out/Devot_\${VERSION}_universal.dmg"
          mv signed/Devot.app.tar.gz "out/Devot_\${VERSION}_universal.app.tar.gz"
`,
  'README.md': `## Download
2. Open the dmg and drag Devot to Applications. Current builds are signed and notarised.
Devot checks for updates automatically.
- Connect notes with \`[[\` links and see backlinks.
Turn on Bring Back Outside Edits to edit the files in other apps too.
## Claude and other MCP clients
Nothing else needs to be installed: clients run a small bridge inside Devot's own binary, which talks to the running app on this Mac only.
## Contributing
`,
}

const devot = (changes: Record<string, (text: string) => string | undefined> = {}) =>
  new Map(
    Object.entries(DEVOT).flatMap(([path, text]) => {
      const changed = changes[path] ? changes[path](text) : text
      return changed === undefined ? [] : [[path, changed] as const]
    }),
  )

const codes = (problems: { code: FactCode }[]) => [...new Set(problems.map(({ code }) => code))]

describe('checkFacts', () => {
  it('finds nothing wrong when Devot backs every claim on the page', () => {
    expect(checkFacts(devot(), en)).toEqual([])
  })

  it('reads every Devot file the copy links to, so a moved or deleted one fails', () => {
    expect(LINKED_FILES).toContain('docs/sync-relay.md')
    expect(
      linkedDevotFiles(en, ['https://github.com/devot-notes/devot/blob/main/docs/gone.md#part']),
    ).toContain('docs/gone.md')
    expect(codes(checkFacts(devot({ 'docs/sync-relay.md': () => undefined }), en))).toEqual([
      'E_FACT_SOURCE',
    ])
  })

  it('reads only the files it lists, so a checkout and a download see the same thing', () => {
    expect(Object.keys(DEVOT).toSorted()).toEqual([...DEVOT_FILES].toSorted())
  })

  const replace = (from: string | RegExp, to: string) => (text: string) => {
    const next = text.replace(from, to)
    if (next === text) throw new Error(`fixture has no ${String(from)}`)
    return next
  }

  it.each<[FactCode, string, (text: string) => string | undefined]>([
    [
      'E_FACT_SHORTCUT',
      'src/renderer/src/commands/registry.ts',
      replace("keys: ['Mod+Shift+D']", "keys: ['Mod+Shift+F']"),
    ],
    [
      'E_FACT_SHORTCUT',
      'src/renderer/src/commands/registry.ts',
      replace("{ id: 'note.history', label: 'noteMenu.history', keys: ['Mod+Alt+Y'] },", ''),
    ],
    ['E_FACT_OPERATOR', 'src/core/search.ts', replace("['book', 'book'],", '')],
    ['E_FACT_OPERATOR', 'src/core/search.ts', replace('-anything', 'anything')],
    ['E_FACT_STATUS', 'src/renderer/src/i18n/en/sidebar.ts', replace("'On Hold'", "'Paused'")],
    ['E_FACT_STATUS', 'src/core/storage.ts', replace("'dropped'", "'dropped', 'waiting'")],
    [
      'E_FACT_THEME',
      'src/renderer/src/i18n/en/settings.ts',
      replace("themeSage': 'Sage'", "themeSage': 'Moss'"),
    ],
    [
      'E_FACT_THEME',
      'design/tokens/backdrops.tokens.json',
      replace(
        '"ember":{"light":{},"dark":{}}',
        '"ember":{"light":{},"dark":{}},"dusk":{"light":{}}',
      ),
    ],
    [
      'E_FACT_LABEL',
      'src/renderer/src/i18n/en/editor.ts',
      replace("'Backlinks'", "'Linked to This Note'"),
    ],
    ['E_FACT_LABEL', 'src/renderer/src/i18n/en/editor.ts', replace("'Focus Mode'", "'Zen Mode'")],
    [
      'E_FACT_LABEL',
      'src/renderer/src/i18n/en/commands.ts',
      replace("'command.palette'", "'command.switcher'"),
    ],
    ['E_FACT_LINKS', 'README.md', replace('`[[` links', 'note links')],
    ['E_FACT_PLACEHOLDER', 'src/core/templates.ts', replace("date: 'YYYY-MM-DD',", '')],
    [
      'E_FACT_UPDATES',
      'src-tauri/src/licence/schedule.rs',
      replace('from_secs(30)', 'from_secs(60)'),
    ],
    [
      'E_FACT_UPDATES',
      'src-tauri/src/licence/schedule.rs',
      replace('24 * 60 * 60', '7 * 24 * 60 * 60'),
    ],
    [
      'E_FACT_UPDATES',
      'src-tauri/src/licence/schedule.rs',
      replace('const FIRST_CHECK', 'const FIRST_LOOK'),
    ],
    [
      'E_FACT_UPDATES',
      'src-tauri/src/updates.rs',
      replace('from_secs(60 * 60)', 'from_secs(4 * 60 * 60)'),
    ],
    [
      'E_FACT_UPDATES',
      'src-tauri/src/updates.rs',
      replace('https://github.com/', 'https://updates.example/'),
    ],
    ['E_FACT_LICENCE', 'LICENSE', replace('FSL-1.1-MIT\n', 'Apache-2.0\n')],
    ['E_FACT_LICENCE', 'LICENSE', replace('## Abbreviation', '## Name')],
    ['E_FACT_LICENCE', 'LICENSE', replace('2026 devot.online', '2026 Someone Else')],
    ['E_FACT_PLATFORM', 'src-tauri/tauri.conf.json', replace('"15.0"', '"26.0"')],
    ['E_FACT_PLATFORM', 'src-tauri/gen/apple/project.yml', replace('iOS: 26.0', 'iOS: 27.0')],
    ['E_FACT_PLATFORM', 'src-tauri/gen/apple/project.yml', replace('iOS: 26.0', 'tvOS: 26.0')],
    [
      'E_FACT_STORE',
      'src-tauri/apple/DevotStore/DevotStore.storekit',
      replace('"29.99"', '"39.99"'),
    ],
    [
      'E_FACT_STORE',
      'src-tauri/apple/DevotStore/DevotStore.storekit',
      replace('Devot Pro', 'Devot Plus'),
    ],
    ['E_FACT_RELEASE', '.github/workflows/release.yml', replace('_universal.dmg', '_aarch64.dmg')],
    [
      'E_FACT_RELEASE',
      '.github/workflows/release.yml',
      (text) => `${text}          cp "$x64" "out/Devot_\${VERSION}_x86_64.dmg"\n`,
    ],
    ['E_FACT_SIGNING', 'README.md', replace('signed and notarised', 'ad-hoc signed')],
    [
      'E_FACT_SIGNING',
      'README.md',
      replace('checks for updates automatically', 'never checks for updates'),
    ],
    ['E_FACT_ANCHOR', 'README.md', replace('## Download', '## Get Devot')],
    ['E_FACT_ANCHOR', 'README.md', replace('## Contributing', '## Helping out')],
    [
      'E_FACT_REVISIONS',
      'src/core/revisions.ts',
      replace('PAUSE_MS = 60_000', 'PAUSE_MS = 120_000'),
    ],
    [
      'E_FACT_REVISIONS',
      'src/core/revisions.ts',
      replace('age < DAY_MS) return', 'age < HOUR_MS) return'),
    ],
    [
      'E_FACT_REVISIONS',
      'src/core/time.ts',
      replace('WEEK_MS = 7 * DAY_MS', 'WEEK_MS = 30 * DAY_MS'),
    ],
    [
      'E_FACT_REVISIONS',
      'src/core/revisions.ts',
      replace('`h${Math.floor(revision.at / HOUR_MS)}`', '`d${dayOf(revision.at)}`'),
    ],
    [
      'E_FACT_REVISIONS',
      'src/core/revisions.ts',
      replace('`d${dayOf(revision.at)}`', '`w${Math.floor(revision.at / WEEK)}`'),
    ],
    [
      'E_FACT_REVISIONS',
      'src/core/revisions.ts',
      replace('local to this device', 'synced to every device'),
    ],
    [
      'E_FACT_TRIAL',
      'src-tauri/src/licence/trial.rs',
      replace('30 * 24 * HOUR_MS', '7 * 24 * HOUR_MS'),
    ],
    ['E_FACT_TRIAL', 'src-tauri/src/licence/trial.rs', replace('LENGTH_MS', 'TRIAL_MS')],
    ['E_FACT_TRIAL', 'src/core/entitlements.ts', replace("[\n  'editing',", '[\n')],
    ['E_FACT_TRIAL', 'src/core/entitlements.ts', replace("  'aiProviders',\n]\n", ']\n')],
    [
      'E_FACT_TRIAL',
      'src/core/entitlements.ts',
      replace('Feature[] = [\n', "Feature[] = [\n  'localNotes',\n"),
    ],
    [
      'E_FACT_MIRROR',
      'README.md',
      replace('Turn on Bring Back Outside Edits', 'Devot never reads the folder back'),
    ],
    ['E_FACT_MCP', 'README.md', replace("inside Devot's own binary", 'from a checkout')],
    ['E_FACT_ANCHOR', 'README.md', replace('## Claude and other MCP clients', '## AI tools')],
    ['E_FACT_SOURCE', 'src/core/search.ts', () => undefined],
  ])('%s when %s no longer backs the page', (code, path, change) => {
    const problems = checkFacts(devot({ [path]: change }), en)
    expect(codes(problems)).toEqual([code])
    for (const problem of problems) {
      expect(problem.message.startsWith(`${code} `), problem.message).toBe(true)
    }
  })

  // structuredClone refuses the catalog's message functions, so they are shared, not copied.
  const cloneCopy = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(cloneCopy)
    if (value === null || typeof value !== 'object') return value
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, cloneCopy(item)]))
  }
  const withCopy = (change: (copy: Messages) => void): Messages => {
    const copy = cloneCopy(en) as Messages
    change(copy)
    return copy
  }

  it('E_FACT_SHORTCUT when a card shows keys the check cannot trace to a command', () => {
    const copy = withCopy((c) => {
      ;(c.cards.items['card-1'] as { keys?: unknown }).keys = { glyphs: '⌘J', spoken: 'Command J' }
    })
    const problems = checkFacts(devot(), copy)
    expect(problems.map(({ message }) => message)).toEqual([
      expect.stringMatching(/^E_FACT_SHORTCUT card-1 /),
    ])
  })

  it('E_FACT_SHORTCUT when a card says the keys in other words than it draws them', () => {
    const copy = withCopy((c) => {
      c.cards.items['card-2'].keys = { glyphs: '⇧⌘D', spoken: 'Shortcut: Command D' }
    })
    expect(codes(checkFacts(devot(), copy))).toEqual(['E_FACT_SHORTCUT'])
  })

  it('E_FACT_OPERATOR when the page names a search operator Devot does not have', () => {
    const copy = withCopy((c) => {
      const find = c.features.items.find((item) => item.slot === 'find')
      ;(find?.body as FeatureText[] | undefined)?.push({ code: 'folder:' })
    })
    expect(codes(checkFacts(devot(), copy))).toEqual(['E_FACT_OPERATOR'])
  })

  it.each<[string, (copy: Messages) => void, FactCode[]]>([
    [
      'the closing install note',
      (c) => (c.closing.installNote = 'Download, open and write.'),
      ['E_FACT_STALE'],
    ],
    [
      'the note under the download buttons',
      (c) => (c.install.note = ['Download, open and write.']),
      ['E_FACT_STALE'],
    ],
    [
      'the Revision History card',
      (c) => (c.cards.items['card-5'].body = ['Devot keeps notes.']),
      ['E_FACT_STALE', 'E_FACT_REVISIONS'],
    ],
    [
      'the note on what the trial ending does',
      (c) => (c.pricing.after.body = 'After the trial, buy a licence.'),
      ['E_FACT_STALE'],
    ],
  ])('E_FACT_STALE when %s stops saying what a check expects', (_, change, expected) => {
    expect(codes(checkFacts(devot(), withCopy(change)))).toEqual(expected)
  })

  it.each<[string, (copy: Messages) => void]>([
    ['the footer line', (c) => (c.footer.licence = 'Released under the MIT licence.')],
    ['the footer link', (c) => (c.footer.groups.legal.links.licence = 'MIT licence')],
    [
      'the Local-first facts',
      (c) =>
        (c.privacy.facts.rows = c.privacy.facts.rows.map((row) =>
          row.map((fact) => (fact.includes('FSL') ? 'Open source, MIT licensed' : fact)),
        )),
    ],
    ['the Download lead', (c) => (c.closing.lead = 'Open source under the MIT licence.')],
    [
      'the terms of sale',
      (c) =>
        (c.terms.sections = c.terms.sections.map((section) =>
          section.title === 'Source code'
            ? { ...section, paragraphs: [['The source is MIT licensed.']] }
            : section,
        )),
    ],
  ])('E_FACT_LICENCE when %s names another licence than LICENSE', (_, change) => {
    expect(codes(checkFacts(devot(), withCopy(change)))).toEqual(['E_FACT_LICENCE'])
  })

  it.each<[string, (copy: Messages) => void]>([
    [
      'the pricing title',
      (c) => (c.pricing.title = ['Seven days with everything.', 'Then pay once.']),
    ],
    [
      'the terms of sale',
      (c) =>
        (c.terms.sections = c.terms.sections.map((section) =>
          section.title === 'The trial'
            ? { ...section, paragraphs: [['A seven-day free trial, then Devot is read-only.']] }
            : section,
        )),
    ],
  ])('E_FACT_TRIAL when %s names another trial length than Devot has', (_, change) => {
    expect(codes(checkFacts(devot(), withCopy(change)))).toEqual(['E_FACT_TRIAL'])
  })

  it('E_FACT_REVISIONS when the card promises more than compaction keeps', () => {
    const copy = withCopy((c) => {
      c.cards.items['card-5'].body = [
        'Devot saves a version when you pause typing for a minute and keeps every one for a day, then hourly for a month, then daily.',
      ]
    })
    expect(checkFacts(devot(), copy).map(({ message }) => message)).toEqual([
      expect.stringMatching(/^E_FACT_REVISIONS .*"then hourly for a week"/),
    ])
  })

  it('reports no missing file for the downloads that could not be reached', () => {
    const files = devot({ LICENSE: () => undefined })
    expect(checkFacts(files, en, ['LICENSE'])).toEqual([])
    expect(codes(checkFacts(files, en))).toEqual(['E_FACT_SOURCE'])
  })
})

describe('factsReport', () => {
  it('passes with one warning naming the skipped checks when GitHub cannot be reached', () => {
    const report = factsReport({ files: new Map(), unreachable: [...DEVOT_FILES] }, en)
    expect(report.errors).toEqual([])
    expect(report.warnings).toHaveLength(1)
    expect(report.warnings[0]).toMatch(/^W_FACT_UNREACHABLE /)
    expect(report.warnings[0]).toContain('E_FACT_SHORTCUT')
    expect(report.warnings[0]).toContain('E_FACT_REVISIONS')
    expect(report.warnings[0]).toContain('LICENSE')
  })

  it('still fails on a real mismatch in the files it could read', () => {
    const files = devot({
      LICENSE: (text) => text.replace('FSL-1.1-MIT\n', 'Apache-2.0\n'),
      'src/core/search.ts': () => undefined,
    })
    const report = factsReport({ files, unreachable: ['src/core/search.ts'] }, en)
    expect(report.errors).toEqual([expect.stringMatching(/^E_FACT_LICENCE /)])
    expect(report.warnings).toEqual([
      expect.stringMatching(/^W_FACT_UNREACHABLE .*E_FACT_OPERATOR/),
    ])
    expect(report.warnings[0]).not.toContain('E_FACT_LICENCE')
  })

  it('has nothing to say when every file arrived and every fact holds', () => {
    expect(factsReport({ files: devot(), unreachable: [] }, en)).toEqual({
      errors: [],
      warnings: [],
    })
  })

  it('turns a warning into a GitHub Actions annotation in CI only', () => {
    expect(annotate('W_FACT_UNREACHABLE x', { GITHUB_ACTIONS: 'true' })).toBe(
      '::warning title=pnpm facts::W_FACT_UNREACHABLE x',
    )
    expect(annotate('W_FACT_UNREACHABLE x', {})).toBe('W_FACT_UNREACHABLE x')
  })
})

describe('shortcut names', () => {
  it('draws keys in the order the Mac menus use', () => {
    expect(shortcutGlyphs('Mod+Shift+D')).toBe('⇧⌘D')
    expect(shortcutGlyphs('Mod+Alt+Y')).toBe('⌥⌘Y')
    expect(shortcutGlyphs('Mod+Ctrl+F')).toBe('⌃⌘F')
    expect(shortcutGlyphs('Tab')).toBe('⇥')
  })

  it('says keys in the same order, in words', () => {
    expect(shortcutSpoken('Mod+Shift+D')).toBe('Shift Command D')
    expect(shortcutSpoken('Mod+Alt+Y')).toBe('Option Command Y')
    expect(shortcutSpoken('Tab')).toBe('Tab')
  })
})

describe('devotSource', () => {
  const SHA = 'c'.repeat(40)
  const site = () => {
    const root = tempDir('facts-site-')
    writeFileSync(join(root, 'devot.pin.json'), JSON.stringify({ commit: SHA }))
    return root
  }

  it('reads the checkout DEVOT_CHECKOUT names', () => {
    expect(devotSource({ DEVOT_CHECKOUT: '/src/devot' }, site())).toEqual({
      kind: 'checkout',
      dir: '/src/devot',
    })
  })

  it('reads the pinned commit from the media cache when the capture has cloned it', () => {
    const root = site()
    const dir = join(root, '.cache/media/devot', SHA)
    mkdirSync(dir, { recursive: true })
    expect(devotSource({}, root)).toEqual({ kind: 'checkout', dir, commit: SHA })
  })

  it('downloads the pinned commit otherwise', () => {
    expect(devotSource({}, site())).toEqual({ kind: 'github', commit: SHA })
  })

  it('fails with E_FACT_PIN when the pin is not a commit', () => {
    const root = tempDir('facts-site-')
    writeFileSync(join(root, 'devot.pin.json'), '{"commit": "main"}')
    expect(() => devotSource({}, root)).toThrow(/^E_FACT_PIN /)
  })
})

describe('readDevotFiles', () => {
  it('reads the listed files a checkout has, and leaves out the ones it lacks', async () => {
    const dir = tempDir('facts-devot-')
    writeFileSync(join(dir, 'LICENSE'), 'MIT License\n')
    const read = await readDevotFiles({ kind: 'checkout', dir }, async () => '')
    expect([...read.files]).toEqual([['LICENSE', 'MIT License\n']])
    expect(read.unreachable).toEqual([])
  })

  it('downloads the listed files at the pinned commit', async () => {
    const urls: string[] = []
    const read = await readDevotFiles({ kind: 'github', commit: 'c'.repeat(40) }, async (url) => {
      urls.push(url)
      return `body of ${url.split('/').pop()}`
    })
    expect(urls).toHaveLength(DEVOT_FILES.length)
    expect(urls[0]).toMatch(/^https:\/\/raw\.githubusercontent\.com\/devot-notes\/devot\/c{40}\//)
    expect(read.files.get('LICENSE')).toBe('body of LICENSE')
  })

  const github = { kind: 'github', commit: 'c'.repeat(40) } as const
  const retry = (): Retry & { waits: number[] } => {
    const waits: number[] = []
    return { attempts: 4, firstDelayMs: 1000, wait: async (ms) => void waits.push(ms), waits }
  }

  it('fails at once with E_FACT_FETCH when the pinned commit lacks a file', async () => {
    let calls = 0
    const policy = retry()
    const failing = readDevotFiles(
      github,
      async () => {
        calls += 1
        throw new FetchFailure('HTTP 404', false)
      },
      policy,
    )
    await expect(failing).rejects.toThrow(FactSourceError)
    await expect(failing).rejects.toThrow(/^E_FACT_FETCH .*HTTP 404/)
    expect(policy.waits).toEqual([])
    expect(calls).toBe(DEVOT_FILES.length)
  })

  it('tries a failed download again, waiting twice as long each time', async () => {
    const policy = retry()
    let licenceTries = 0
    const read = await readDevotFiles(
      github,
      async (url) => {
        if (url.endsWith('/LICENSE') && ++licenceTries < 3) throw new FetchFailure('HTTP 503', true)
        return 'text'
      },
      policy,
    )
    expect(read.unreachable).toEqual([])
    expect(read.files.get('LICENSE')).toBe('text')
    expect(licenceTries).toBe(3)
    expect(policy.waits).toEqual([1000, 2000])
  })

  it('lists a file as unreachable after the last try when the connection keeps failing', async () => {
    const policy = retry()
    const read = await readDevotFiles(
      github,
      async (url) => {
        if (url.endsWith('/LICENSE')) throw new TypeError('fetch failed')
        return 'text'
      },
      policy,
    )
    expect(read.unreachable).toEqual(['LICENSE'])
    expect(read.files.has('LICENSE')).toBe(false)
    expect(read.files.size).toBe(DEVOT_FILES.length - 1)
    expect(policy.waits).toEqual([1000, 2000, 4000])
  })
})
